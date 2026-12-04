package app.orchard.tv.system

import android.content.Context
import android.os.Build
import android.os.SystemClock
import android.util.Log
import app.orchard.tv.BuildConfig
import java.io.File
import java.io.PrintWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

/**
 * A log of its own for firmwares whose logcat shows nothing from apps (Skyworth 7T631_T60,
 * Android 13: black Home, remote did nothing, no app line in logcat). Every line also goes to
 * logcat. The last lines are kept in memory and printed by
 *   adb shell dumpsys activity app.orchard.tv/.MainActivity
 * and, in a diagnostic build (`./gradlew -Pdiag ...`) or after
 *   adb shell am broadcast -a app.orchard.tv.CONFIG -n app.orchard.tv/.guard.ConfigReceiver --ez diag true
 * also written to Android/data/app.orchard.tv/files/aerial-diag.log, which `adb pull` can fetch.
 */
object DiagLog {
    private const val TAG = "AerialDiag"
    private const val KEEP = 600
    private const val FILE_LIMIT = 1 shl 20

    private val lines = ArrayDeque<String>()
    // Made on the first line written to the file, so a release build without diag has no thread.
    // Queued writes are bounded: a slow or full card must drop lines rather than grow the heap.
    private val writer by lazy {
        java.util.concurrent.ThreadPoolExecutor(
            1, 1, 0L, java.util.concurrent.TimeUnit.SECONDS,
            java.util.concurrent.ArrayBlockingQueue<Runnable>(128),
            { r -> Thread(r, "AerialDiag").apply { isDaemon = true } },
            java.util.concurrent.ThreadPoolExecutor.DiscardPolicy(),
        )
    }
    /** A stack trace or a long server line is cut here so one line cannot fill the queue. */
    private const val MESSAGE_LIMIT = 8 * 1024
    private val stamp = SimpleDateFormat("MM-dd HH:mm:ss.SSS", Locale.US)
    @Volatile private var file: File? = null

    /** Whether lines go to the file as well; set from ConfigReceiver, on in a diagnostic build. */
    fun enabled(context: Context): Boolean = BuildConfig.DIAG || prefs(context).getBoolean("diag", false)

    fun setEnabled(context: Context, on: Boolean) {
        setOption(context, "diag", on)
        if (on) init(context) else file = null
    }

    /** Draw Home in software for diagnosis, bypassing the GPU. */
    fun softLayer(context: Context): Boolean = prefs(context).getBoolean("soft_layer", false)

    /**
     * An experiment for issue #654 (Redmi X50, MiTV-NSOP0, Novatek): the apps fading into the
     * screensaver each in a buffer of their own rather than with their alpha laid on every drawing.
     * Their frame and shadow are cut to the tile while they fade.
     */
    fun saverFadeOffscreen(context: Context): Boolean = prefs(context).getBoolean("saver_fade_offscreen", false)
    fun setOption(context: Context, key: String, on: Boolean) = prefs(context).edit().putBoolean(key, on).apply()
    private fun prefs(context: Context) = context.getSharedPreferences("system", Context.MODE_PRIVATE)

    fun init(context: Context) {
        if (file != null || !enabled(context)) return
        val dir = context.getExternalFilesDir(null) ?: context.filesDir
        val f = File(dir, "aerial-diag.log")
        // The lines from before the file: a boot's while the user was still locked, when the
        // preference saying the file is wanted cannot be read yet. XGIMI RS Pro 2 (Android 9) stayed
        // black at boot, logcat cannot be read there, and the file began at the rescue (issue #1391).
        val earlier = synchronized(lines) { lines.toList() }
        if (earlier.isNotEmpty()) {
            writer.execute {
                runCatching {
                    val fresh = !f.exists()
                    f.appendText(earlier.joinToString("\n", prefix = "-- earlier in this process:\n", postfix = "\n"))
                    if (fresh) f.setReadable(true, false)
                }
            }
        }
        file = f
        i("log file ${f.absolutePath}")
    }

    fun i(message: String) {
        val text = if (message.length > MESSAGE_LIMIT) message.take(MESSAGE_LIMIT) + "…" else message
        Log.i(TAG, text)
        // SimpleDateFormat is not thread-safe; lines come from the main thread and the player's.
        val line = synchronized(lines) {
            "${stamp.format(Date())} +${SystemClock.uptimeMillis()} $text".also {
                lines.addLast(it)
                while (lines.size > KEEP) lines.removeFirst()
            }
        }
        val f = file ?: return
        writer.execute {
            runCatching {
                if (f.length() > FILE_LIMIT) f.renameTo(File(f.parentFile, "aerial-diag.old.log"))
                val fresh = !f.exists()
                f.appendText(line + "\n")
                // Created 0600 on Xiaomi MiTV-MFTR0 (Android 14), which adb pull could not read.
                if (fresh) f.setReadable(true, false)
            }
        }
    }

    fun e(message: String, error: Throwable) = i("$message: ${Log.getStackTraceString(error)}")

    /** Logs whatever kills the process before it goes. */
    fun catchCrashes() {
        val previous = Thread.getDefaultUncaughtExceptionHandler()
        if (previous is Crashes) return
        Thread.setDefaultUncaughtExceptionHandler(Crashes(previous))
    }

    private class Crashes(val previous: Thread.UncaughtExceptionHandler?) : Thread.UncaughtExceptionHandler {
        override fun uncaughtException(t: Thread, e: Throwable) {
            val f = file
            val line = "${synchronized(lines) { stamp.format(Date()) }} crash on ${t.name}: ${Log.getStackTraceString(e)}"
            Log.e(TAG, line)
            if (f != null) runCatching { f.appendText(line + "\n") }
            previous?.uncaughtException(t, e)
        }
    }

    fun device(): String =
        "${Build.MANUFACTURER} ${Build.MODEL} (${Build.DEVICE}, ${Build.HARDWARE}, ${Build.BOARD}), " +
            "Android ${Build.VERSION.RELEASE} (SDK ${Build.VERSION.SDK_INT}), ${Build.FINGERPRINT}, " +
            "Aerial ${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE})"

    /** The last [n] lines, oldest first. */
    fun recent(n: Int): List<String> = synchronized(lines) { lines.toList().takeLast(n) }

    fun dump(writer: PrintWriter) {
        writer.println("Aerial log (${device()}):")
        synchronized(lines) { lines.forEach { writer.println("  $it") } }
    }
}
