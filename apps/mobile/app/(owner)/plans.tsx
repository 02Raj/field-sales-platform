import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Button, Empty, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";
import { todayKolkata } from "@/lib/dates";

type Plan = {
  id: string;
  plan_date: string;
  salesperson_id: string;
  shopIds: string[];
  name: string;
  done: number;
};

export default function Plans() {
  const { membership } = useSession();
  const [plans, setPlans] = useState<Plan[]>([]);

  const load = useCallback(async () => {
    if (!membership) return;
    const today = todayKolkata();
    const { data } = await supabase
      .from("visit_plans")
      .select("id, plan_date, salesperson_id, visit_plan_items(shop_id)")
      .eq("organization_id", membership.organization_id)
      .gte("plan_date", today)
      .order("plan_date");
    const rows = data ?? [];
    const ids = [...new Set(rows.map((p) => p.salesperson_id as string))];
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    const { data: visits } = await supabase
      .from("visits")
      .select("salesperson_id, shop_id, checked_in_at_server")
      .eq("organization_id", membership.organization_id)
      .gte("checked_in_at_server", `${today}T00:00:00+05:30`);

    setPlans(rows.map((p) => {
      const shopIds = ((p.visit_plan_items ?? []) as { shop_id: string }[]).map((i) => i.shop_id);
      const done = shopIds.filter((shopId) =>
        (visits ?? []).some((v) => {
          const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v.checked_in_at_server as string));
          return v.salesperson_id === p.salesperson_id && v.shop_id === shopId && day === p.plan_date;
        }),
      ).length;
      return {
        id: p.id as string,
        plan_date: p.plan_date as string,
        salesperson_id: p.salesperson_id as string,
        shopIds,
        name: (profiles ?? []).find((x) => x.id === p.salesperson_id)?.full_name || "Salesperson",
        done,
      };
    }));
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen>
      <Title>Visit plans</Title>
      <Button label="Assign shops" onPress={() => router.push("/(owner)/plan-new")} />
      {plans.length === 0 ? (
        <Empty title="No upcoming plans" body="Pick a salesperson, a date and the shops they must visit." />
      ) : plans.map((p) => (
        <Row
          key={p.id}
          title={p.name}
          subtitle={p.plan_date}
          right={<Pill label={`${p.done}/${p.shopIds.length} done`} tone={p.done === p.shopIds.length && p.shopIds.length > 0 ? "ok" : "brand"} />}
          onPress={() => router.push(`/(owner)/plan-new?salesperson=${p.salesperson_id}&date=${p.plan_date}`)}
        />
      ))}
    </Screen>
  );
}
