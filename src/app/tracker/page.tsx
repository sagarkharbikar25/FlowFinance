import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { TrackerClient } from "@/components/TrackerClient";
import { SESSION_COOKIE, verifySessionToken } from "@/server/lib/auth";

export const dynamic = "force-dynamic";

export default async function TrackerPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token || !verifySessionToken(token)) {
    redirect("/login");
  }

  return (
    <AppShell>
      <TrackerClient />
    </AppShell>
  );
}
