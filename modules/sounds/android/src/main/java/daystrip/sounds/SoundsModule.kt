package daystrip.sounds

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.SoundPool
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SoundsModule : Module() {
  private var pool: SoundPool? = null
  private var done = 0
  private var timeUp = 0

  override fun definition() = ModuleDefinition {
    Name("DaystripSounds")

    OnCreate {
      val context = appContext.reactContext ?: return@OnCreate
      // Marked as interface feedback, so it never takes over from music or a call.
      val attributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
      pool = SoundPool.Builder().setMaxStreams(3).setAudioAttributes(attributes).build().also {
        // Loaded ahead of time, so it plays the moment a task is completed.
        done = it.load(context, R.raw.task_done, 1)
        timeUp = it.load(context, R.raw.time_up, 1)
      }
    }

    Function("playDone") { play(done) }

    Function("playTimeUp") { play(timeUp) }

    OnDestroy {
      pool?.release()
      pool = null
    }
  }

  private fun play(sound: Int) {
    val audio = appContext.reactContext?.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
    // Some phones play interface sounds even on silent, so check it ourselves.
    if (audio?.ringerMode == AudioManager.RINGER_MODE_NORMAL) {
      pool?.play(sound, 1f, 1f, 1, 0, 1f)
    }
  }
}
