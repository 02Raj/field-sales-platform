package com.beatline.fieldguard

import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

// Device-integrity signals. Each function returns a signal, never a verdict.
class FieldGuardModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FieldGuard")

    AsyncFunction("isRooted") {
      val paths = listOf("/system/bin/su", "/system/xbin/su", "/sbin/su", "/data/adb/magisk")
      Build.TAGS?.contains("test-keys") == true || paths.any { File(it).exists() }
    }

    AsyncFunction("isEmulator") {
      Build.FINGERPRINT.startsWith("generic") ||
        Build.MODEL.contains("Emulator") ||
        Build.HARDWARE.contains("goldfish") ||
        Build.HARDWARE.contains("ranchu")
    }

    // TODO(step 5): isMockLocation via last fused fix (Location.isMock on API 31+),
    // listMockApps via PackageManager + AppOpsManager, getIntegrityToken via
    // com.google.android.play:integrity, openBatterySettings with per-OEM intents.
  }
}
