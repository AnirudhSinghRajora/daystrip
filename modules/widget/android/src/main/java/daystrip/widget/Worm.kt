package daystrip.widget

import android.graphics.Canvas
import android.graphics.Path

/**
 * The worm from the logo, standing on `y` and reaching exactly from x0 to x1. The line is the
 * middle of the logo's, on the same 233 by 200 grid, so it keeps its thickness at any length.
 * Its closed eye is cut out of it, or drawn in the colour of `lid` where nothing is behind it.
 */
fun Pen.worm(on: Canvas, x0: Float, x1: Float, y: Float, thick: Float, tall: Float, color: Int, asleep: Boolean = false, lid: Int? = null) {
  val r = thick / 2
  val kx = (x1 - x0 - thick) / 187
  val ky = (tall - thick) / 154
  fun x(at: Int) = x0 + r + (at - 23) * kx
  fun y(at: Int) = y - r - (177 - at) * ky
  val body = Path()
  fun curve(a: Int, b: Int, c: Int, d: Int, e: Int, f: Int) = body.cubicTo(x(a), y(b), x(c), y(d), x(e), y(f))
  body.moveTo(x(23), y(177))
  if (asleep) {
    body.lineTo(x(80), y(177))
    curve(105, 177, 105, 120, 130, 120)
    curve(155, 120, 150, 177, 175, 177)
    body.lineTo(x(210), y(177))
    stroke(on, body, thick, color)
    val eye = Path().apply {
      moveTo(x(210) - r * .45f, y(177) - r * .1f)
      rQuadTo(r * .42f, r * .5f, r * .84f, 0f)
    }
    if (lid == null) on.drawPath(eye, eraser(thick * .12f)) else stroke(on, eye, thick * .12f, lid)
    return
  }
  if (kx > ky * 1.7f) {
    // Stretched out, its legs lean, or the bends would turn into corners.
    body.lineTo(x(28), y(177))
    curve(72, 177, 62, 23, 112, 23)
    curve(160, 23, 150, 117, 192, 117)
    body.lineTo(x(210), y(117))
    stroke(on, body, thick, color)
    return hole(on, x(210), y(117), r * .5f)
  }
  body.lineTo(x(30), y(177))
  curve(56, 177, 71, 160, 71, 131)
  body.lineTo(x(71), y(70))
  curve(71, 42, 88, 23, 112, 23)
  curve(136, 23, 153, 42, 153, 70)
  curve(153, 100, 168, 117, 194, 117)
  body.lineTo(x(210), y(117))
  stroke(on, body, thick, color)
  hole(on, x(210), y(117), r * .5f)
}

/** Above the head of a sleeping worm. */
fun Pen.snore(on: Canvas, x: Float, y: Float, size: Float, color: Int) {
  text(on, "z", x, y, size, color, heavy = true)
  text(on, "z", x + size * .7f, y - size * .8f, size * .7f, color, heavy = true)
}
