import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Empty, Lede, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { formatTime, pretty } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string;
  status: string;
  payment_status: string;
  grand_total: number;
  submitted_at: string;
  shops: { name: string } | null;
  salesperson_id: string;
  salesperson: string;
};

export default function Orders() {
  const { membership } = useSession();
  const [rows, setRows] = useState<Order[]>([]);

  const load = useCallback(async () => {
    if (!membership) return;
    const { data } = await supabase
      .from("orders")
      .select("id, status, payment_status, grand_total, submitted_at, salesperson_id, shops(name)")
      .eq("organization_id", membership.organization_id)
      .order("submitted_at", { ascending: false });
    const ids = [...new Set((data ?? []).map((o) => o.salesperson_id as string))];
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    setRows(((data ?? []) as unknown as Order[]).map((o) => ({
      ...o,
      salesperson: (profiles ?? []).find((p) => p.id === o.salesperson_id)?.full_name || "Salesperson",
    })));
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen>
      <Title>Orders</Title>
      <Lede>Order status and payment status stay separate. Payment stays Unpaid until receipts ship.</Lede>
      {rows.length === 0 ? <Empty title="No orders" body="Salespeople can take an order after check-in." /> : rows.map((o) => (
        <Row
          key={o.id}
          title={o.shops?.name ?? "Shop"}
          subtitle={`${o.salesperson} · ${formatTime(o.submitted_at)} · Rs ${Number(o.grand_total).toFixed(2)}`}
          right={<Pill label={`${pretty(o.status)} · ${pretty(o.payment_status)}`} tone={o.status === "cancelled" ? "bad" : "info"} />}
          onPress={() => router.push(`/(owner)/order/${o.id}`)}
        />
      ))}
    </Screen>
  );
}
