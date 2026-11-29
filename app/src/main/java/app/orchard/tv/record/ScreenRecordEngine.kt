package app.orchard.tv.record

import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaCodecList
import android.media.MediaFormat
import android.media.MediaMuxer
import android.media.projection.MediaProjection
import android.os.Handler
import android.os.HandlerThread
import android.view.Surface
import java.io.File

/**
 * H.264 encoder with an explicit hardware codec. MediaRecorder's default choice on this Sony
 * panel is the software encoder, which only produced a handful of frames at 720p. `screenrecord`
 * reaches about 27 fps at 720p through the TV's MTK hardware encoder, so this path names that
 * encoder instead of letting MediaRecorder pick one.
 */
class ScreenRecordEngine(
    private val projection: MediaProjection,
    private val file: File,
    private val profile: RecordingManager.Profile,
    private val densityDpi: Int,
) {
    data class Result(val frames: Int, val error: String?, val encoder: String)

    @Volatile private var running = true
    private var failure: String? = null
    private var codec: MediaCodec? = null
    private var inputSurface: Surface? = null
    private var display: VirtualDisplay? = null
    private var muxer: MediaMuxer? = null
    private var track = -1
    private var muxerStarted = false
    private var frames = 0
    private var drainThread: Thread? = null
    private var displayThread: HandlerThread? = null

    val encoderName: String get() = runCatching { codec?.name }.getOrNull().orEmpty()

    fun start() {
        val name = chooseEncoder(profile.width, profile.height, profile.fps)
        val nextCodec = if (name != null) {
            runCatching { MediaCodec.createByCodecName(name) }
                .getOrElse { MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC) }
        } else {
            MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
        }
        codec = nextCodec
        val format = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, profile.width, profile.height).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, profile.bitrate)
            setInteger(MediaFormat.KEY_FRAME_RATE, profile.fps)
            setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
        }
        nextCodec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
        inputSurface = nextCodec.createInputSurface()
        nextCodec.start()

        muxer = MediaMuxer(file.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4).apply {
            setOrientationHint(0)
        }

        val thread = HandlerThread("luna-record-display").apply { start() }
        displayThread = thread
        val handler = Handler(thread.looper)
        display = projection.createVirtualDisplay(
            "LunaTV recording",
            profile.width,
            profile.height,
            densityDpi,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            inputSurface,
            null,
            handler,
        )
        if (display == null) throw IllegalStateException("virtual_display_failed")

        drainThread = Thread({ drainLoop() }, "luna-record-drain").apply {
            priority = Thread.NORM_PRIORITY + 1
            start()
        }
    }

    private fun drainLoop() {
        val info = MediaCodec.BufferInfo()
        var eosRequested = false
        var lastError: String? = null
        try {
            while (true) {
                val index = try {
                    codec?.dequeueOutputBuffer(info, 10_000) ?: MediaCodec.INFO_TRY_AGAIN_LATER
                } catch (e: Throwable) {
                    lastError = "encoder_drain_failed"
                    break
                }
                if (index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    if (!muxerStarted) {
                        val outputFormat = codec?.outputFormat
                        if (outputFormat == null) {
                            lastError = "encoder_format_missing"
                            break
                        }
                        val nextTrack = muxer?.addTrack(outputFormat) ?: -1
                        if (nextTrack < 0) {
                            lastError = "muxer_track_failed"
                            break
                        }
                        track = nextTrack
                        muxer?.start()
                        muxerStarted = true
                    }
                } else if (index >= 0) {
                    val buffer = codec?.getOutputBuffer(index)
                    val flags = info.flags
                    if (buffer != null && info.size > 0 && flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0) {
                        if (muxerStarted && track >= 0) {
                            buffer.position(info.offset)
                            buffer.limit(info.offset + info.size)
                            runCatching { muxer?.writeSampleData(track, buffer, info) }
                                .onFailure { lastError = "muxer_write_failed" }
                            frames++
                        }
                    }
                    runCatching { codec?.releaseOutputBuffer(index, false) }
                    if (flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
                }
                if (!running && !eosRequested) {
                    runCatching { codec?.signalEndOfInputStream() }
                    eosRequested = true
                }
            }
        } catch (e: Throwable) {
            lastError = "encoder_drain_failed"
        } finally {
            failure = lastError
        }
    }

    /** Stops the display, drains the encoder and closes the MP4. Returns the failure, if any. */
    fun stop(): Result {
        val name = encoderName
        running = false
        runCatching { display?.release() }
        display = null
        val thread = drainThread
        if (thread != null && thread.isAlive) {
            runCatching { thread.join(4_000) }
        }
        if (thread != null && thread.isAlive) {
            runCatching { codec?.stop() }
            runCatching { thread.join(1_500) }
        }
        drainThread = null
        runCatching { inputSurface?.release() }
        inputSurface = null
        runCatching { codec?.stop() }
        runCatching { codec?.release() }
        codec = null
        if (muxerStarted) runCatching { muxer?.stop() }
        runCatching { muxer?.release() }
        muxer = null
        runCatching { displayThread?.quitSafely() }
        displayThread = null
        return Result(frames, failure, name)
    }

    /** Stops without draining; used when setup fails before the drain thread exists. */
    fun abort() {
        running = false
        runCatching { display?.release() }
        display = null
        runCatching { inputSurface?.release() }
        inputSurface = null
        runCatching { codec?.stop() }
        runCatching { codec?.release() }
        codec = null
        if (muxerStarted) runCatching { muxer?.stop() }
        runCatching { muxer?.release() }
        muxer = null
        runCatching { displayThread?.quitSafely() }
        displayThread = null
    }

    private fun chooseEncoder(width: Int, height: Int, fps: Int): String? {
        var best: String? = null
        var bestScore = -1
        val list = MediaCodecList(MediaCodecList.ALL_CODECS)
        for (info in list.codecInfos) {
            if (!info.isEncoder) continue
            if (!info.supportedTypes.any { it.equals(MediaFormat.MIMETYPE_VIDEO_AVC, ignoreCase = true) }) continue
            val caps = runCatching { info.getCapabilitiesForType(MediaFormat.MIMETYPE_VIDEO_AVC) }.getOrNull() ?: continue
            val video = caps.videoCapabilities ?: continue
            if (!video.isSizeSupported(width, height)) continue
            if (!runCatching { video.areSizeAndRateSupported(width, height, fps.toDouble()) }.getOrDefault(false)) continue
            val name = info.name
            val score = when {
                name.contains("MTK", ignoreCase = true) -> 120
                name.contains("SONY", ignoreCase = true) -> 110
                name.contains("google", ignoreCase = true) || name.contains("c2.android", ignoreCase = true) -> 10
                else -> 60
            }
            if (score > bestScore) {
                bestScore = score
                best = name
            }
        }
        return best
    }
}
