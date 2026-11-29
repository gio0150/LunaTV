package app.orchard.tv.record

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.SystemClock
import android.util.Log
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * State shared by the phone page, the consent Activity and the recording service.
 *
 * Android 10 does not let an app keep a screen-capture grant silently, so each recording starts
 * with the system's own confirmation dialog on the TV. The phone only asks for the recording; the
 * person in front of the TV makes the final decision.
 */
object RecordingManager {
    const val MAX_DURATION_MS = 30 * 60 * 1000L
    private const val LAST_FILE = "last-file"
    private const val LAST_ERROR = "last-error"
    private const val LAST_PROFILE = "last-profile"
    private const val PREFS = "luna-recording"

    enum class Phase { IDLE, WAITING_CONSENT, STARTING, RECORDING, STOPPING, ERROR }

    data class Profile(val key: String, val width: Int, val height: Int, val fps: Int, val bitrate: Int, val label: String) {
        fun json() = JSONObject().put("key", key).put("width", width).put("height", height)
            .put("fps", fps).put("bitrate", bitrate).put("label", label)
    }

    val profiles = listOf(
        Profile("balanced", 1280, 720, 30, 10_000_000, "720p"),
        Profile("smooth", 854, 480, 60, 6_000_000, "480p60"),
        Profile("clear", 1920, 1080, 30, 12_000_000, "1080p"),
    )

    fun profileOf(key: String?): Profile = profiles.firstOrNull { it.key == key } ?: profiles[0]

    /** What the phone chose last, so a new app process does not open on 720p again. */
    private fun remembered(context: Context): Profile = profileOf(
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(LAST_PROFILE, null)
    )

    @Volatile var phase = Phase.IDLE
        private set
    @Volatile var profile = profiles[0]
        private set
    @Volatile var startedAtElapsed = 0L
        private set
    @Volatile var currentFile: File? = null
        private set
    @Volatile var lastError = ""
        private set
    @Volatile var encoderName = ""
        private set
    @Volatile var frameCount = 0
        private set

    private var pendingProfile: Profile? = null
    private val lock = Any()

    /** Directory the TV owns; the phone downloads these files through the local server. */
    fun directory(context: Context): File {
        val base = context.getExternalFilesDir(null) ?: context.filesDir
        return File(base, "recordings").apply { if (!exists()) mkdirs() }
    }

    fun safeFile(context: Context, id: String): File? {
        if (id.isBlank() || id.contains('/') || id.contains('\\') || !id.endsWith(".mp4")) return null
        val dir = directory(context).canonicalFile
        val file = File(dir, id).canonicalFile
        return file.takeIf { it.parentFile == dir && it.isFile }
    }

    private fun items(context: Context): JSONArray {
        val files = directory(context).listFiles { f -> f.isFile && f.name.endsWith(".mp4") }
            ?.sortedByDescending { it.lastModified() }
            ?: emptyList()
        val array = JSONArray()
        for (file in files) {
            array.put(JSONObject()
                .put("id", file.name)
                .put("name", file.name)
                .put("size", file.length())
                .put("modified", file.lastModified()))
        }
        return array
    }

    fun status(context: Context): JSONObject {
        val file = currentFile
        val shown = if (phase == Phase.IDLE || phase == Phase.ERROR) remembered(context) else profile
        val elapsed = when (phase) {
            Phase.RECORDING -> (SystemClock.elapsedRealtime() - startedAtElapsed).coerceAtLeast(0L)
            else -> 0L
        }
        return JSONObject()
            .put("phase", phase.name.lowercase(Locale.US))
            .put("recording", phase == Phase.RECORDING)
            .put("profile", shown.key)
            .put("profiles", JSONArray().apply { profiles.forEach { put(it.json()) } })
            .put("elapsedMs", elapsed)
            .put("filename", file?.name ?: "")
            .put("size", file?.length() ?: 0L)
            .put("error", lastError)
            .put("encoder", encoderName)
            .put("frames", frameCount)
            .put("maxDurationMs", MAX_DURATION_MS)
            .put("audio", false)
            .put("items", items(context))
    }

    /** Phone "start": asks the TV to show Android's screen-capture confirmation. */
    @Synchronized
    fun requestStart(context: Context, requested: String?): JSONObject {
        if (phase == Phase.WAITING_CONSENT || phase == Phase.STARTING || phase == Phase.RECORDING || phase == Phase.STOPPING) {
            return status(context).put("ok", false).put("message", "busy")
        }
        // A request without a profile keeps the one last chosen: the phone's older pages do not
        // send it, and defaulting here silently turned every such request into 720p.
        val next = requested?.takeIf { it.isNotBlank() }?.let { profileOf(it) } ?: remembered(context)
        profile = next
        pendingProfile = next
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(LAST_PROFILE, next.key).apply()
        Log.i("LunaRecord", "start requested=${requested ?: "-"} profile=${next.key}")
        lastError = ""
        phase = Phase.WAITING_CONSENT
        return try {
            val intent = Intent(context, RecordPermissionActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                .putExtra(RecordPermissionActivity.EXTRA_PROFILE, next.key)
            context.startActivity(intent)
            status(context).put("ok", true).put("message", "consent")
        } catch (e: Throwable) {
            phase = Phase.ERROR
            lastError = "consent_activity_failed"
            pendingProfile = null
            status(context).put("ok", false).put("message", "failed")
        }
    }

    @Synchronized
    fun cancelConsent(context: Context): JSONObject {
        if (phase == Phase.WAITING_CONSENT) {
            pendingProfile = null
            phase = Phase.IDLE
            lastError = ""
        }
        return status(context).put("ok", true)
    }

    /** Called by [RecordPermissionActivity] after the system dialog. */
    @Synchronized
    fun onConsentGranted(context: Context, resultCode: Int, data: Intent) {
        val pending = pendingProfile
        if (pending == null || phase != Phase.WAITING_CONSENT) return
        pendingProfile = null
        profile = pending
        phase = Phase.STARTING
        val intent = Intent(context, ScreenRecordService::class.java).apply {
            action = ScreenRecordService.ACTION_START
            putExtra(ScreenRecordService.EXTRA_RESULT_CODE, resultCode)
            putExtra(ScreenRecordService.EXTRA_RESULT_DATA, data)
            putExtra(ScreenRecordService.EXTRA_PROFILE, pending.key)
        }
        try {
            if (Build.VERSION.SDK_INT >= 26) ContextCompat.startForegroundService(context, intent)
            else context.startService(intent)
        } catch (e: Throwable) {
            phase = Phase.ERROR
            lastError = "service_start_failed"
        }
    }

    @Synchronized
    fun onConsentDenied(context: Context) {
        if (phase == Phase.WAITING_CONSENT) {
            pendingProfile = null
            phase = Phase.ERROR
            lastError = "consent_denied"
        }
    }

    @Synchronized
    fun requestStop(context: Context): JSONObject {
        if (phase == Phase.WAITING_CONSENT) {
            pendingProfile = null
            phase = Phase.IDLE
            lastError = ""
            return status(context).put("ok", true)
        }
        if (phase == Phase.RECORDING || phase == Phase.STARTING) {
            phase = Phase.STOPPING
            context.startService(Intent(context, ScreenRecordService::class.java).apply {
                action = ScreenRecordService.ACTION_STOP
            })
        }
        return status(context).put("ok", true)
    }

    @Synchronized
    internal fun serviceStarting(profile: Profile) {
        this.profile = profile
        phase = Phase.STARTING
        startedAtElapsed = 0L
        currentFile = null
        encoderName = ""
        frameCount = 0
    }

    @Synchronized
    internal fun setResultStats(frames: Int, encoder: String) {
        frameCount = frames
        encoderName = encoder
    }

    @Synchronized
    internal fun serviceStopping() {
        if (phase == Phase.RECORDING || phase == Phase.STARTING) phase = Phase.STOPPING
    }

    @Synchronized
    internal fun serviceRecording(context: Context, profile: Profile, file: File, encoder: String) {
        this.profile = profile
        currentFile = file
        encoderName = encoder
        frameCount = 0
        startedAtElapsed = SystemClock.elapsedRealtime()
        lastError = ""
        phase = Phase.RECORDING
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(LAST_FILE, file.name).apply()
    }

    @Synchronized
    internal fun serviceFinished(context: Context, file: File?, error: String?) {
        val wasRecording = phase == Phase.RECORDING || phase == Phase.STARTING || phase == Phase.STOPPING
        currentFile = null
        startedAtElapsed = 0L
        if (error.isNullOrBlank() && file != null && file.length() > 512) {
            phase = Phase.IDLE
            lastError = ""
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putString(LAST_FILE, file.name).putString(LAST_ERROR, "").apply()
        } else {
            phase = if (wasRecording) Phase.ERROR else Phase.IDLE
            lastError = error ?: "empty_recording"
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putString(LAST_ERROR, lastError).apply()
        }
    }

    internal fun clearError() {
        if (phase == Phase.ERROR) {
            phase = Phase.IDLE
            lastError = ""
        }
    }

    /** Last completed file, for a short confirmation after the service has stopped. */
    fun lastFileName(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(LAST_FILE, "").orEmpty()
}

/** A small trampoline Activity: Android only shows the screen-capture prompt for an Activity. */
class RecordPermissionActivity : Activity() {
    companion object {
        const val EXTRA_PROFILE = "profile"
        const val EXTRA_MODE = "mode"
        const val MODE_RECORD = "record"
        const val MODE_SHOT = "shot"
        private const val REQUEST = 0x4c55
    }

    private var handled = false
    private var mode = MODE_RECORD

    override fun onCreate(savedInstanceState: android.os.Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        mode = intent.getStringExtra(EXTRA_MODE) ?: MODE_RECORD
        val ready = if (mode == MODE_SHOT) {
            ScreenshotManager.phase == ScreenshotManager.Phase.WAITING_CONSENT
        } else {
            intent.getStringExtra(EXTRA_PROFILE) != null && RecordingManager.phase == RecordingManager.Phase.WAITING_CONSENT
        }
        if (!ready) {
            handled = true
            finish()
            return
        }
        val manager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
        @Suppress("DEPRECATION")
        startActivityForResult(manager.createScreenCaptureIntent(), REQUEST)
    }

    @Deprecated("The system screen-capture prompt only returns through this Activity result.")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQUEST) return
        handled = true
        if (resultCode == RESULT_OK && data != null) {
            if (mode == MODE_SHOT) ScreenshotManager.onConsentGranted(this, resultCode, data)
            else RecordingManager.onConsentGranted(this, resultCode, data)
        } else {
            if (mode == MODE_SHOT) ScreenshotManager.onConsentDenied(this)
            else RecordingManager.onConsentDenied(this)
        }
        finish()
    }

    override fun onDestroy() {
        if (!handled) {
            if (mode == MODE_SHOT) ScreenshotManager.onConsentDenied(this)
            else RecordingManager.onConsentDenied(this)
        }
        super.onDestroy()
    }
}
