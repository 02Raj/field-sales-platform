# field-guard (native Android module, Kotlin)

Exposes device-integrity signals to JavaScript. Built as an Expo module.

| Function | Returns | Used for |
| --- | --- | --- |
| `isMockLocation(fix)` | boolean | `Location.isMock()` (API 31+) / `isFromMockProvider()` |
| `listMockApps()` | string[] | installed apps holding mock-location permission |
| `isRooted()` | boolean | su binary, test-keys, Magisk traces (signal only, not proof) |
| `isEmulator()` | boolean | build fingerprint checks |
| `getIntegrityToken(nonce)` | string | Play Integrity API; server verifies the token |
| `openBatterySettings()` | void | OEM-specific autostart / battery optimisation screens |
| `getDeviceId()` | string | stable per-install id for device registration |

All results are **signals**. The server combines them into a risk score; none of them
alone rejects a visit.
