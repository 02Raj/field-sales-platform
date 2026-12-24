import { Stack } from "expo-router";
import { ForgotPasswordScreen } from "@beatline/mobile-core";

export default function ForgotPassword() {
  return (
    <>
      <Stack.Screen options={{ title: "Reset password" }} />
      <ForgotPasswordScreen />
    </>
  );
}
