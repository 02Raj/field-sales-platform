import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Button, ChipRow, Choice, Empty, ErrorText, Lede, Notice, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";
import { addDays, todayKolkata } from "@/lib/dates";

export default function PlanNew() {
  const params = useLocalSearchParams<{ salesperson?: string; date?: string }>();
  const { membership } = useSession();
  const [salespeople, setSalespeople] = useState<{ user_id: string; name: string }[]>([]);
  const [shops, setShops] = useState<{ id: string; name: string; lat: number | null }[]>([]);
  const [salesperson, setSalesperson] = useState(params.salesperson ?? "");
  const [date, setDate] = useState(params.date ?? todayKolkata());
  const [repeat, setRepeat] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const today = todayKolkata();

  useEffect(() => {
    if (!membership) return;
    supabase.from("memberships").select("user_id").eq("organization_id", membership.organization_id).eq("role", "sales").eq("status", "active")
      .then(async ({ data }) => {
        const rows = data ?? [];
        const ids = rows.map((m) => m.user_id as string);
        const { data: profiles } = ids.length
          ? await supabase.from("profiles").select("id, full_name").in("id", ids)
          : { data: [] };
        setSalespeople(rows.map((m) => ({
          user_id: m.user_id as string,
          name: (profiles ?? []).find((p) => p.id === m.user_id)?.full_name || "Salesperson",
        })));
      });
    supabase.from("shops").select("id, name, lat").eq("organization_id", membership.organization_id).eq("status", "active").order("name")
      .then(({ data }) => setShops(data ?? []));
  }, [membership]);

  useEffect(() => {
    if (!membership || !salesperson || !date) return;
    supabase
      .from("visit_plans")
      .select("visit_plan_items(shop_id, sequence)")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", salesperson)
      .eq("plan_date", date)
      .maybeSingle()
      .then(({ data }) => {
        const items = ((data?.visit_plan_items as { shop_id: string; sequence: number }[]) ?? [])
          .slice()
          .sort((a, b) => a.sequence - b.sequence);
        setSelected(items.map((i) => i.shop_id));
      });
  }, [membership, salesperson, date]);

  const toggle = (id: string) => {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const saveOne = async (planDate: string) => {
    if (!membership) throw new Error("No workspace");
    const { data: plan, error: planErr } = await supabase
      .from("visit_plans")
      .upsert({
        organization_id: membership.organization_id,
        salesperson_id: salesperson,
        plan_date: planDate,
        created_by: (await supabase.auth.getUser()).data.user?.id,
      }, { onConflict: "organization_id,salesperson_id,plan_date" })
      .select("id")
      .single();
    if (planErr || !plan) throw new Error(planErr?.message ?? "Could not save plan");
    await supabase.from("visit_plan_items").delete().eq("plan_id", plan.id);
    const { error: itemErr } = await supabase.from("visit_plan_items").insert(
      selected.map((shop_id, i) => ({
        organization_id: membership.organization_id,
        plan_id: plan.id,
        shop_id,
        sequence: i + 1,
      })),
    );
    if (itemErr) throw new Error(itemErr.message);
  };

  const save = async () => {
    if (!salesperson || selected.length === 0) {
      setError("Pick a salesperson and at least one shop.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await saveOne(date);
      if (repeat) {
        for (let w = 1; w <= 4; w += 1) await saveOne(addDays(date, w * 7));
      }
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save plan");
    } finally {
      setBusy(false);
    }
  };

  const withGps = shops.filter((s) => s.lat != null);
  const noGps = shops.filter((s) => s.lat == null);

  return (
    <Screen footer={<Button label={`Save plan · ${selected.length} shops`} onPress={save} busy={busy} />}>
      <Title>Assign shops</Title>
      <Lede>The salesperson sees only these shops on that date. Tap a shop to add or remove it.</Lede>
      <Lede>Date</Lede>
      <ChipRow>
        <Choice label="Today" selected={date === today} onPress={() => setDate(today)} />
        <Choice label="Tomorrow" selected={date === addDays(today, 1)} onPress={() => setDate(addDays(today, 1))} />
        {params.date && params.date !== today && params.date !== addDays(today, 1) ? (
          <Choice label={params.date} selected={date === params.date} onPress={() => setDate(params.date!)} />
        ) : null}
      </ChipRow>
      <Lede>Salesperson</Lede>
      {salespeople.length === 0 ? <Empty title="No salesperson" body="Invite a salesperson from Team first." /> : (
        <ChipRow>
          {salespeople.map((s) => (
            <Choice key={s.user_id} label={s.name} selected={salesperson === s.user_id} onPress={() => setSalesperson(s.user_id)} />
          ))}
        </ChipRow>
      )}
      <Lede>Shops with GPS</Lede>
      {withGps.length === 0 ? <Empty title="No shops with GPS" body="Add a shop and save its location first." /> : withGps.map((s) => (
        <Choice key={s.id} label={s.name} selected={selected.includes(s.id)} onPress={() => toggle(s.id)} />
      ))}
      {noGps.length > 0 ? <Notice>{`${noGps.length} shop(s) have no GPS and cannot be assigned: ${noGps.map((s) => s.name).join(", ")}`}</Notice> : null}
      <Choice label="Repeat weekly for 4 weeks" selected={repeat} onPress={() => setRepeat((v) => !v)} />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
