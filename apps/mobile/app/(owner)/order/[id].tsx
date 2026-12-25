import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Button, Card, ErrorText, Field, Lede, Pill, Row, Screen, Title } from "@/components/ui";
import { pretty } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [items, setItems] = useState<{ id: string; qty: number; unit_price: number; line_total: number; products: { name: string } | null }[]>([]);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await supabase.from("orders").select("*, shops(name)").eq("id", id).maybeSingle();
    setOrder(data);
    const { data: lines } = await supabase.from("order_items").select("id, qty, unit_price, line_total, products(name)").eq("order_id", id);
    setItems((lines ?? []) as unknown as typeof items);
  };

  useEffect(() => { load(); }, [id]);

  const move = async (to: string) => {
    const { error: err } = await supabase.rpc("transition_order", { p_order_id: id, p_to: to, p_reason: reason || null });
    if (err) setError(err.message);
    else load();
  };

  if (!order) return <Screen><Lede>Loading order…</Lede></Screen>;
  const shop = order.shops as { name?: string } | null;
  const status = String(order.status);

  return (
    <Screen>
      <Title>{shop?.name ?? "Order"}</Title>
      <Pill label={`Order: ${pretty(status)}`} tone={status === "cancelled" ? "bad" : "info"} />
      <Pill label={`Payment: ${pretty(order.payment_status as string)}`} tone="mute" />
      <Card>
        <Lede>{`Total Rs ${Number(order.grand_total).toFixed(2)}`}</Lede>
        <Lede>{`Tax Rs ${Number(order.tax_total).toFixed(2)}`}</Lede>
        {order.due_date ? <Lede>Due {String(order.due_date)}</Lede> : null}
      </Card>
      {items.map((item) => (
        <Row key={item.id} title={item.products?.name ?? "Product"} subtitle={`${item.qty} x Rs ${Number(item.unit_price).toFixed(2)}`} right={<Pill label={`Rs ${Number(item.line_total).toFixed(2)}`} tone="brand" />} />
      ))}
      <ErrorText>{error}</ErrorText>
      {status === "submitted" ? <Button label="Accept order" onPress={() => move("accepted")} /> : null}
      {status === "accepted" ? <Button label="Mark processing" onPress={() => move("processing")} /> : null}
      {status === "processing" || status === "partially_fulfilled" ? <Button label="Mark fulfilled" onPress={() => move("fulfilled")} /> : null}
      {status !== "fulfilled" && status !== "cancelled" ? (
        <>
          <Field label="Cancel reason" value={reason} onChangeText={setReason} hint="Required to cancel" />
          <Button label="Cancel order" kind="danger" onPress={() => move("cancelled")} />
        </>
      ) : null}
    </Screen>
  );
}
