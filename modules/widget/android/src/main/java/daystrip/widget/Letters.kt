package daystrip.widget

import android.graphics.Canvas
import android.graphics.Path
import android.graphics.RectF
import kotlin.math.abs
import kotlin.math.ln

private const val LINE_GAP = 5f

/** Letters stay readable between these, as width compared with their own shape. */
private const val NARROWEST = 0.42f
private const val WIDEST = 3.4f

/** Lines lower than this only happen in a band that is itself lower. */
private const val LOWEST = 15f

/**
 * Splits a title so that its letters stay closest to their own shape when they fill a box.
 * `shape` gives the width of some text for its height.
 */
fun breakTitle(title: String, width: Float, height: Float, shape: (String) -> Float): List<String> {
  val words = title.trim().split(Regex("\\s+"))
  val most = ((height + LINE_GAP) / (LOWEST + LINE_GAP)).toInt().coerceIn(1, words.size)
  fun tall(lines: Int) = (height - LINE_GAP * (lines - 1)) / lines
  // The longest line sets how narrow the letters get. The others can be left short.
  fun stretch(lines: List<String>) = width / tall(lines.size) / lines.maxOf(shape)
  val best = balanced(words, most, shape).minByOrNull { abs(ln(stretch(it))) }!!
  if (stretch(best) >= NARROWEST || best.size == 1) return best
  // Too long even so. Full lines from the top, and only the last one is cut short.
  return filled(words, best.size, width / tall(best.size) / NARROWEST, shape)
}

private fun filled(words: List<String>, lines: Int, most: Float, shape: (String) -> Float): List<String> {
  val rest = words.toMutableList()
  val full = List(lines - 1) { index ->
    var line = rest.removeAt(0)
    // Leaves a word for each line still to come.
    while (rest.size > lines - 1 - index && shape("$line ${rest[0]}") <= most) line += " " + rest.removeAt(0)
    line
  }
  return full + rest.joinToString(" ")
}

/**
 * For one line, two lines and so on up to `most`: the split that keeps the longest line shortest.
 * Each builds on the one before, because trying every split takes far too long for many words.
 */
private fun balanced(words: List<String>, most: Int, shape: (String) -> Float): List<List<String>> {
  val count = words.size
  fun line(from: Int, to: Int) = words.subList(from, to).joinToString(" ")
  val widths = HashMap<Int, Float>()
  fun width(from: Int, to: Int) = widths.getOrPut(from * (count + 1) + to) { shape(line(from, to)) }

  // The best splits of the words from each one on, with the width of their longest line.
  var rest = List(count) { from -> width(from, count) to listOf(from) }
  val splits = mutableListOf(rest[0].second)
  for (lines in 2..most) {
    rest = List(count - lines + 1) { from ->
      (from + 1..count - lines + 1)
        .map { next -> maxOf(width(from, next), rest[next].first) to listOf(from) + rest[next].second }
        .minByOrNull { it.first }!!
    }
    splits += rest[0].second
  }
  return splits.map { starts -> starts.mapIndexed { index, from -> line(from, starts.getOrElse(index + 1) { count }) } }
}

/** Pulls a title to fill a box. Too long for that, it ends in dots. Returns the outline. */
fun Pen.letters(title: String, x: Float, y: Float, w: Float, h: Float): Path {
  val all = Path()
  if (w <= 0 || h <= 0) return all
  val shape = { text: String -> outlineShape(text) }
  val lines = breakTitle(title.take(80), w, h, shape)
  val each = (h - LINE_GAP * (lines.size - 1)) / lines.size
  lines.forEachIndexed { index, line ->
    // A long word gets lower letters first, and is only cut short when those would be too low.
    val whole = w / shape(line) / NARROWEST
    val tall = minOf(each, maxOf(whole, minOf(each, LOWEST)))
    val text = if (tall <= whole) line else shorten(line, w / tall / NARROWEST, shape)
    val outline = outline(text)
    if (outline.isEmpty) return@forEachIndexed
    val top = y + index * (each + LINE_GAP) + (each - tall) / 2
    val wide = minOf(w, shape(text) * tall * WIDEST)
    all.addPath(outline.into(RectF(x, top, x + wide, top + tall)))
  }
  return all
}

/** Draws them, unless the title has none, such as a single emoji. */
fun Pen.title(on: Canvas, title: String, x: Float, y: Float, w: Float, h: Float, color: Int) {
  val path = letters(title, x, y, w, h)
  if (path.isEmpty) text(on, title, x, y + h * 0.85f, h * 0.85f, color, heavy = true, most = w) else fill(on, path, color)
}

private fun Pen.outlineShape(text: String): Float {
  val bounds = RectF().also { outline(text).computeBounds(it, true) }
  // Against the height of a capital, so that a line of only small letters isn't blown up more.
  return if (bounds.isEmpty) 1f else bounds.width() / maxOf(bounds.height(), 50f)
}

private fun shorten(text: String, most: Float, shape: (String) -> Float): String {
  if (shape(text) <= most) return text
  var end = text.length
  while (end > 1 && shape(text.take(end).trimEnd() + "…") > most) end--
  return text.take(end).trimEnd() + "…"
}
