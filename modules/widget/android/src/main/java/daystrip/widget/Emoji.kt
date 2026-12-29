package daystrip.widget

/** Characters that phones draw as small pictures in their own colours, with what can follow to change them. */
val EMOJI = Regex(
  "(?:(?:[\\x{1F000}-\\x{1FAFF}]" +
    // Older ones that are pictures by themselves.
    "|[\\u231A\\u231B\\u23E9-\\u23EC\\u23F0\\u23F3\\u2614\\u2615\\u2648-\\u2653\\u267F\\u2693\\u26A1\\u26BD\\u26BE\\u26C4\\u26C5" +
    "\\u26D4\\u26EA\\u26F2\\u26F3\\u26F5\\u26FA\\u26FD\\u2705\\u270A\\u270B\\u2728\\u274C\\u274E\\u2753-\\u2755\\u2757\\u2795-\\u2797\\u2B50\\u2B55]" +
    // The rest are ordinary signs unless they are marked.
    "|[\\u2190-\\u2BFF]\\uFE0F)[\\uFE0F\\x{1F3FB}-\\x{1F3FF}]*\\u200D?[\\u2640\\u2642]?\\uFE0F?)+",
)

/** Splits text into words and small pictures, in order. True for pictures. */
fun parts(text: String): List<Pair<String, Boolean>> {
  val parts = mutableListOf<Pair<String, Boolean>>()
  var from = 0
  for (match in EMOJI.findAll(text)) {
    if (match.range.first > from) parts += text.substring(from, match.range.first) to false
    parts += match.value to true
    from = match.range.last + 1
  }
  if (from < text.length) parts += text.substring(from) to false
  return parts
}
