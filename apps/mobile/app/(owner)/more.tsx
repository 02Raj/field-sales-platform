import { router } from "expo-router";
import { Button, Lede, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";

export default function More() {
  const { membership, signOut, session } = useSession();
  return (
    <Screen>
      <Title>More</Title>
      <Lede>{membership?.org_name}</Lede>
      <Lede>{session?.user.email}</Lede>
      <Row title="Team activity" subtitle="Per salesperson, attendance, missed shops" onPress={() => router.push("/(owner)/activity")} />
      <Row title="Last seen" subtitle="Latest GPS from start, visit or end day" onPress={() => router.push("/(owner)/live")} />
      <Row title="Products" subtitle="Catalogue and default prices" onPress={() => router.push("/(owner)/products")} />
      <Row title="Orders" subtitle="Submitted orders from the field" onPress={() => router.push("/(owner)/orders")} />
      <Row title="Targets" subtitle="Monthly value target vs orders" onPress={() => router.push("/(owner)/targets")} />
      <Row title="Daily report" subtitle="Export visits as CSV" onPress={() => router.push("/(owner)/reports")} />
      <Button label="Sign out" kind="secondary" onPress={() => signOut().then(() => router.replace("/(auth)/login"))} />
    </Screen>
  );
}
