package daystrip.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.text.TextPaint
import android.text.TextUtils

/** For calendar events, which are drawn hollow. Clear on both light and dark cards. */
const val EVENT_EDGE = 0xFF84958C.toInt()

/** How much smaller text may get to fit, before it is cut short. */
private const val SMALLER = 0.72f

/** Fades a colour. */
fun Int.at(share: Float) = Color.argb((Color.alpha(this) * share).toInt(), Color.red(this), Color.green(this), Color.blue(this))

/** Mixes a colour towards another. */
fun Int.mix(other: Int, share: Float): Int {
  fun part(of: (Int) -> Int) = (of(this) + (of(other) - of(this)) * share).toInt()
  return Color.rgb(part(Color::red), part(Color::green), part(Color::blue))
}

/** A place that can be tapped, in dp. */
data class Tap(val area: RectF, val label: String, val action: Action)

/**
 * Draws one widget, in dp, in up to three layers. `color` looks the same in both themes. Below
 * and above it, `base` and `ink` are stencils that Android fills with the theme's own paper and
 * ink. So a change of theme needs nothing from us, although we are never told about it.
 */
class Pen(private val context: Context, val width: Float, val height: Float, private val density: Float) {
  /** Larger text settings count, up to where nothing would fit any more. */
  val scale = context.resources.configuration.fontScale.coerceIn(0.9f, 1.5f)
  val taps = mutableListOf<Tap>()

  private class Layer(val bitmap: Bitmap, density: Float) {
    val canvas = Canvas(bitmap).apply { scale(density, density) }
  }

  private fun layer(config: Bitmap.Config) = Layer(
    Bitmap.createBitmap(maxOf(1, (width * density).toInt()), maxOf(1, (height * density).toInt()), config), density,
  )

  private val baseLayer = lazy { layer(Bitmap.Config.ALPHA_8) }
  private val colorLayer = lazy { layer(Bitmap.Config.ARGB_8888) }
  private val inkLayer = lazy { layer(Bitmap.Config.ALPHA_8) }
  val base: Canvas get() = baseLayer.value.canvas
  val color: Canvas get() = colorLayer.value.canvas
  val ink: Canvas get() = inkLayer.value.canvas

  /** Null if nothing was drawn there. */
  val baseBitmap get() = if (baseLayer.isInitialized()) baseLayer.value.bitmap else null
  val colorBitmap get() = if (colorLayer.isInitialized()) colorLayer.value.bitmap else null
  val inkBitmap get() = if (inkLayer.isInitialized()) inkLayer.value.bitmap else null

  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)

  fun box(on: Canvas, x: Float, y: Float, w: Float, h: Float, r: Float, color: Int) {
    if (w <= 0 || h <= 0) return
    val corner = minOf(r, w / 2, h / 2)
    on.drawRoundRect(x, y, x + w, y + h, corner, corner, fill(color))
  }

  /** Only the edge of a box, inside its bounds. */
  fun outline(on: Canvas, x: Float, y: Float, w: Float, h: Float, r: Float, thick: Float, color: Int) {
    if (w <= thick || h <= thick) return box(on, x, y, w, h, r, color)
    val half = thick / 2
    val corner = minOf(r, w / 2, h / 2)
    on.drawRoundRect(x + half, y + half, x + w - half, y + h - half, corner, corner, stroke(color, thick))
  }

  fun dot(on: Canvas, x: Float, y: Float, r: Float, color: Int) = on.drawCircle(x, y, r, fill(color))

  /** Cuts a hole, so what is behind shows through in either theme. */
  fun hole(on: Canvas, x: Float, y: Float, r: Float) =
    on.drawCircle(x, y, r, fill(Color.BLACK).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR) })

  /** The same, along a line. */
  fun eraser(thick: Float) =
    stroke(Color.BLACK, thick).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR) }

  fun line(on: Canvas, x1: Float, y1: Float, x2: Float, y2: Float, thick: Float, color: Int) =
    on.drawLine(x1, y1, x2, y2, stroke(color, thick))

  fun stroke(on: Canvas, path: Path, thick: Float, color: Int) = on.drawPath(path, stroke(color, thick))

  fun arc(on: Canvas, x: Float, y: Float, r: Float, from: Float, sweep: Float, thick: Float, color: Int) =
    on.drawArc(x - r, y - r, x + r, y + r, from - 90, sweep, false, stroke(color, thick).apply { strokeCap = Paint.Cap.BUTT })

  fun clearArc(on: Canvas, x: Float, y: Float, r: Float, from: Float, sweep: Float, thick: Float) =
    on.drawArc(x - r, y - r, x + r, y + r, from - 90, sweep, false, eraser(thick).apply { strokeCap = Paint.Cap.BUTT })

  fun fill(on: Canvas, path: Path, color: Int) = on.drawPath(path, fill(color))

  /** A task's icon, from its drawing. */
  fun icon(on: Canvas, drawing: String, x: Float, y: Float, size: Float, color: Int) {
    on.save()
    on.translate(x, y)
    on.scale(size / 24, size / 24)
    on.drawPath(iconPath(drawing), stroke(color, 2.2f))
    on.restore()
  }

  fun drawable(on: Canvas, id: Int, x: Float, y: Float, size: Float, color: Int) {
    val picture = context.getDrawable(id)?.mutate() ?: return
    picture.setTint(color)
    on.save()
    on.translate(x, y)
    on.scale(size / 96, size / 96)
    picture.setBounds(0, 0, 96, 96)
    picture.draw(on)
    on.restore()
  }

  /** Whether text can be shown whole in a width, if need be a little smaller. */
  fun fits(text: String, size: Float, most: Float) = widthOf(text, size, heavy = true) * SMALLER <= most

  /**
   * Text at its own proportions. Past `most` wide it gets a little smaller, and then ends in
   * dots. Returns its width.
   */
  fun text(
    on: Canvas, text: String, x: Float, y: Float, size: Float, color: Int,
    heavy: Boolean = false, align: Paint.Align = Paint.Align.LEFT, most: Float = Float.MAX_VALUE,
  ): Float {
    val full = textPaint(size, heavy).measureText(text)
    val paint = textPaint(size * (most / full).coerceIn(SMALLER, 1f), heavy).apply { this.color = color }
    val shown = if (most == Float.MAX_VALUE) text
    else TextUtils.ellipsize(text, paint, maxOf(most, 0f), TextUtils.TruncateAt.END).toString()
    val wide = paint.measureText(shown)
    val left = when (align) {
      Paint.Align.LEFT -> x
      Paint.Align.CENTER -> x - wide / 2
      Paint.Align.RIGHT -> x - wide
    }
    if (!inkLayer.isInitialized() || on !== ink || !EMOJI.containsMatchIn(shown)) {
      on.drawText(shown, left, y, paint)
      return wide
    }
    // The ink layer is a stencil, where a small picture would become a blot.
    var at = left
    for ((part, picture) in parts(shown)) {
      (if (picture) this.color else on).drawText(part, at, y, paint)
      at += paint.measureText(part)
    }
    return wide
  }

  /** White, with a shadow that keeps it readable on any wallpaper. */
  fun onWallpaper(text: String, x: Float, y: Float, size: Float, align: Paint.Align) {
    val paint = textPaint(size, true).apply {
      color = Color.WHITE
      textAlign = align
      setShadowLayer(3f, 0f, 1f, 0xB30C1310.toInt())
    }
    color.drawText(text, x, y, paint)
  }

  /** Draws on the colour layer and keeps only what is inside a rounded box, with smooth edges. */
  fun within(x: Float, y: Float, w: Float, h: Float, r: Float, draw: () -> Unit) {
    val all = RectF(x, y, x + w, y + h)
    color.saveLayer(all, null)
    draw()
    keepInside(color, all, r)
    color.restore()
  }

  /** For bands and backgrounds that run to the edge. Newer versions of Android also do this. */
  fun roundCorners(r: Float) {
    if (colorLayer.isInitialized()) keepInside(color, RectF(0f, 0f, width, height), r)
  }

  private fun keepInside(on: Canvas, box: RectF, r: Float) {
    val outside = Path().apply {
      fillType = Path.FillType.INVERSE_WINDING
      addRoundRect(box, r, r, Path.Direction.CW)
    }
    on.drawPath(outside, fill(Color.BLACK).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR) })
  }

  /** Breaks text between words into lines of at most `most` wide. The last one takes what is left. */
  fun lines(text: String, size: Float, most: Float, count: Int): List<String> {
    if (count == 1 || widthOf(text, size, heavy = true) <= most) return listOf(text)
    val words = text.split(" ")
    val first = (words.size - 1 downTo 1).map { words.take(it).joinToString(" ") }
      .firstOrNull { widthOf(it, size, heavy = true) <= most } ?: return listOf(text)
    return listOf(first) + lines(text.drop(first.length + 1), size, most, count - 1)
  }

  fun widthOf(text: String, size: Float, heavy: Boolean = false) = textPaint(size, heavy).measureText(text)

  /** The outline of some text, at 100 dp. */
  fun outline(text: String): Path = Path().also {
    val paint = textPaint(100f, true).apply { letterSpacing = -0.02f }
    paint.getTextPath(text, 0, text.length, 0f, 0f, it)
  }

  private fun textPaint(size: Float, heavy: Boolean) = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
    typeface = context.resources.getFont(if (heavy) R.font.bricolage_heavy else R.font.bricolage_medium)
    textSize = size
    isLinearText = true
  }

  private fun fill(color: Int) = paint.apply {
    reset()
    isAntiAlias = true
    this.color = color
  }

  private fun stroke(color: Int, thick: Float) = fill(color).apply {
    style = Paint.Style.STROKE
    strokeWidth = thick
    strokeCap = Paint.Cap.ROUND
    strokeJoin = Paint.Join.ROUND
  }
}

/** Moves and stretches an outline to fill a box exactly. */
fun Path.into(box: RectF): Path {
  val bounds = RectF().also { computeBounds(it, true) }
  return Path().also { transform(Matrix().apply { setRectToRect(bounds, box, Matrix.ScaleToFit.FILL) }, it) }
}
