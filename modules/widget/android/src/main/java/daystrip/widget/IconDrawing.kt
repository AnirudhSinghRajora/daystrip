package daystrip.widget

import android.graphics.Path

/** For a task whose icon hasn't been handed over, such as right after an update: a ring. */
private const val PLAIN = "M3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12"

/** One line of a drawing: M to move, L for a line, C for a curve, and where to. */
data class Stroke(val letter: Char, val points: List<Float>)

private val STROKE = Regex("([MLC])([^MLC]*)")

/**
 * Reads the app's drawings, made by `scripts/make-icons.mjs`. They only use M, L and C, each
 * with all its numbers. Anything else is left out, so a drawing never costs a whole widget.
 */
fun strokes(drawing: String): List<Stroke> = STROKE.findAll(drawing).mapNotNull { match ->
  val (letter, numbers) = match.destructured
  val points = numbers.split(' ').mapNotNull { it.toFloatOrNull() }
  if (points.size == if (letter == "C") 6 else 2) Stroke(letter[0], points) else null
}.toList()

/** On a square of 24. */
fun iconPath(drawing: String) = Path().apply {
  for ((letter, p) in strokes(drawing.ifEmpty { PLAIN })) when (letter) {
    'M' -> moveTo(p[0], p[1])
    'L' -> lineTo(p[0], p[1])
    else -> cubicTo(p[0], p[1], p[2], p[3], p[4], p[5])
  }
}
