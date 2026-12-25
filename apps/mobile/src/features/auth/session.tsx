import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type Role = "owner" | "admin" | "manager" | "sales" | "accounts";

export type Membership = {
  organization_id: string;
  role: Role;
  org_name: string;
};

type SessionState = {
  ready: boolean;
  session: Session | null;
  membership: Membership | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<SessionState | null>(null);

async function loadMembership(): Promise<Membership | null> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;
  const { data, error } = await supabase
    .from("memberships")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  const org = data.organizations as { name: string } | { name: string }[] | null;
  const orgName = Array.isArray(org) ? org[0]?.name : org?.name;
  return {
    organization_id: data.organization_id as string,
    role: data.role as Role,
    org_name: orgName ?? "Workspace",
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [membership, setMembership] = useState<Membership | null>(null);

  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    setMembership(data.session ? await loadMembership() : null);
  };

  useEffect(() => {
    refresh().finally(() => setReady(true));
    const { data } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<SessionState>(
    () => ({
      ready,
      session,
      membership,
      refresh,
      signOut: async () => {
        await supabase.auth.signOut();
        setSession(null);
        setMembership(null);
      },
    }),
    [ready, session, membership],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("SessionProvider missing");
  return ctx;
}

export function isOwnerRole(role: Role | undefined) {
  return role === "owner" || role === "admin" || role === "manager";
}
