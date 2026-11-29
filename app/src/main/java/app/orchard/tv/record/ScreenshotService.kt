package app.orchard.tv.record

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.media.Image
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import app.orchard.tv.R
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Captures a single screen frame through MediaProjection and saves it as a PNG. */
class ScreenshotService : Service() {
    companion object {
        const val ACTION_SHOT = "app.orchard.tv.record.SHOT"
        const val EXTRA_RESULT_CODE = "resultCode"
        const val EXTRA_RESULT_DATA = "resultData"
        private const val CHANNEL = "luna-screenshot"
        private const val NOTIFICATION_ID = 0x4c57
    }

    private var projection: MediaProjection? = null
    private var reader: ImageReader? = null
    private var display: android.hardware.display.VirtualDisplay? = null
    private var thread: HandlerThread? = null
    private var output: File? = null
    private var frames = 0
    private var readyAt = 0L
    private var finished = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action != ACTION_SHOT) {
            stopSelf()
            return START_NOT_STICKY
        }
        showForeground()
        val resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, 0)
        val data = if (Build.VERSION.SDK_INT >= 33) {
            intent.getParcelableExtra(EXTRA_RESULT_DATA, Intent::class.java)
        } else {
            @Suppress("DEPRECATION") intent.getParcelableExtra(EXTRA_RESULT_DATA)
        }
        if (resultCode == 0 || data == null) {
            complete(null, "consent_data_missing")
            return START_NOT_STICKY
        }

        val metrics = resources.displayMetrics
        val width = metrics.widthPixels.coerceAtLeast(1)
        val height = metrics.heightPixels.coerceAtLeast(1)
        val stamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val file = File(ScreenshotManager.directory(this), "LunaTV_${stamp}_shot.png")
        output = file

        try {
            val manager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
            val nextProjection = manager.getMediaProjection(resultCode, data)
                ?: return run { complete(null, "projection_unavailable"); START_NOT_STICKY }
            projection = nextProjection
            val imageReader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 3)
            reader = imageReader
            val handlerThread = HandlerThread("luna-screenshot").apply { start() }
            thread = handlerThread
            val handler = Handler(handlerThread.looper)
            imageReader.setOnImageAvailableListener({ source ->
                if (finished) return@setOnImageAvailableListener
                val image = runCatching { source.acquireLatestImage() }.getOrNull() ?: return@setOnImageAvailableListener
                frames++
                if (frames < 2 || SystemClock.elapsedRealtime() < readyAt) {
                    image.close()
                    return@setOnImageAvailableListener
                }
                try {
                    save(image, file)
                    complete(file, null)
                } catch (e: Throwable) {
                    complete(null, "screenshot_save_failed")
                } finally {
                    image.close()
                }
            }, handler)
            display = nextProjection.createVirtualDisplay(
                "LunaTV screenshot",
                width,
                height,
                metrics.densityDpi,
                android.hardware.display.DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                imageReader.surface,
                null,
                handler,
            )
            if (display == null) {
                complete(null, "virtual_display_failed")
                return START_NOT_STICKY
            }
            readyAt = SystemClock.elapsedRealtime() + 1_200
            handler.postDelayed({ if (!finished) complete(null, "screenshot_timeout") }, 8_000)
        } catch (e: Throwable) {
            complete(null, "screenshot_start_failed")
        }
        return START_NOT_STICKY
    }

    private fun save(image: Image, file: File) {
        val plane = image.planes.firstOrNull() ?: return
        val width = image.width
        val height = image.height
        val rowStride = plane.rowStride
        val pixelStride = plane.pixelStride
        val rowPadding = rowStride - pixelStride * width
        val paddedWidth = width + rowPadding / pixelStride
        var bitmap: Bitmap? = null
        var cropped: Bitmap? = null
        try {
            bitmap = Bitmap.createBitmap(paddedWidth, height, Bitmap.Config.ARGB_8888)
            bitmap.copyPixelsFromBuffer(plane.buffer)
            cropped = Bitmap.createBitmap(bitmap, 0, 0, width, height)
            FileOutputStream(file).use { out -> cropped.compress(Bitmap.CompressFormat.PNG, 100, out) }
        } finally {
            cropped?.recycle()
            if (bitmap !== cropped) bitmap?.recycle()
        }
    }

    private fun complete(file: File?, error: String?) {
        if (finished) return
        finished = true
        runCatching { display?.release() }
        display = null
        runCatching { reader?.close() }
        reader = null
        runCatching { projection?.stop() }
        projection = null
        thread?.quitSafely()
        thread = null
        if (error != null) (file ?: output)?.delete()
        ScreenshotManager.serviceFinished(this, file?.takeIf { it.isFile && it.length() > 1024 }, error)
        stopForegroundCompat()
        stopSelf()
    }

    override fun onDestroy() {
        if (!finished) {
            runCatching { display?.release() }
            runCatching { reader?.close() }
            runCatching { projection?.stop() }
            output?.delete()
            ScreenshotManager.serviceFinished(this, null, "service_destroyed")
        }
        thread?.quitSafely()
        super.onDestroy()
    }

    private fun showForeground() {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(CHANNEL) == null) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "截屏", NotificationManager.IMPORTANCE_LOW).apply {
                setShowBadge(false)
            })
        }
        val notification: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_luna_record)
            .setContentTitle("Luna TV 正在截屏")
            .setContentText("从电视取回一张画面…")
            .setOngoing(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build()
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun stopForegroundCompat() {
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE) else {
            @Suppress("DEPRECATION") stopForeground(true)
        }
    }
}
