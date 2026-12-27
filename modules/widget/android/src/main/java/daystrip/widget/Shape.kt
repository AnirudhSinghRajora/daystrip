package daystrip.widget

/** How the widget is laid out at a size. Sizes are the smallest that fit, in dp at normal text size. */
enum class Shape(val width: Int, val height: Int) {
  /** One small card with only a title. */
  TITLE(100, 1),

  /** Two of those side by side. */
  TITLES(230, 1),

  /** One small card. */
  SINGLE(100, 62),

  /** Two small cards side by side. */
  SIDE(230, 62),

  /** Two small cards, one above the other. */
  STACK(100, 124),

  /** A large card above a small one. */
  TALL(100, 180),

  /** The same, with room to also say when the task ends. */
  WIDE(230, 180);

  fun fits(width: Float, height: Float, textScale: Float) =
    this.width <= width && heightAt(textScale) <= height

  /** Larger text needs taller cards. */
  fun heightAt(textScale: Float) = height * maxOf(textScale, 1f)

  companion object {
    /** For Android 11 and older. From 12 on, Android chooses in the same way. */
    fun best(width: Float, height: Float, textScale: Float) =
      entries.filter { it.fits(width, height, textScale) }.maxByOrNull { it.width * it.height } ?: TITLE
  }
}
