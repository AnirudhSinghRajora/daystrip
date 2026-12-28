package daystrip.widget

import android.graphics.Paint
import kotlin.math.cos
import kotlin.math.sin

/** The next twelve hours as a little planet. The worm walks around it, always where the hour hand would be. */
fun Scene.clockWithWorm() {
  val side = minOf(w, h)
  val worm = side * .15f
  val (cx, cy) = w / 2 to h / 2
  val r = side / 2 - worm * .92f
  val thick = r * .27f
  pen.dot(pen.base, cx, cy, r, Scene.FULL_INK)
  val middle = r - thick / 2
  pen.arc(pen.ink, cx, cy, middle, 0f, 360f, thick, 0x1C000000)
  for (event in moment.busy) {
    val start = maxOf(event.start, moment.now)
    val end = minOf(event.end, moment.now + 12 * 60)
    if (end > start) pen.arc(pen.color, cx, cy, middle, start / 2f + .8f, maxOf((end - start) / 2f - 1.6f, 1.5f), thick * .3f, EVENT_EDGE)
  }
  for (item in listOfNotNull(moment.current) + moment.ahead) {
    val start = maxOf(item.start, moment.now)
    val end = minOf(item.end, moment.now + 12 * 60)
    if (end <= start) continue
    val (from, sweep) = start / 2f + .8f to maxOf((end - start) / 2f - 1.6f, 1.5f)
    pen.arc(pen.color, cx, cy, middle, from, sweep, thick, item.color)
    pen.clearArc(pen.ink, cx, cy, middle, from, sweep, thick + 1)
  }
  for (hour in 0 until 12) {
    val angle = Math.toRadians(hour * 30.0)
    val away = r - thick - r * .11f
    pen.dot(pen.ink, cx + away * sin(angle).toFloat(), cy - away * cos(angle).toFloat(), if (hour % 3 == 0) r * .035f else r * .02f, Scene.MUTED)
  }
  pen.color.save()
  pen.color.rotate(moment.now % 720 / 2f, cx, cy)
  pen.worm(pen.color, cx - worm * .72f, cx + worm * .72f, cy - r + worm * .1f, worm * .33f, worm, Scene.WORM)
  pen.dot(pen.color, cx + worm * .72f - worm * .165f, cy - r + worm * .1f - worm * .165f - 60 * worm * .67f / 154, worm * .085f, BLOCK_INK)
  pen.color.restore()

  val item = moment.current ?: moment.ahead.firstOrNull()
  says = item?.let { "${it.title}, ${countdown(it)}" } ?: words["empty"]
  if (item == null) {
    pen.text(pen.ink, time(moment.now), cx, cy + r * .13f, r * .38f, Scene.FULL_INK, true, Paint.Align.CENTER)
    return
  }
  val most = (r - thick) * 1.45f
  val time = amount(if (item == moment.current) moment.left else item.start - moment.now)
  val size = minOf(r * .4f, r * .4f * most * .95f / pen.widthOf(time, r * .4f, true))
  pen.text(pen.ink, time, cx, cy + size * .3f, size, Scene.FULL_INK, true, Paint.Align.CENTER)
  pen.icon(pen.ink, item.icon, cx - r * .12f, cy + r * .24f, r * .24f, Scene.FULL_INK)
}
