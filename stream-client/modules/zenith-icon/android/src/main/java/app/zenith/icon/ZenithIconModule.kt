package app.zenith.icon

import android.content.ComponentName
import android.content.pm.PackageManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Switches the launcher entry (activity-alias) so the home-screen icon
 * matches the theme. Called when the app goes to the background: changing
 * the entry the app was opened through while it's on screen can close it.
 */
class ZenithIconModule : Module() {
  private val context get() = appContext.reactContext!!.applicationContext
  private val aliases = listOf("LauncherZenith", "LauncherVelvet", "LauncherNoir")

  private fun component(alias: String) = ComponentName(context.packageName, "${context.packageName}.$alias")

  private fun isEnabled(alias: String): Boolean {
    val state = context.packageManager.getComponentEnabledSetting(component(alias))
    // DEFAULT means "as the manifest says": only Zenith is enabled there.
    return state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED ||
      (state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && alias == "LauncherZenith")
  }

  override fun definition() = ModuleDefinition {
    Name("ZenithIcon")

    Function("current") {
      aliases.firstOrNull { isEnabled(it) } ?: "LauncherZenith"
    }

    Function("setLauncher") { alias: String ->
      if (alias !in aliases) return@Function false
      if (isEnabled(alias) && aliases.none { it != alias && isEnabled(it) }) return@Function false
      val pm = context.packageManager
      // Turn the new one on first, so there's never a moment with no launcher entry.
      pm.setComponentEnabledSetting(component(alias), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP)
      for (other in aliases) {
        if (other != alias) {
          pm.setComponentEnabledSetting(component(other), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP)
        }
      }
      true
    }
  }
}
