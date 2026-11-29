package app.orchard.tv.wallpaper

import android.content.Context
import android.util.Log
import app.orchard.tv.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

data class CuratedWallpaper(
    val id: String,
    val title: String,
    val category: CuratedCategory,
    val videoUrl: String,
    val thumbnailUrl: String?,
    val credit: String?,
)

data class CuratedCategory(val key: String, val label: String = "") {
    companion object {
        /** Keeps the old live/video split working while allowing any named category from the manifest. */
        fun of(raw: String?, label: String? = null): CuratedCategory {
            val text = raw?.trim().orEmpty()
            val key = when {
                text.contains("live", ignoreCase = true) -> "live"
                text.contains("video", ignoreCase = true) -> "video"
                text.isBlank() -> "video"
                else -> text.lowercase().replace(Regex("[^a-z0-9_-]"), "-").trim('-').ifBlank { "other" }
            }
            val display = label?.trim()?.take(40).orEmpty()
            return CuratedCategory(key, display)
        }
    }
}

/**
 * A category whose files are found by probing `001.mp4`, `002.mp4`, ... instead of being listed
 * one by one in the manifest. The library refuses to list R2 buckets, so a contiguous, zero-padded
 * naming convention is the only way to see files added later without editing JSON.
 */
data class CuratedAuto(
    val category: CuratedCategory,
    val videoDirUrl: String,
    val thumbDirUrl: String,
    val videoExt: String,
    val thumbExt: String,
    val digits: Int,
    val start: Int,
    val limit: Int,
    val titlePattern: String,
    val credit: String?,
)

data class CuratedManifest(
    val name: String,
    val items: List<CuratedWallpaper>,
    val fromCache: Boolean,
    val auto: List<CuratedAuto> = emptyList(),
    val categories: List<CuratedCategory> = emptyList(),
)

data class CuratedLoad(val manifest: CuratedManifest? = null, val error: String? = null)
data class CuratedInstall(val id: String? = null, val error: String? = null)

/**
 * The author's curated library. It is a small JSON manifest on Cloudflare R2; the videos and
 * thumbnails stay in the same public bucket. A selected film is copied into the normal local
 * screensaver library, then played by the existing video wallpaper path.
 */
object CuratedLibrary {
    private const val TAG = "LunaCurated"
    private const val CACHE_TTL_MS = 6L * 60 * 60 * 1000
    private const val MAX_MANIFEST_BYTES = 2_000_000
    private const val MAX_THUMB_BYTES = 8_000_000

    /** Probe this many numbered files at once; a block with no hits ends a category. */
    private const val AUTO_BATCH = 8
    private const val AUTO_DEFAULT_LIMIT = 200
    private const val AUTO_CACHE_MS = 30L * 60 * 1000

    /** In-process result of the last auto discovery; force refresh (the Retry chip) bypasses it. */
    private var autoCacheKey: String? = null
    private var autoCacheAt = 0L
    private var autoCacheItems: List<CuratedWallpaper> = emptyList()
    private val autoProbeLimiter = Semaphore(12)

    val manifestUrl: String get() = BuildConfig.CURATED_MANIFEST

    private fun cacheFile(context: Context) = File(context.filesDir, "curated-library.json")

    fun configured(): Boolean = !manifestUrl.contains("REPLACE-ME")

    suspend fun load(context: Context, force: Boolean = false): CuratedLoad = withContext(Dispatchers.IO) {
        if (!configured()) return@withContext CuratedLoad(error = "not_configured")
        val cache = cacheFile(context)
        if (!force && cache.isFile && cache.length() > 64 && System.currentTimeMillis() - cache.lastModified() < CACHE_TTL_MS) {
            parse(context, cache.readText(), fromCache = true)?.let { parsed ->
                return@withContext CuratedLoad(manifest = expand(parsed, force))
            }
        }
        val fetched = runCatching { fetchManifest() }
        val manifest = fetched.getOrNull()
        if (manifest != null) {
            val raw = manifest.first
            runCatching {
                val part = File(cache.path + ".part")
                part.writeText(raw)
                part.renameTo(cache)
            }
            val parsed = parse(context, raw, fromCache = false)
            if (parsed == null) Log.w(TAG, "manifest parsed to null (raw=${raw.length})")
            return@withContext CuratedLoad(
                manifest = parsed?.let { expand(it, force) },
                error = if (parsed == null) "parse" else null,
            )
        }
        if (cache.isFile && cache.length() > 64) {
            parse(context, cache.readText(), fromCache = true)?.let { parsed ->
                return@withContext CuratedLoad(manifest = expand(parsed, force))
            }
        }
        Log.w(TAG, "manifest failed", fetched.exceptionOrNull())
        CuratedLoad(error = "network")
    }

    /** Returns the raw JSON and the resolved base. */
    private fun fetchManifest(): Pair<String, String> {
        val connection = open(manifestUrl)
        try {
            connection.connectTimeout = 10_000
            connection.readTimeout = 20_000
            connection.setRequestProperty("User-Agent", "LunaTV/${BuildConfig.VERSION_NAME}")
            connection.setRequestProperty("Accept", "application/json")
            connection.setRequestProperty("Accept-Encoding", "identity")
            val code = connection.responseCode
            Log.i(TAG, "manifest GET $manifestUrl -> $code ${connection.contentType} ${connection.contentLengthLong}")
            if (code !in 200..299) error("HTTP $code")
            val bytes = connection.inputStream.use { input ->
                val out = java.io.ByteArrayOutputStream()
                val buffer = ByteArray(16_384)
                while (true) {
                    val n = input.read(buffer)
                    if (n < 0) break
                    require(out.size() + n <= MAX_MANIFEST_BYTES) { "manifest too large" }
                    out.write(buffer, 0, n)
                }
                out.toByteArray()
            }
            return bytes.toString(Charsets.UTF_8) to manifestUrl
        } finally { connection.disconnect() }
    }

    private fun parse(context: Context, raw: String, fromCache: Boolean): CuratedManifest? = runCatching {
        val text = raw.trim().removePrefix("\uFEFF")
        val root = JSONObject(text)
        val base = root.optString("base").takeIf { it.isNotBlank() } ?: manifestUrl.substringBeforeLast('/')
        val rootCredit = root.optString("credit").takeIf { it.isNotBlank() }?.take(160)
        val auto = parseAuto(root, base, rootCredit)
        val items = ArrayList<CuratedWallpaper>()
        if (auto.isEmpty()) {
            val array = root.optJSONArray("items") ?: root.optJSONArray("wallpapers") ?: return null
            for (i in 0 until array.length()) {
                val o = array.optJSONObject(i) ?: continue
                val video = resolve(base, o.optString("video").ifBlank { o.optString("url") }) ?: continue
                val thumb = resolve(base, o.optString("thumbnail").ifBlank { o.optString("thumb").ifBlank { o.optString("preview") } })
                val rawId = o.optString("id").ifBlank { video.substringAfterLast('/').substringBeforeLast('.') }
                if (rawId.isBlank()) continue
                items += CuratedWallpaper(
                    id = rawId.take(80),
                    title = o.optString("title").ifBlank { rawId }.take(120),
                    category = CuratedCategory.of(
                        o.optString("category").ifBlank { o.optString("type") },
                        o.optString("label").ifBlank { o.optString("categoryLabel") },
                    ),
                    videoUrl = video,
                    thumbnailUrl = thumb,
                    credit = o.optString("credit").takeIf { it.isNotBlank() }?.take(160) ?: rootCredit,
                )
            }
        }
        if (items.isEmpty() && auto.isEmpty()) Log.w(TAG, "manifest has no usable items (raw=${text.length})")
        val categories = if (auto.isNotEmpty()) auto.map { it.category }.distinctBy { it.key }
        else items.map { it.category }.distinctBy { it.key }
        CuratedManifest(
            name = root.optString("name").ifBlank { "LunaTV 精选" },
            items = items.distinctBy { it.id },
            fromCache = fromCache,
            auto = auto,
            categories = categories,
        )
    }.onFailure {
        Log.w(TAG, "parse failed (raw=${raw.length}): ${it.javaClass.simpleName}: ${it.message}", it)
    }.getOrNull()

    /** Reads the optional `auto` array, each entry a numbered folder rather than a list. */
    private fun parseAuto(root: JSONObject, base: String, rootCredit: String?): List<CuratedAuto> {
        val array = root.optJSONArray("auto") ?: return emptyList()
        val result = ArrayList<CuratedAuto>()
        for (i in 0 until array.length()) {
            val o = array.optJSONObject(i) ?: continue
            val category = CuratedCategory.of(
                o.optString("category").ifBlank { o.optString("type") },
                o.optString("label").ifBlank { o.optString("categoryLabel") },
            )
            val fallbackDir = when (category.key) {
                "live" -> "live/videos"
                "video" -> "video/videos"
                else -> "${category.key}/videos"
            }
            val videoDir = resolve(base, o.optString("videoDir").ifBlank { o.optString("videos").ifBlank { fallbackDir } }) ?: continue
            val thumbDir = resolve(base, o.optString("thumbDir").ifBlank {
                when (category.key) {
                    "live" -> "live/thumbs"
                    "video" -> "video/thumbs"
                    else -> "${category.key}/thumbs"
                }
            }) ?: videoDir
            val digits = o.optInt("digits", 3).coerceIn(1, 5)
            val start = o.optInt("start", 1).coerceAtLeast(1)
            val limit = o.optInt("max", o.optInt("limit", AUTO_DEFAULT_LIMIT)).coerceIn(start, start + 500)
            result += CuratedAuto(
                category = category,
                videoDirUrl = videoDir.trimEnd('/'),
                thumbDirUrl = thumbDir.trimEnd('/'),
                videoExt = o.optString("videoExt").ifBlank { "mp4" }.removePrefix(".").lowercase(),
                thumbExt = o.optString("thumbExt").ifBlank { "webp" }.removePrefix(".").lowercase(),
                digits = digits,
                start = start,
                limit = limit,
                titlePattern = o.optString("title").ifBlank {
                    when (category.key) {
                        "live" -> "Live {n}"
                        "video" -> "Video {n}"
                        else -> (category.label.ifBlank { category.key }) + " {n}"
                    }
                }.take(120),
                credit = o.optString("credit").takeIf { it.isNotBlank() }?.take(160) ?: rootCredit,
            )
        }
        return result
    }

    /**
     * Turns numbered `auto` folders into items by HEAD-probing each file. Files are checked in
     * parallel blocks; the first block with nothing at all ends a category. TLS setup to R2 costs
     * about two seconds per request on this TV, so sequential probing of 10 files took 20 seconds.
     */
    private suspend fun expand(manifest: CuratedManifest, force: Boolean): CuratedManifest {
        if (manifest.auto.isEmpty()) return manifest
        val cacheKey = manifest.auto.joinToString("|") {
            "${it.category.key}:${it.videoDirUrl}:${it.digits}:${it.start}:${it.limit}:${it.videoExt}:${it.thumbExt}:${it.titlePattern}"
        }
        if (!force && autoCacheKey == cacheKey &&
            System.currentTimeMillis() - autoCacheAt in 0 until AUTO_CACHE_MS
        ) {
            Log.i(TAG, "auto cache hit, reuse ${autoCacheItems.size} items")
            return manifest.copy(
                items = autoCacheItems,
                auto = emptyList(),
                categories = manifest.auto.map { it.category }.distinctBy { it.key },
            )
        }
        val found = coroutineScope {
            manifest.auto.map { spec ->
                async(Dispatchers.IO) { probeCategory(spec) }
            }.awaitAll().flatten()
        }
        autoCacheKey = cacheKey
        autoCacheAt = System.currentTimeMillis()
        autoCacheItems = found.distinctBy { it.id }
        return manifest.copy(
            items = autoCacheItems,
            auto = emptyList(),
            categories = manifest.auto.map { it.category }.distinctBy { it.key },
        )
    }

    /** Probes one numbered folder; categories run alongside each other so five tabs load together. */
    private suspend fun probeCategory(spec: CuratedAuto): List<CuratedWallpaper> {
        val items = ArrayList<CuratedWallpaper>()
        var first = spec.start
        var probes = 0
        while (first <= spec.limit) {
            val last = minOf(first + AUTO_BATCH - 1, spec.limit)
            val numbers = (first..last).toList()
            val hits = coroutineScope {
                numbers.map { number ->
                    async(Dispatchers.IO) {
                        val name = number.toString().padStart(spec.digits, '0')
                        val video = "${spec.videoDirUrl}/$name.${spec.videoExt}"
                        number to (name to exists(video))
                    }
                }.awaitAll()
            }
            probes += hits.size
            var any = false
            for ((number, pair) in hits) {
                val (name, present) = pair
                if (!present) continue
                any = true
                items += CuratedWallpaper(
                    id = "${spec.category.key}-$name".take(80),
                    title = spec.titlePattern.replace("{n}", name).take(120),
                    category = spec.category,
                    videoUrl = "${spec.videoDirUrl}/$name.${spec.videoExt}",
                    thumbnailUrl = "${spec.thumbDirUrl}/$name.${spec.thumbExt}",
                    credit = spec.credit,
                )
            }
            if (!any) break
            first = last + 1
        }
        Log.i(TAG, "auto ${spec.category.key}: ${spec.videoDirUrl} found ${items.size} after $probes probes")
        return items
    }

    private suspend fun exists(url: String): Boolean = autoProbeLimiter.withPermit {
        val connection = open(url)
        try {
            connection.requestMethod = "HEAD"
            connection.connectTimeout = 4_000
            connection.readTimeout = 4_000
            connection.setRequestProperty("User-Agent", "LunaTV/${BuildConfig.VERSION_NAME}")
            connection.setRequestProperty("Accept", "*/*")
            connection.responseCode in 200..299
        } catch (e: Exception) {
            Log.w(TAG, "HEAD failed $url: ${e.javaClass.simpleName}: ${e.message}")
            false
        } finally { connection.disconnect() }
    }

    private fun resolve(base: String, path: String): String? {
        if (path.isBlank()) return null
        val url = if (path.startsWith("https://")) path
        else base.trimEnd('/') + "/" + path.trimStart('/')
        return url.takeIf { it.startsWith("https://") }
    }

    private fun open(url: String): HttpURLConnection {
        require(url.startsWith("https://")) { "only https is accepted" }
        return (URL(url).openConnection() as HttpURLConnection).apply {
            instanceFollowRedirects = true
            connectTimeout = 10_000
            readTimeout = 20_000
        }
    }

    suspend fun install(
        context: Context,
        item: CuratedWallpaper,
        onProgress: (Int) -> Unit,
    ): CuratedInstall = withContext(Dispatchers.IO) {
        val id = cacheId(item)
        ScreensaverVideos.curated(context).firstOrNull { it.remoteId == item.id }?.let {
            return@withContext CuratedInstall(id = it.id)
        }
        val temp = File(context.cacheDir, "curated-$id.mp4.part")
        try {
            download(context, item.videoUrl, temp, onProgress)
            val stored = ScreensaverVideos.storeCurated(context, id, item.title, temp, item.id, item.credit)
            val video = stored.video ?: return@withContext CuratedInstall(error = stored.error?.key ?: "storage_error")
            item.thumbnailUrl?.let { url ->
                runCatching {
                    val bytes = downloadBytes(url, MAX_THUMB_BYTES)
                    ScreensaverVideos.saveCuratedPoster(context, video.id, bytes)
                }
            }
            CuratedInstall(id = video.id)
        } catch (e: Exception) {
            Log.w(TAG, "install failed: ${item.id}", e)
            CuratedInstall(error = "download_failed")
        } finally { temp.delete() }
    }

    private fun cacheId(item: CuratedWallpaper): String {
        val digest = MessageDigest.getInstance("MD5").digest("${item.id}|${item.videoUrl}".toByteArray())
        return digest.joinToString("") { "%02x".format(it) }
    }

    private fun download(context: Context, url: String, target: File, onProgress: (Int) -> Unit) {
        val connection = open(url)
        try {
            connection.connectTimeout = 12_000
            connection.readTimeout = 30_000
            connection.setRequestProperty("User-Agent", "LunaTV/${BuildConfig.VERSION_NAME}")
            if (connection.responseCode !in 200..299) error("HTTP ${connection.responseCode}")
            val total = connection.contentLengthLong
            if (total > ScreensaverVideos.MAX_FILE_BYTES) error("file too large")
            if (total > 0 && total > ScreensaverVideos.room(context, pending = total)) error("no room")
            var written = 0L
            var lastPercent = -1
            connection.inputStream.use { input ->
                target.outputStream().use { out ->
                    val buffer = ByteArray(256 * 1024)
                    while (true) {
                        val n = input.read(buffer)
                        if (n < 0) break
                        written += n
                        require(written <= ScreensaverVideos.MAX_FILE_BYTES) { "file too large" }
                        out.write(buffer, 0, n)
                        if (total > 0) {
                            val percent = ((written * 100) / total).toInt().coerceIn(0, 99)
                            if (percent != lastPercent) { lastPercent = percent; onProgress(percent) }
                        }
                    }
                }
            }
            if (written <= 0) error("empty file")
            onProgress(100)
        } finally { connection.disconnect() }
    }

    private fun downloadBytes(url: String, limit: Int): ByteArray {
        val connection = open(url)
        try {
            connection.connectTimeout = 10_000
            connection.readTimeout = 15_000
            if (connection.responseCode !in 200..299) error("HTTP ${connection.responseCode}")
            return connection.inputStream.use { input ->
                val out = java.io.ByteArrayOutputStream()
                val buffer = ByteArray(16_384)
                while (true) {
                    val n = input.read(buffer)
                    if (n < 0) break
                    require(out.size() + n <= limit) { "image too large" }
                    out.write(buffer, 0, n)
                }
                out.toByteArray()
            }
        } finally { connection.disconnect() }
    }
}
