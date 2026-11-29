package app.orchard.tv.settings

import android.content.Context
import android.content.res.Configuration
import android.content.res.Resources
import java.util.Locale

/**
 * The language chosen on the TV. Android 10 has no per-app language API, so the choice is
 * applied by wrapping the Activity's base context and recreating it. "system" means nothing
 * is stored and the TV's own language decides.
 */
object AppLanguage {
    private const val PREFS = "halo_app_language"
    private const val KEY = "tag"

    /** Empty means follow the TV's system language. */
    const val SYSTEM = ""

    val TAGS = listOf("zh-CN", "zh-TW", "en", "ru", "uk", "kk")

    fun selected(context: Context): String =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, SYSTEM).orEmpty()

    /** The device language, read from system resources so our own process default cannot leak in. */
    fun systemTag(): String {
        val locales = Resources.getSystem().configuration.locales
        val locale = if (locales.isEmpty) Locale.getDefault() else locales[0]
        return locale.toLanguageTag()
    }

    fun wrap(base: Context): Context {
        val tag = selected(base)
        android.util.Log.i("LunaLang", "wrap selected=[$tag] system=[${systemTag()}]")
        if (tag == SYSTEM) return base
        val locale = Locale.forLanguageTag(tag)
        Locale.setDefault(locale)
        val configuration = Configuration(base.resources.configuration)
        configuration.setLocale(locale)
        return base.createConfigurationContext(configuration)
    }

    fun choose(context: Context, tag: String) {
        android.util.Log.i("LunaLang", "choose [$tag]")
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(KEY, tag)
            .apply()
        val locale = Locale.forLanguageTag(if (tag == SYSTEM) systemTag() else tag)
        Locale.setDefault(locale)
    }
}
