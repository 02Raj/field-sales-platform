import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Button, Empty, ErrorText, Field, Lede, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";

type Product = { id: string; name: string; unit: string; tax_rate: number; is_active: boolean; price: number | null };

export default function Products() {
  const { membership } = useSession();
  const [rows, setRows] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("pcs");
  const [price, setPrice] = useState("");
  const [tax, setTax] = useState("0");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!membership) return;
    const { data: products } = await supabase
      .from("products")
      .select("id, name, unit, tax_rate, is_active")
      .eq("organization_id", membership.organization_id)
      .order("name");
    const { data: list } = await supabase
      .from("price_lists")
      .select("id")
      .eq("organization_id", membership.organization_id)
      .eq("is_default", true)
      .maybeSingle();
    const { data: items } = list
      ? await supabase.from("price_list_items").select("product_id, price").eq("price_list_id", list.id)
      : { data: [] };
    setRows((products ?? []).map((p) => ({
      id: p.id as string,
      name: p.name as string,
      unit: p.unit as string,
      tax_rate: Number(p.tax_rate),
      is_active: Boolean(p.is_active),
      price: items?.find((i) => i.product_id === p.id)?.price != null ? Number(items.find((i) => i.product_id === p.id)?.price) : null,
    })));
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async () => {
    if (!membership) return;
    if (!name.trim()) return setError("Enter the product name.");
    if (!price || Number(price) < 0) return setError("Enter the price.");
    setBusy(true);
    setError("");
    const { data: product, error: prodErr } = await supabase.from("products").insert({
      organization_id: membership.organization_id,
      name: name.trim(),
      unit: unit.trim() || "pcs",
      tax_rate: Number(tax) || 0,
    }).select("id").single();
    if (prodErr || !product) {
      setBusy(false);
      setError(prodErr?.message ?? "Could not save product");
      return;
    }
    let listId: string | null = null;
    const { data: existing } = await supabase
      .from("price_lists")
      .select("id")
      .eq("organization_id", membership.organization_id)
      .eq("is_default", true)
      .maybeSingle();
    if (existing) listId = existing.id as string;
    else {
      const { data: created, error: listErr } = await supabase.from("price_lists").insert({
        organization_id: membership.organization_id,
        name: "Default",
        is_default: true,
      }).select("id").single();
      if (listErr || !created) {
        setBusy(false);
        setError(listErr?.message ?? "Could not create price list");
        return;
      }
      listId = created.id as string;
    }
    const { error: itemErr } = await supabase.from("price_list_items").insert({
      organization_id: membership.organization_id,
      price_list_id: listId,
      product_id: product.id,
      price: Number(price),
    });
    setBusy(false);
    if (itemErr) {
      setError(itemErr.message);
      return;
    }
    setName("");
    setPrice("");
    await load();
  };

  return (
    <Screen footer={<Button label="Save product" onPress={save} busy={busy} />}>
      <Title>Products</Title>
      <Lede>Add a product and its default price. Orders use this price and keep a snapshot.</Lede>
      <Field label="Product name" value={name} onChangeText={setName} />
      <Field label="Unit" value={unit} onChangeText={setUnit} />
      <Field label="Price" keyboardType="decimal-pad" value={price} onChangeText={setPrice} />
      <Field label="Tax %" keyboardType="decimal-pad" value={tax} onChangeText={setTax} />
      <ErrorText>{error}</ErrorText>
      {rows.length === 0 ? <Empty title="No products" body="Add the first product and price." /> : rows.map((p) => (
        <Row
          key={p.id}
          title={p.name}
          subtitle={`${p.unit} · tax ${p.tax_rate}%`}
          right={<Pill label={p.price != null ? `Rs ${p.price}` : "No price"} tone={p.price != null ? "ok" : "warn"} />}
        />
      ))}
    </Screen>
  );
}
