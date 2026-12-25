import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Empty, ErrorText, Field, Lede, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { enqueue, newId, syncNow } from "@/features/sync/engine";
import { cacheGet, cacheSet } from "@/lib/local";
import { supabase } from "@/lib/supabase";

type Product = { id: string; name: string; unit: string; price: number };

export default function TakeOrder() {
  const { shopId, visit } = useLocalSearchParams<{ shopId: string; visit?: string }>();
  const { membership } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!membership) return;
    (async () => {
      const { data: list } = await supabase
        .from("price_lists")
        .select("id")
        .eq("organization_id", membership.organization_id)
        .eq("is_default", true)
        .maybeSingle();
      const { data: items } = list
        ? await supabase.from("price_list_items").select("product_id, price, products(name, unit, is_active)").eq("price_list_id", list.id)
        : { data: [] };
      const rows = ((items ?? []) as unknown as { product_id: string; price: number; products: { name: string; unit: string; is_active: boolean } | null }[])
        .filter((i) => i.products?.is_active)
        .map((i) => ({ id: i.product_id, name: i.products?.name ?? "Product", unit: i.products?.unit ?? "pcs", price: Number(i.price) }));
      if (rows.length) {
        setProducts(rows);
        await cacheSet(`catalog:${membership.organization_id}`, rows);
      } else {
        setProducts((await cacheGet<Product[]>(`catalog:${membership.organization_id}`)) ?? []);
      }
    })();
  }, [membership]);

  const submit = async () => {
    if (!membership || !visit) return setError("Check in first, then take the order.");
    const items = products
      .map((p) => ({ product_id: p.id, qty: Number(qty[p.id] || 0) }))
      .filter((i) => i.qty > 0);
    if (items.length === 0) return setError("Enter quantity for at least one product.");
    setBusy(true);
    setError("");
    await enqueue("order", {
      orgId: membership.organization_id,
      shopId,
      visitId: visit,
      deviceAt: new Date().toISOString(),
      items,
    }, newId());
    const result = await syncNow();
    setBusy(false);
    if (result.failed) setError("Saved on this phone. It will sync when the network is back.");
    else router.back();
  };

  const total = products.reduce((n, p) => n + (Number(qty[p.id] || 0) * p.price), 0);

  return (
    <Screen footer={<Button label={`Submit order · Rs ${total.toFixed(2)}`} onPress={submit} busy={busy} />}>
      <Title>Take order</Title>
      <Lede>Enter quantity. Price comes from the default list and is saved on the order.</Lede>
      {products.length === 0 ? <Empty title="No products" body="Ask the owner to add products and prices." /> : products.map((p) => (
        <Field
          key={p.id}
          label={`${p.name} · Rs ${p.price} / ${p.unit}`}
          keyboardType="decimal-pad"
          value={qty[p.id] ?? ""}
          onChangeText={(v) => setQty((cur) => ({ ...cur, [p.id]: v }))}
          placeholder="0"
        />
      ))}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
