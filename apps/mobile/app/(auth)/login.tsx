import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function Login() {
  return (
    <>
      <Stack.Screen options={{ title: "Sign in" }} />
      <Placeholder title="Sign in" story="F1.1" note="Email and password (Supabase Auth). Phone OTP comes later." />
    </>
  );
}
