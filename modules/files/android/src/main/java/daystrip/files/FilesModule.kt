package daystrip.files

import android.content.ContentResolver
import android.net.Uri
import android.provider.DocumentsContract
import expo.modules.kotlin.activityresult.AppContextActivityResultLauncher
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Far more than years of tasks, so a video picked by mistake can't fill the memory. */
private const val MOST_BYTES = 20 * 1024 * 1024

/**
 * Saves and opens text files through the phone's own file screens. The person picks each
 * file, so the app needs no storage permission and can't see any others.
 */
class FilesModule : Module() {
  private val files: ContentResolver
    get() = appContext.reactContext?.contentResolver ?: throw Exceptions.ReactContextLost()

  private lateinit var create: AppContextActivityResultLauncher<String, Uri?>
  private lateinit var choose: AppContextActivityResultLauncher<String, Uri?>

  override fun definition() = ModuleDefinition {
    Name("DaystripFiles")

    RegisterActivityContracts {
      create = registerForActivityResult(CreateFile())
      choose = registerForActivityResult(ChooseFile())
    }

    AsyncFunction("save") Coroutine { name: String, text: String ->
      val file = create.launch(name)
      if (file != null) withContext(Dispatchers.IO) { write(file, text) }
      file != null
    }

    AsyncFunction("open") Coroutine { ->
      choose.launch("*/*")?.let { file -> withContext(Dispatchers.IO) { read(file) } }
    }
  }

  private fun write(file: Uri, text: String) {
    try {
      // "t" empties the file first, or a longer old backup would show through at the end.
      val stream = files.openOutputStream(file, "wt") ?: throw IOException("No access to the file")
      stream.use { it.write(text.toByteArray()) }
    } catch (error: Exception) {
      // Half a backup is worse than none, because it looks like one.
      runCatching { DocumentsContract.deleteDocument(files, file) }
      throw FileException("The file couldn't be saved", error)
    }
  }

  private fun read(file: Uri): String {
    try {
      val stream = files.openInputStream(file) ?: throw IOException("No access to the file")
      val bytes = stream.use { it.readNBytesUpTo(MOST_BYTES + 1) }
      if (bytes.size > MOST_BYTES) throw IOException("The file is too large")
      return bytes.decodeToString()
    } catch (error: Exception) {
      throw FileException("The file couldn't be read", error)
    }
  }
}

private class FileException(message: String, cause: Throwable) : CodedException(message, cause)
