package daystrip.nightmode

import android.app.UiModeManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NightModeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DaystripNightMode")

    Function("set") { mode: String ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return@Function
      appContext.reactContext?.getSystemService(UiModeManager::class.java)?.setApplicationNightMode(
        when (mode) {
          "light" -> UiModeManager.MODE_NIGHT_NO
          "dark" -> UiModeManager.MODE_NIGHT_YES
          // For one app, this means whatever the phone does.
          else -> UiModeManager.MODE_NIGHT_AUTO
        },
      )
    }
  }
}
