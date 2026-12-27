package daystrip.files

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.activityresult.AppContextActivityResultContract
import java.io.ByteArrayOutputStream
import java.io.InputStream

/** Asks where to save a new file. The input is the name it suggests. */
internal class CreateFile : AppContextActivityResultContract<String, Uri?> {
  override fun createIntent(context: Context, input: String) =
    Intent(Intent.ACTION_CREATE_DOCUMENT)
      .addCategory(Intent.CATEGORY_OPENABLE)
      .setType("application/json")
      .putExtra(Intent.EXTRA_TITLE, input)

  override fun parseResult(input: String, resultCode: Int, intent: Intent?) = chosen(resultCode, intent)
}

/** Asks for a file. The input is the kind to show, and some places don't know JSON as one. */
internal class ChooseFile : AppContextActivityResultContract<String, Uri?> {
  override fun createIntent(context: Context, input: String) =
    Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(input)

  override fun parseResult(input: String, resultCode: Int, intent: Intent?) = chosen(resultCode, intent)
}

private fun chosen(resultCode: Int, intent: Intent?): Uri? =
  intent?.data?.takeIf { resultCode == Activity.RESULT_OK }

/** `readNBytes` only exists from Android 13. */
internal fun InputStream.readNBytesUpTo(most: Int): ByteArray {
  val all = ByteArrayOutputStream()
  val part = ByteArray(64 * 1024)
  while (all.size() < most) {
    val count = read(part, 0, minOf(part.size, most - all.size()))
    if (count < 0) break
    all.write(part, 0, count)
  }
  return all.toByteArray()
}
