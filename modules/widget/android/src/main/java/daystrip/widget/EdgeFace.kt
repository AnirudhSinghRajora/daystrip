package daystrip.widget

import android.graphics.Color
import android.graphics.Paint

private const val TRACK = 0x6B0C1310
private const val PASSED = 0x8C0C1310.toInt()

/** Events from the calendar are hollow. Light, because the strip is dark in both themes. */
private const val EVENT = 0xCCDCE6E1.toInt()

/** The shortest stretch of day to show, so that two tasks don't fill it. */
private const val LEAST = 8 * 60

/** The whole day to scale, straight on the wallpaper. Upright, or lying down when that fits better. */
fun Scene.edge() {
  val lying = w > h
  val day = moment.today
  var from = minOf(moment.now, (day.map { it.start } + moment.busy.map { it.start }).minOrNull() ?: moment.now)
  var to = maxOf(moment.now, (day.map { it.end } + moment.busy.map { it.end }).maxOrNull() ?: moment.now)
  if (to - from < LEAST) {
    from = (from - (LEAST - (to - from)) / 2).coerceIn(0, DAY - LEAST)
    to = maxOf(to, from + LEAST)
  }
  from = maxOf(0, from - 10)
  to = minOf(DAY, to + 10)

  val item = moment.current ?: moment.ahead.firstOrNull()
  says = item?.let { "${it.title}, ${countdown(it)}" } ?: words["empty"]
  val label = item?.let { amount(if (it == moment.current) moment.left else it.start - moment.now) }.orEmpty()
  // Any larger would leave no room for the strip itself.
  val size = 12.5f * minOf(s, 1.25f)
  val length = if (lying) w - 8 else h
  // Room beside the strip for the label, unless it is too narrow for both.
  val across = if (lying) h else w
  val beside = across - 11 - if (lying) size + 8 else maxOf(24f, pen.widthOf("00m", size, true) + 5)
  val labelled = beside >= 20
  val thick = if (labelled) minOf(beside, 56f) else minOf(across - 12, 56f)
  val near = if (labelled) across - thick - 7 else (across - thick) / 2
  val scale = length / (to - from)
  val start = if (lying) 4f else 0f
  fun at(minutes: Int) = start + (minutes - from) * scale
  fun strip(a: Float, b: Float, r: Float, color: Int) =
    if (lying) pen.box(pen.color, a, near, b - a, thick, r, color) else pen.box(pen.color, near, a, thick, b - a, r, color)

  strip(start, start + length, thick / 2, TRACK)
  pen.within(if (lying) start else near, if (lying) near else 0f, if (lying) length else thick, if (lying) thick else length, thick / 2) {
    for (event in moment.busy) {
      val (a, b) = at(event.start) + 1 to maxOf(at(event.end) - 1, at(event.start) + 4)
      val color = if (event.end <= moment.now) EVENT.at(.5f) else EVENT
      if (lying) pen.outline(pen.color, a, near + 1, b - a, thick - 2, 5f, 2f, color)
      else pen.outline(pen.color, near + 1, a, thick - 2, b - a, 5f, 2f, color)
    }
    for (task in day) {
      val over = task.done || task.end <= moment.now
      val (a, b) = at(task.start) + 1 to at(task.end) - 1
      strip(a, maxOf(b, a + 3), 5f, if (over) task.color.at(.42f) else task.color)
      val gone = at(moment.now.coerceIn(task.start, task.end))
      if (!over && gone > a) strip(a - 1, gone, 0f, PASSED)
      val open = if (over) a else maxOf(a, gone + 2)
      val mark = minOf(20f, thick - 14)
      if (b - open < mark + 3) continue
      val (along, aside) = (if (gone > a && !over) open + 3 else (open + b - mark) / 2) to near + (thick - mark) / 2
      pen.icon(pen.color, task.icon, if (lying) along else aside, if (lying) aside else along, mark, if (over) BLOCK_INK.at(.6f) else BLOCK_INK)
    }
  }
  if (!labelled && label.isNotEmpty()) return marker(label, at(moment.now), size, near, thick, lying)
  val now = at(moment.now).coerceIn(start + 3, start + length - 3)
  val (a, b) = near - 5 to near + thick + 5
  // A dark edge, because the wallpaper can be any colour.
  for ((color, wide) in listOf(0x660C1310 to 6f, Color.WHITE to 3.6f)) {
    if (lying) pen.line(pen.color, now, a, now, b, wide, color) else pen.line(pen.color, a, now, b, now, wide, color)
  }
  if (label.isEmpty()) return
  if (lying) {
    val half = pen.widthOf(label, size, true) / 2
    pen.onWallpaper(label, now.coerceIn(half + 4, w - half - 4), near - 9, size, Paint.Align.CENTER)
  } else {
    // Hours above the minutes when they don't fit next to each other.
    val lines = if (pen.widthOf(label, size, true) <= near - 10) listOf(label) else label.split(" ")
    val first = (now + size * .36f - (lines.size - 1) * size * .55f).coerceIn(size, h - 3 - (lines.size - 1) * size * 1.1f)
    lines.forEachIndexed { index, line -> pen.onWallpaper(line, near - 9, first + index * size * 1.1f, size, Paint.Align.RIGHT) }
  }
}

/** The line for now with the time on it, where there is no room beside the strip. */
private fun Scene.marker(label: String, now: Float, size: Float, near: Float, thick: Float, lying: Boolean) {
  val text = pen.widthOf(label, size, true)
  val fitting = size * minOf(1f, (w - 10) / text)
  val wide = if (lying) text + 12 else minOf(w - 2, maxOf(text + 12, thick + 8))
  val tall = size + 7
  val (cx, cy) = if (lying) now.coerceIn(wide / 2 + 2, w - wide / 2 - 2) to near + thick / 2
  else w / 2 to now.coerceIn(tall / 2 + 2, h - tall / 2 - 2)
  pen.box(pen.color, cx - wide / 2 - 1, cy - tall / 2 - 1, wide + 2, tall + 2, tall / 2 + 1, 0x660C1310)
  pen.box(pen.color, cx - wide / 2, cy - tall / 2, wide, tall, tall / 2, Color.WHITE)
  pen.text(pen.color, label, cx, cy + fitting * .36f, fitting, BLOCK_INK, true, Paint.Align.CENTER)
}
