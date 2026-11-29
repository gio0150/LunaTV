package app.orchard.tv.record

import android.content.Context
import android.content.Intent
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Locale

/**
 * One-shot screen capture. Android 10 only gives a screen frame through MediaProjection, so a
 * screenshot asks for the same system confirmation as a recording and then stops its projection.
 */
object ScreenshotManager {
    enum class Phase { IDLE, WAITING_CONSENT, SAVING, ERROR }

    @Volatile var phase = Phase.IDLE
        private set
    @Volatile var lastError = ""
        private set
    @Volatile var lastFile: File? = null
        private set
    @Volatile private var startedAtElapsed = 0L

    private const val PREFS = "luna_screenshot"
    private const val LAST_FILE = "last_file"

    fun directory(context: Context): File =
        File(context.getExternalFilesDir(null), "screenshots").apply { mkdirs() }

    fun status(context: Context): JSONObject {
        val elapsed = if (phase == Phase.SAVING) (SystemClock.elapsedRealtime() - startedAtElapsed).coerceAtLeast(0L) else 0L
        return JSONObject()
            .put("phase", phase.name.lowercase(Locale.US))
            .put("saving", phase == Phase.SAVING)
            .put("elapsedMs", elapsed)
            .put("error", lastError)
            .put("items", items(context))
    }

    @Synchronized
    fun requestStart(context: Context): JSONObject {
        if (phase == Phase.WAITING_CONSENT || phase == Phase.SAVING) {
            return status(context).put("ok", false).put("message", "busy")
        }
        lastError = ""
        phase = Phase.WAITING_CONSENT
        return try {
            context.startActivity(Intent(context, RecordPermissionActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                putExtra(RecordPermissionActivity.EXTRA_MODE, RecordPermissionActivity.MODE_SHOT)
            })
            status(context).put("ok", true).put("message", "consent")
        } catch (e: Throwable) {
            phase = Phase.ERROR
            lastError = "shot_activity_failed"
            status(context).put("ok", false).put("message", "failed")
        }
    }

    @Synchronized
    fun cancelConsent(context: Context): JSONObject {
        if (phase == Phase.WAITING_CONSENT) {
            phase = Phase.IDLE
            lastError = ""
        }
        return status(context).put("ok", true)
    }

    @Synchronized
    fun onConsentGranted(context: Context, resultCode: Int, data: Intent) {
        if (phase != Phase.WAITING_CONSENT) return
        phase = Phase.SAVING
        startedAtElapsed = SystemClock.elapsedRealtime()
        val intent = Intent(context, ScreenshotService::class.java).apply {
            action = ScreenshotService.ACTION_SHOT
            putExtra(ScreenshotService.EXTRA_RESULT_CODE, resultCode)
            putExtra(ScreenshotService.EXTRA_RESULT_DATA, data)
        }
        try {
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                androidx.core.content.ContextCompat.startForegroundService(context, intent)
            } else {
                context.startService(intent)
            }
        } catch (e: Throwable) {
            phase = Phase.ERROR
            lastError = "shot_service_failed"
        }
    }

    @Synchronized
    fun onConsentDenied(context: Context) {
        if (phase == Phase.WAITING_CONSENT) {
            phase = Phase.ERROR
            lastError = "consent_denied"
        }
    }

    @Synchronized
    internal fun serviceFinished(context: Context, file: File?, error: String?) {
        startedAtElapsed = 0L
        lastFile = file
        if (error.isNullOrBlank() && file != null && file.length() > 1024) {
            phase = Phase.IDLE
            lastError = ""
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(LAST_FILE, file.name).apply()
        } else {
            phase = Phase.ERROR
            lastError = error ?: "empty_screenshot"
        }
    }

    fun items(context: Context): JSONArray {
        val dir = directory(context)
        val list = dir.listFiles { file -> file.isFile && file.extension.lowercase(Locale.US) in setOf("png", "jpg", "jpeg") }
            ?.sortedByDescending { it.lastModified() }
            ?: emptyList()
        return JSONArray().apply {
            list.forEach { file ->
                put(JSONObject()
                    .put("id", file.name)
                    .put("name", file.name)
                    .put("size", file.length())
                    .put("modified", file.lastModified()))
            }
        }
    }

    fun safeFile(context: Context, id: String): File? {
        if (!id.matches(Regex("[A-Za-z0-9._-]+"))) return null
        val dir = directory(context)
        val file = File(dir, id)
        return file.takeIf { it.isFile && it.canonicalPath.startsWith(dir.canonicalPath + File.separator) }
    }

    fun lastFileName(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(LAST_FILE, "").orEmpty()
}
