# features/auth

Sign-up, sign-in, password reset, workspace onboarding and invitation acceptance (F1.1, F1.2).
Email + password for every role. No phone OTP.

- `actions.ts`: server actions (`signIn`, `signUp`, `requestPasswordReset`, `updatePassword`, `signOut`,
  `createWorkspace`, `setActiveOrganization`, `acceptInvitation`). They use the anon key and the user's
  session, so RLS and the security definer RPCs decide what is allowed. No service role key.
- `components/forms.tsx`: client forms (`useActionState`, pending states, inline errors).

Related code:

| Where | What |
| --- | --- |
| `lib/auth/roles.ts` | Pure logic: role homes, `pickMembership`, `decideAccess`, `safeNext`. Unit tested. |
| `lib/auth/session.ts` | `getUser`, `getCurrentMembership()`, `requireUser`, `requireRole(roles)`. |
| `lib/auth/areas.ts` | Which roles may open `/admin`, `/manager`, `/field`, `/finance` and the office screens. |
| `middleware.ts` | Refreshes the session cookie, sends signed-out users to `/login?next=`, clears a stale org cookie. |
| `app/auth/callback/route.ts` | Target of every email link (confirm sign-up, reset password). |
| `app/forbidden.tsx` | 403 page shown by `requireRole`. |

Flow:

1. Owner signs up → confirms email → `/auth/callback` → `/onboarding/workspace` → `create_workspace()` → `/admin`.
2. Staff open `/invite/<token>` → sign up or sign in with the invited email → `accept_invitation()` → role home.
3. Active organization lives in the `fsp_org` cookie (httpOnly). Only active memberships count. Users with
   several memberships get a switcher at the top of the sidebar.

Role homes: owner/admin `/admin`, manager `/manager`, sales `/field`, accounts `/finance`.
