package daystrip.widget

/** The colours that differ between light and dark. */
data class Shades(
  val surface: Int,
  val seam: Int,
  val ink: Int,
  /** The theme's own colour, for the small icon and the buttons of a reminder. */
  val accent: Int,
)

/** The theme chosen in the app. Both halves, because Android picks one without telling us. */
data class Look(
  val light: Shades,
  val dark: Shades,
  /** Text on a task's colour. */
  val blockInk: Int,
  /** How strong the ink is for quieter text, up to 1. */
  val muted: Float,
) {
  companion object {
    /** For a plan from a version without themes. The colours in `res` go with it. */
    const val BLOCK_INK = 0xFF10201A.toInt()
    const val MUTED = .67f
  }
}
