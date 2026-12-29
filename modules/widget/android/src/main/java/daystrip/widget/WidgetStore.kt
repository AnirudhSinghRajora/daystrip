package daystrip.widget

import android.content.Context
import android.graphics.Color
import java.time.LocalDate
import org.json.JSONArray
import org.json.JSONObject

/** What the app last handed over, and what was done on the widgets since. */
class WidgetStore(context: Context) {
  private val prefs = context.getSharedPreferences("daystrip.widget", Context.MODE_PRIVATE)
  private val saved = prefs.getString("day", null)?.let(::JSONObject)

  /** Null until the app has been opened. */
  val plan: Plan? get() = saved?.let(::parse)?.with(actions)
  val words = Words(saved?.getJSONObject("words") ?: JSONObject())

  /** Oldest first. */
  val actions: List<Action> get() = JSONArray(pending).map(::toAction)

  /** The same, as the app reads them. */
  val pending: String get() = prefs.getString("actions", null) ?: "[]"

  /** Takes a new plan from the app, which has already saved the actions with these keys. */
  fun save(json: String, handled: List<String>): Unit = synchronized(LOCK) {
    // Read first, so that one that can't be read never replaces one that can.
    parse(JSONObject(json))
    val rest = actions.filter { it.key !in handled }
    prefs.edit().putString("day", json).putString("actions", write(rest)).commit()
  }

  // Written before going on, because Android can stop the app at any moment after this.
  fun add(action: Action): Unit = synchronized(LOCK) {
    prefs.edit().putString("actions", write(actions + action)).commit()
  }

  /** What was last done on a widget and can still be undone there, until a moment in milliseconds. */
  data class Recent(val id: String, val placed: Boolean, val until: Long)

  var recent: Recent?
    get() = prefs.getString("recent", null)
      ?.let { Recent(it, prefs.getBoolean("recentPlaced", false), prefs.getLong("recentUntil", 0)) }
    set(value) {
      prefs.edit().putString("recent", value?.id).putBoolean("recentPlaced", value?.placed == true)
        .putLong("recentUntil", value?.until ?: 0).commit()
    }

  private fun parse(json: JSONObject): Plan {
    val days = json.getJSONObject("days")
    val icons = json.optJSONObject("icons") ?: JSONObject()
    val toItem = { item: JSONObject -> toItem(item, icons) }
    return Plan(
      through = LocalDate.parse(json.getString("through")),
      days = days.keys().asSequence().associate { LocalDate.parse(it) to days.getJSONArray(it).map(toItem) },
      inbox = json.getJSONArray("inbox").map(toItem),
      look = json.optJSONObject("look")?.let(::toLook),
      reminders = ReminderLook.entries.find { it.name.equals(json.optString("reminders"), ignoreCase = true) }
        ?: ReminderLook.BLOCK,
    )
  }

  private fun toLook(look: JSONObject) = Look(
    light = toShades(look.getJSONObject("light")),
    dark = toShades(look.getJSONObject("dark")),
    blockInk = Color.parseColor(look.getString("blockInk")),
    muted = look.getDouble("muted").toFloat(),
  )

  private fun toShades(shades: JSONObject) = Shades(
    surface = Color.parseColor(shades.getString("surface")),
    seam = Color.parseColor(shades.getString("seam")),
    ink = Color.parseColor(shades.getString("ink")),
    accent = Color.parseColor(shades.optString("accent").ifEmpty { shades.getString("ink") }),
  )

  private fun toItem(item: JSONObject, icons: JSONObject) = Item(
    id = item.getString("id"),
    title = item.getString("title"),
    icon = icons.optString(item.getString("icon")),
    color = Color.parseColor(item.getString("color")),
    start = item.optInt("start"),
    minutes = item.getInt("minutes"),
    done = item.optBoolean("done"),
    remind = if (item.isNull("remind")) null else item.getInt("remind"),
  )

  private fun toAction(item: JSONObject) = Action(
    key = item.getString("key"),
    kind = Action.Kind.valueOf(item.getString("kind").uppercase()),
    id = item.getString("id"),
    date = LocalDate.parse(item.getString("date")),
    minutes = item.getInt("minutes"),
  )

  private fun write(actions: List<Action>) = JSONArray(
    actions.map { (key, kind, id, date, minutes) ->
      JSONObject().put("key", key).put("kind", kind.name.lowercase()).put("id", id)
        .put("date", date.toString()).put("minutes", minutes)
    },
  ).toString()

  private fun <T> JSONArray.map(read: (JSONObject) -> T) = List(length()) { read(getJSONObject(it)) }

  private companion object {
    // A widget can be tapped, on another thread, while the app hands over a new plan.
    val LOCK = Any()
  }
}
