package app.orchard.tv.record

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import androidx.core.app.NotificationCompat
import app.orchard.tv.R
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Records the TV screen into the app's own files folder with MediaProjection and the TV's
 * hardware H.264 encoder (see [ScreenRecordEngine]).
 *
 * The service stops itself after a recording, which means each new recording needs the TV's
 * system confirmation again. Android does not allow an app to keep that grant silently.
 */
class ScreenRecordService : Service() {
    companion object {
        const val ACTION_START = "app.orchard.tv.record.START"
        const val ACTION_STOP = "app.orchard.tv.record.STOP"
        const val EXTRA_RESULT_CODE = "resultCode"
        const val EXTRA_RESULT_DATA = "resultData"
        const val EXTRA_PROFILE = "profile"

        private const val CHANNEL = "luna-screen-record"
        private const val NOTIFICATION_ID = 0x4c56
    }

    private var projection: MediaProjection? = null
    private var engine: ScreenRecordEngine? = null
    private var output: File? = null
    private var profile = RecordingManager.profiles[0]
    private var stopping = false
    private var finished = false
    private var callbackThread: HandlerThread? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> startRecording(intent)
            ACTION_STOP -> stopRecording(null)
        }
        return START_NOT_STICKY
    }

    private fun startRecording(intent: Intent) {
        if (stopping || engine != null) return
        profile = RecordingManager.profileOf(intent.getStringExtra(EXTRA_PROFILE))
        RecordingManager.serviceStarting(profile)
        showForeground()

        val resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, 0)
        val data = if (Build.VERSION.SDK_INT >= 33) {
            intent.getParcelableExtra(EXTRA_RESULT_DATA, Intent::class.java)
        } else {
            @Suppress("DEPRECATION") intent.getParcelableExtra(EXTRA_RESULT_DATA)
        }
        if (resultCode == 0 || data == null) {
            finish("consent_data_missing")
            return
        }

        val dir = RecordingManager.directory(this)
        if (dir.usableSpace < 250L * 1024 * 1024) {
            finish("no_space")
            return
        }
        val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val file = File(dir, "LunaTV_${stamp}_${profile.label}.mp4")
        output = file

        try {
            val manager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
            val nextProjection = manager.getMediaProjection(resultCode, data)
            if (nextProjection == null) {
                finish("projection_unavailable")
                return
            }
            projection = nextProjection
            val thread = HandlerThread("luna-record-projection").apply { start() }
            callbackThread = thread
            nextProjection.registerCallback(object : MediaProjection.Callback() {
                override fun onStop() {
                    if (!stopping) stopRecording("projection_stopped")
                }
            }, Handler(thread.looper))

            val nextEngine = ScreenRecordEngine(
                projection = nextProjection,
                file = file,
                profile = profile,
                densityDpi = resources.displayMetrics.densityDpi,
            )
            engine = nextEngine
            nextEngine.start()
            RecordingManager.serviceRecording(this, profile, file, nextEngine.encoderName)
            updateNotification("${profile.label} · 正在录制")
        } catch (e: Throwable) {
            finish("record_start_failed")
        }
    }

    private fun stopRecording(reason: String?) {
        if (stopping) return
        stopping = true
        RecordingManager.serviceStopping()
        val file = output
        var error = reason
        val result = engine?.stop()
        engine = null
        if (result != null) {
            if (error.isNullOrBlank() && result.error != null) error = result.error
            if (error.isNullOrBlank() && result.frames < 2) error = "empty_recording"
            RecordingManager.setResultStats(result.frames, result.encoder)
        }
        runCatching { projection?.stop() }
        projection = null
        finishInternal(file, error)
    }

    /** Release everything after a failed setup, without attempting a drain. */
    private fun finish(error: String) {
        if (finished) return
        stopping = true
        runCatching { engine?.abort() }
        engine = null
        runCatching { projection?.stop() }
        projection = null
        val file = output
        file?.takeIf { it.length() <= 512 }?.delete()
        finishInternal(file, error)
    }

    private fun finishInternal(file: File?, error: String?) {
        if (finished) return
        finished = true
        var finalError = error
        if (finalError.isNullOrBlank() && (file == null || !file.isFile || file.length() <= 512)) {
            finalError = "empty_recording"
        }
        if (finalError != null && file != null && file.length() <= 512) file.delete()
        RecordingManager.serviceFinished(this, file?.takeIf { it.isFile }, finalError)
        callbackThread?.quitSafely()
        callbackThread = null
        stopForegroundCompat()
        stopSelf()
    }

    override fun onDestroy() {
        if (!finished) {
            stopping = true
            runCatching { engine?.abort() }
            engine = null
            runCatching { projection?.stop() }
            projection = null
            val file = output
            RecordingManager.serviceFinished(this, file?.takeIf { it.isFile && it.length() > 512 }, "service_destroyed")
        }
        callbackThread?.quitSafely()
        super.onDestroy()
    }

    private fun showForeground() {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 26) {
            if (manager.getNotificationChannel(CHANNEL) == null) {
                manager.createNotificationChannel(NotificationChannel(CHANNEL, "屏幕录制", NotificationManager.IMPORTANCE_LOW).apply {
                    description = "Luna TV 录屏时的常驻通知"
                    setShowBadge(false)
                })
            }
        }
        val notification = notification("${profile.label} · 可在手机控制页停止")
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun updateNotification(text: String) {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(NOTIFICATION_ID, notification(text))
    }

    private fun notification(text: String): Notification {
        val stopIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, ScreenRecordService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        return NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_luna_record)
            .setContentTitle("Luna TV 正在录屏")
            .setContentText(text)
            .setOngoing(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .addAction(0, "停止录屏", stopIntent)
            .build()
    }

    private fun stopForegroundCompat() {
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE) else {
            @Suppress("DEPRECATION") stopForeground(true)
        }
    }
}
