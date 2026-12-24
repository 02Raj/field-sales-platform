import { Stack } from "expo-router";
import { LoginScreen } from "@beatline/mobile-core";

export default function Login() {
  return (
    <>
      <Stack.Screen options={{ title: "Sign in" }} />
      <LoginScreen appName="Field Sales Admin" />
    </>
  );
}
