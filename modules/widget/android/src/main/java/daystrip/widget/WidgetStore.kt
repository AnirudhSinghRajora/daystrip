package daystrip.widget

import android.content.Context
import android.graphics.Color
import java.time.LocalDate
import org.json.JSONArray
import org.json.JSONObject

/** What the app last handed over, so the widget can carry on while the app is closed. */
class WidgetStore(context: Context) {
  private val prefs = context.getSharedPreferences("daystrip.widget", Context.MODE_PRIVATE)

  /** Null until the app has been opened. */
  val plan: Plan?
    get() = prefs.getString("plan", null)?.let(::parse)

  fun save(json: String) {
    // Read first, so that one that can't be read never replaces one that can.
    parse(json)
    prefs.edit().putString("plan", json).commit()
  }

  private fun parse(json: String): Plan {
    val plan = JSONObject(json)
    val left = plan.getJSONArray("left")
    return Plan(
      through = LocalDate.parse(plan.getString("through")),
      left = List(left.length(), left::getString),
      entries = plan.getJSONArray("entries").map { entry ->
        Entry(
          date = LocalDate.parse(entry.getString("date")),
          at = entry.getInt("at"),
          cards = entry.getJSONArray("cards").map(::toCard),
        )
      },
    )
  }

  private fun toCard(item: JSONObject) = Card(
    title = item.getString("title"),
    line = item.optString("line"),
    icon = item.optString("icon"),
    color = if (item.has("color")) Color.parseColor(item.getString("color")) else null,
    from = if (item.has("from")) item.getInt("from") else null,
    to = if (item.has("to")) item.getInt("to") else null,
  )

  private fun <T> JSONArray.map(read: (JSONObject) -> T) = List(length()) { read(getJSONObject(it)) }
}
