package daystrip.widget

import android.graphics.Color
import android.graphics.Paint

private const val TRACK = 0x6B0C1310
private const val PASSED = 0x8C0C1310.toInt()

/** The shortest stretch of day to show, so that two tasks don't fill it. */
private const val LEAST = 8 * 60

/** The whole day to scale, straight on the wallpaper. Upright, or lying down when that fits better. */
fun Scene.edge() {
  val lying = w > h
  val day = moment.today
  var from = minOf(moment.now, day.minOfOrNull { it.start } ?: moment.now)
  var to = maxOf(moment.now, day.maxOfOrNull { it.end } ?: moment.now)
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
  // Room beside the strip for the label.
  val thick = (if (lying) h - size - 19 else w - 11 - maxOf(24f, pen.widthOf("00m", size, true) + 5)).coerceIn(22f, 56f)
  val near = if (lying) h - thick - 7 else w - thick - 7
  val scale = length / (to - from)
  val start = if (lying) 4f else 0f
  fun at(minutes: Int) = start + (minutes - from) * scale
  fun strip(a: Float, b: Float, r: Float, color: Int) =
    if (lying) pen.box(pen.color, a, near, b - a, thick, r, color) else pen.box(pen.color, near, a, thick, b - a, r, color)

  strip(start, start + length, thick / 2, TRACK)
  pen.within(if (lying) start else near, if (lying) near else 0f, if (lying) length else thick, if (lying) thick else length, thick / 2) {
    for (task in day) {
      val over = task.done || task.end <= moment.now
      val (a, b) = at(task.start) + 1 to at(task.end) - 1
      strip(a, maxOf(b, a + 3), 5f, if (over) task.color.at(.42f) else task.color)
      val gone = at(moment.now.coerceIn(task.start, task.end))
      if (!over && gone > a) strip(a - 1, gone, 0f, PASSED)
      val open = if (over) a else maxOf(a, gone + 2)
      val mark = minOf(20f, thick - 14)
      if (b - open < mark + 3) continue
      val (along, across) = (if (gone > a && !over) open + 3 else (open + b - mark) / 2) to near + (thick - mark) / 2
      pen.icon(pen.color, task.icon, if (lying) along else across, if (lying) across else along, mark, if (over) BLOCK_INK.at(.6f) else BLOCK_INK)
    }
  }
  val now = at(moment.now).coerceIn(start + 3, start + length - 3)
  val (a, b) = near - 5 to near + thick + 4
  // A dark edge, because the wallpaper can be any colour.
  for ((color, wide) in listOf(0x660C1310 to 6f, Color.WHITE to 3.6f)) {
    if (lying) pen.line(pen.color, now, a, now, b, wide, color) else pen.line(pen.color, a, now, b, now, wide, color)
  }
  if (label.isEmpty()) return
  if (lying) {
    val half = pen.widthOf(label, size, true) / 2
    pen.onWallpaper(label, now.coerceIn(half + 4, w - half - 4), near - 9, size, Paint.Align.CENTER)
  } else {
    pen.onWallpaper(label, near - 9, (now + size * .36f).coerceIn(size, h - 3), size, Paint.Align.RIGHT)
  }
}
