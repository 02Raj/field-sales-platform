import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function SalespeopleScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Salespeople" }} />
      <Placeholder title="Salespeople" story="F1.2" note="Add a salesperson by email; they set their own password." />
    </>
  );
}
