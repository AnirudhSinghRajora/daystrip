package daystrip.reminders

import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class RemindersModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("DaystripReminders")

    // In the background, because setting many alarms takes a moment.
    AsyncFunction("set") { json: String, channelName: String ->
      Scheduler(context).replace(json, channelName)
    }

    Function("status") {
      val power = context.getSystemService(PowerManager::class.java)
      mapOf(
        "allowed" to Notifications(context).allowed,
        "exact" to Scheduler(context).exact,
        "unrestricted" to power.isIgnoringBatteryOptimizations(context.packageName),
      )
    }

    Function("sendTest") { title: String, body: String, seconds: Int, channelName: String ->
      Scheduler(context).test(title, body, seconds, channelName)
    }

    Function("openNotificationSettings") {
      open(
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
          .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName),
      )
    }

    Function("openAppSettings") { open(appDetails()) }

    // Xiaomi's own list of apps that may start by themselves. Other phones don't have it.
    Function("openAutostartSettings") {
      open(
        Intent().setComponent(
          ComponentName(
            "com.miui.securitycenter",
            "com.miui.permcenter.autostart.AutoStartManagementActivity",
          ),
        ),
      )
    }
  }

  private fun appDetails() =
    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null))

  private fun open(intent: Intent) {
    try {
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (error: ActivityNotFoundException) {
      context.startActivity(appDetails().addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (error: SecurityException) {
      context.startActivity(appDetails().addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
  }
}
