package daystrip.reminders

import android.content.Context
import java.time.LocalDate
import org.json.JSONArray
import org.json.JSONObject

/** The reminders as Android needs them, so they can be set again without opening the app. */
class ReminderStore(context: Context) {
  private val prefs = context.getSharedPreferences("daystrip.reminders", Context.MODE_PRIVATE)

  val reminders: List<Reminder>
    get() = adjusted(parse(prefs.getString("reminders", null) ?: "[]"), hidden, parse(prefs.getString("extra", null) ?: "[]"))

  private val hidden: Set<String>
    get() = prefs.getStringSet("hidden", emptySet()).orEmpty().toSet()

  val shown: Set<String>
    get() = prefs.getStringSet("shown", emptySet()).orEmpty().toSet()

  /** The name people see for these notifications in the phone's settings. */
  val channelName: String
    get() = prefs.getString("channelName", null) ?: "Reminders"

  // Saved before going on, because Android can stop the app at any moment after this.
  fun save(json: String, shown: Set<String>, channelName: String) {
    prefs.edit()
      .putString("reminders", json)
      // The app knows about these by now.
      .remove("hidden").remove("extra")
      .putStringSet("shown", shown)
      .putString("channelName", channelName)
      .commit()
  }

  fun adjust(hidden: Set<String>, extra: List<Reminder>) {
    prefs.edit().putStringSet("hidden", hidden).putString("extra", write(extra)).commit()
  }

  fun markShown(keys: Collection<String>) {
    if (keys.isNotEmpty()) prefs.edit().putStringSet("shown", shown + keys).commit()
  }

  companion object {
    fun parse(json: String): List<Reminder> {
      val array = JSONArray(json)
      return List(array.length()) { index -> toReminder(array.getJSONObject(index)) }
    }

    private fun write(reminders: List<Reminder>) = JSONArray(
      reminders.map { (key, taskId, title, body, date, at, until) ->
        JSONObject().put("key", key).put("taskId", taskId).put("title", title).put("body", body)
          .put("date", date.toString()).put("at", at).put("until", until)
      },
    ).toString()

    private fun toReminder(item: JSONObject) = Reminder(
      key = item.getString("key"),
      taskId = item.getString("taskId"),
      title = item.getString("title"),
      body = item.getString("body"),
      date = LocalDate.parse(item.getString("date")),
      at = item.getLong("at"),
      until = item.getLong("until"),
    )
  }
}
