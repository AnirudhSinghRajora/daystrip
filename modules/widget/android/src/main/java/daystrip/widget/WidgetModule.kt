package daystrip.widget

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WidgetModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("DaystripWidget")
    Events("onAction")

    OnCreate { live = this@WidgetModule }
    OnDestroy { if (live === this@WidgetModule) live = null }

    AsyncFunction("set") { json: String, handled: List<String> ->
      WidgetStore(context).save(json, handled)
      // Even if nothing is new: the phone may have dropped the alarm that keeps them going.
      val context = context
      inTurn { Refresh(context).all() }
    }

    Function("pending") { WidgetStore(context).pending }
  }

  fun onAction() = sendEvent("onAction")

  companion object {
    /** Set while the app is running. */
    @Volatile var live: WidgetModule? = null
      private set
  }
}
