package daystrip.reminders

import android.content.Context
import java.time.LocalDate
import org.json.JSONArray
import org.json.JSONObject

/** Words the app handed over, so translations stay in one place. Empty before that. */
class ReminderWords(json: String?) {
  private val all = JSONObject(json ?: "{}")
  /** The name people see for these notifications in the phone's settings. */
  val channel: String get() = all.optString("channel").ifEmpty { "Reminders" }
  val done: String get() = all.optString("done")
  val later: String get() = all.optString("later")
  val testTitle: String get() = all.optString("testTitle")
  val testBody: String get() = all.optString("testBody")
}

/** The reminders as Android needs them, so they can be set again without opening the app. */
class ReminderStore(context: Context) {
  private val prefs = context.getSharedPreferences("daystrip.reminders", Context.MODE_PRIVATE)

  val reminders: List<Reminder>
    get() = adjusted(list("reminders") + again, hidden, list("extra"))

  /** Those asked to come back a little later. */
  private val again: List<Reminder> get() = list("again")

  private val hidden: Set<String>
    get() = prefs.getStringSet("hidden", emptySet()).orEmpty().toSet()

  val shown: Set<String>
    get() = prefs.getStringSet("shown", emptySet()).orEmpty().toSet()

  val words get() = ReminderWords(prefs.getString("words", null))

  private fun list(name: String) = parse(prefs.getString(name, null) ?: "[]")

  // Saved before going on, because Android can stop the app at any moment after this.
  fun save(json: String, shown: Set<String>, words: String) {
    val waiting = stillWanted(again.filter { it.key !in this.shown }, parse(json))
    prefs.edit()
      .putString("reminders", json)
      // The app knows about these by now.
      .remove("hidden").remove("extra")
      .putStringSet("shown", shown)
      .putString("again", write(waiting))
      .putString("words", words)
      .commit()
  }

  fun adjust(hidden: Set<String>, extra: List<Reminder>) {
    prefs.edit().putStringSet("hidden", hidden).putString("extra", write(extra)).commit()
  }

  fun remindAgain(reminder: Reminder) {
    prefs.edit().putString("again", write(again.plusAgain(reminder))).commit()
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
      reminders.map { (key, taskId, title, body, date, at, until, early) ->
        JSONObject().put("key", key).put("taskId", taskId).put("title", title).put("body", body)
          .put("date", date.toString()).put("at", at).put("until", until).put("early", early)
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
      early = item.optBoolean("early"),
    )
  }
}
