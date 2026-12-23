import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { signOut } from "@/features/auth/actions";
import form from "@/components/form/form.module.css";

export const metadata = { title: "No access" };

/** 403 page, rendered by forbidden() from requireRole(). */
export default function Forbidden() {
  return (
    <AuthFrame
      title="You do not have access to this page"
      lede="Your role in this organization cannot open this area. If you think this is wrong, ask your company admin."
      footer={<form action={signOut}><button type="submit" className={form.textButton}>Sign out</button></form>}
    >
      <div className={form.form}>
        <Link href="/" className={form.primary}>Go to my home</Link>
      </div>
    </AuthFrame>
  );
}
