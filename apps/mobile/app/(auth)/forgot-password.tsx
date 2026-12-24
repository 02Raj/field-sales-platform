import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function ForgotPassword() {
  return (
    <>
      <Stack.Screen options={{ title: "Reset password" }} />
      <Placeholder title="Reset password" story="F1.1" />
    </>
  );
}
