import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from "@expo-google-fonts/ibm-plex-sans";
import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono";

/** Pass to useFonts() in the root layout. */
export const fontAssets = {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexMono_400Regular,
};

export const fonts = {
  regular: "IBMPlexSans_400Regular",
  medium: "IBMPlexSans_500Medium",
  semibold: "IBMPlexSans_600SemiBold",
  mono: "IBMPlexMono_400Regular",
} as const;

export const fontSize = { 12: 12, 14: 14, 16: 16, 20: 20, 24: 24 } as const;

/** Section label: 12 px, uppercase, 0.06em tracking. */
export const label = {
  fontFamily: fonts.medium,
  fontSize: 12,
  letterSpacing: 0.72,
  textTransform: "uppercase" as const,
};
