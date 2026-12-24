import { requireNativeModule } from "expo-modules-core";

interface FieldGuard {
  isMockLocation(): Promise<boolean>;
  listMockApps(): Promise<string[]>;
  isRooted(): Promise<boolean>;
  isEmulator(): Promise<boolean>;
  getIntegrityToken(nonce: string): Promise<string | null>;
  openBatterySettings(): Promise<void>;
  getDeviceId(): Promise<string>;
}

export default requireNativeModule<FieldGuard>("FieldGuard");
