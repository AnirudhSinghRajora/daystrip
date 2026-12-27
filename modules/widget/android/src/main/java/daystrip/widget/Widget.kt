package daystrip.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import java.util.concurrent.Executors

/** One thread for everything, so two changes at once can't cross, and drags in the app stay smooth. */
private val WORKER = Executors.newSingleThreadExecutor()

/** Does the work off the main thread, after any that was asked for before. */
fun inTurn(work: () -> Unit) = WORKER.execute {
  try {
    work()
  } catch (error: RuntimeException) {
    Log.e("Daystrip", "A widget couldn't be drawn", error)
  }
}

/** The same from a receiver. Android keeps the app alive until it is finished. */
private fun BroadcastReceiver.later(work: () -> Unit) {
  val pending = goAsync()
  inTurn {
    try {
      work()
    } finally {
      pending.finish()
    }
  }
}

/** A widget on the home screen. Android wakes it when it is added or resized. */
abstract class Widget(private val kind: Kind) : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) =
    later { Refresh(context).widgets(kind, ids) }

  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) =
    later { Refresh(context).widgets(kind, intArrayOf(id)) }
}

/** Time went by, the clock was changed, or the app was updated. */
class TickReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = later { Refresh(context).all() }
}

/** Something on a widget was tapped. */
class TapReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val action = Taps.read(intent) ?: return
    later { Taps(context).run(action) }
  }
}
