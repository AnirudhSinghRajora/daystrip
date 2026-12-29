package daystrip.widget

import org.json.JSONObject

/** The words the app handed over, so translations stay in one place. */
class Words(private val all: JSONObject) {
  operator fun get(name: String): String = all.optString(name)

  /** Fills the gaps in a sentence such as "until %". */
  fun with(name: String, vararg values: String): String = fill(get(name), *values)

  /** Such as 1h 30m. */
  fun duration(minutes: Int): String {
    val (hours, rest) = minutes / 60 to minutes % 60
    return when {
      hours == 0 -> with("minutes", "$rest")
      rest == 0 -> with("hours", "$hours")
      else -> "${with("hours", "$hours")} ${with("minutes", "$rest")}"
    }
  }
}

/** Puts values in the gaps, in order. A % in a value, as in "50% off", is not a gap. */
fun fill(text: String, vararg values: String): String {
  val parts = text.split("%")
  return parts.withIndex().joinToString("") { (index, part) ->
    if (index == parts.lastIndex) part else part + values.getOrElse(index) { "%" }
  }
}

/** Without am or pm, because the widgets show little more than half a day. */
fun clockTime(minutes: Int, is24Hour: Boolean): String {
  val hour = minutes / 60 % 24
  val shown = if (is24Hour) hour else (hour + 11) % 12 + 1
  return "%d:%02d".format(shown, minutes % 60)
}
