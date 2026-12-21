import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InvitationResponseButtons from "@/components/invitation-response-buttons";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: player } = await supabase
    .from("players")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!player) {
    return (
      <main className="min-h-screen bg-[#080711] p-6 text-white">
        <div className="mx-auto max-w-3xl rounded-2xl border border-purple-500/30 bg-[#151020] p-8">
          <h1 className="text-2xl font-black">NOTIFICATIONS</h1>
          <p className="mt-3 text-zinc-400">Create your Player Card to receive team invitations.</p>
          <Link href="/create-player" className="mt-5 inline-block rounded-xl bg-purple-600 px-5 py-3 font-bold">CREATE PLAYER CARD</Link>
        </div>
      </main>
    );
  }

  const { data: invitations, error } = await supabase
    .from("invitations")
    .select("id,message,status,created_at,teams(id,team_name,team_tag,logo_url)")
    .eq("player_id", player.id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#080711] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="font-bold text-violet-300">← HOME</Link>
        <p className="mt-8 text-xs font-black tracking-[.25em] text-fuchsia-400">PLAYER ACCOUNT</p>
        <h1 className="mt-2 text-4xl font-black">NOTIFICATIONS</h1>
        <p className="mt-2 text-zinc-400">Your team invitations and updates.</p>

        <section className="mt-8 space-y-4">
          {error && <p className="rounded-xl border border-red-500/30 bg-red-950/30 p-4 text-red-300">Could not load invitations: {error.message}</p>}

          {!error && !invitations?.length && (
            <div className="rounded-2xl border border-white/10 bg-[#151020] p-8 text-center">
              <h2 className="text-xl font-bold">NO INVITATIONS YET</h2>
              <p className="mt-2 text-zinc-400">When a team invites you, it will appear here.</p>
            </div>
          )}

          {invitations?.map((invitation: any) => {
            const team = Array.isArray(invitation.teams) ? invitation.teams[0] : invitation.teams;
            return (
              <article key={invitation.id} className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-[#1b1230] to-[#0d0b16] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-black tracking-widest text-fuchsia-300">TEAM INVITATION</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${invitation.status === "pending" ? "bg-amber-500/15 text-amber-300" : invitation.status === "accepted" ? "bg-green-500/15 text-green-300" : "bg-zinc-500/15 text-zinc-300"}`}>
                    {invitation.status.toUpperCase()}
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-black">
                  {team ? (
                    <Link href={`/teams/${team.id}`} className="text-fuchsia-200 hover:text-white hover:underline">
                      {team.team_name}
                    </Link>
                  ) : "Team"}
                </h2>
                {team?.team_tag && <p className="mt-1 text-sm text-violet-300">TAG: {team.team_tag}</p>}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                  {invitation.message || "This team has invited you to join their roster."}
                </p>
                <p className="mt-3 text-xs text-zinc-500">
                  Received: {new Date(invitation.created_at).toLocaleString()}
                </p>

                {invitation.status === "pending" && (
                  <InvitationResponseButtons invitationId={invitation.id} />
                )}
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
