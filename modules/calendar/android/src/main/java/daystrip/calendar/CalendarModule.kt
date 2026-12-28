package daystrip.calendar

import android.content.ActivityNotFoundException
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.database.ContentObserver
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.CalendarContract
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CalendarModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  private var observer: ContentObserver? = null

  override fun definition() = ModuleDefinition {
    Name("DaystripCalendar")
    Events("onChange")

    Function("allowed") { Calendars(context).allowed }

    AsyncFunction("calendars") { Calendars(context).run { if (allowed) list() else emptyList() } }

    AsyncFunction("events") { from: Double, to: Double ->
      Calendars(context).run { if (allowed) events(from.toLong(), to.toLong()).map(Event::toMap) else emptyList() }
    }

    Function("show") { id: String, shown: Boolean -> Calendars(context).show(id, shown) }

    // Listen only once allowed. Android refuses to report changes before that.
    OnStartObserving("onChange") { watch() }
    OnStopObserving("onChange") { unwatch() }
    OnDestroy { unwatch() }

    Function("openEvent") { event: String, begin: Double, end: Double ->
      val uri = ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, event.toLong())
      open(
        Intent(Intent.ACTION_VIEW, uri)
          .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, begin.toLong())
          .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end.toLong()),
      )
    }

    Function("openDay") { moment: Double ->
      val uri = CalendarContract.CONTENT_URI.buildUpon().appendPath("time")
      open(Intent(Intent.ACTION_VIEW, ContentUris.appendId(uri, moment.toLong()).build()))
    }

    Function("openAppSettings") {
      open(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null)))
    }
  }

  private fun watch() {
    if (observer != null || !Calendars(context).allowed) return
    observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
      override fun onChange(selfChange: Boolean) = sendEvent("onChange")
    }.also { context.contentResolver.registerContentObserver(CalendarContract.CONTENT_URI, true, it) }
  }

  private fun unwatch() {
    observer?.let { appContext.reactContext?.contentResolver?.unregisterContentObserver(it) }
    observer = null
  }

  /** False when the phone has no app for it. */
  private fun open(intent: Intent) = try {
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    true
  } catch (error: ActivityNotFoundException) {
    false
  }
}
