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

    AsyncFunction("set") { json: String ->
      WidgetStore(context).save(json)
      // Even if nothing is new: the phone may have dropped the alarm that keeps the widget going.
      DayWidget.refresh(context)
    }
  }
}
