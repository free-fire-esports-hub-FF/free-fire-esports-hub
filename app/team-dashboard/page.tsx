import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PlayerCard from "@/components/player-card";
import TeamCard from "@/components/team-card";
import DeleteTeamButton from "@/components/delete-team-button";
import RemoveTeamMemberButton from "@/components/remove-team-member-button";

export default async function TeamDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login?type=team");
  if (user.user_metadata?.account_type !== "team_owner") redirect("/");

  const { data: teams, error } = await supabase
    .from("teams")
    .select("id,team_name,team_tag,logo_url,country,region,team_level,division,recruitment_status,description")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const teamIds = (teams ?? []).map(team => team.id);

  const { data: playerCards, error: cardsError } = teamIds.length
    ? await supabase.from("team_player_cards").select("*").in("team_id", teamIds).order("created_at", { ascending: false })
    : { data: [], error: null };

  const { data: roster, error: rosterError } = teamIds.length
    ? await supabase.from("team_roster").select("team_id,player_id,players(*)").in("team_id", teamIds)
    : { data: [], error: null };

  const { data: invitations, error: invitationsError } = teamIds.length
    ? await supabase
        .from("invitations")
        .select("id,team_id,player_id,message,status,created_at,players(in_game_name,full_name)")
        .in("team_id", teamIds)
        .order("created_at", { ascending: false })
    : { data: [], error: null };

  const totalPlayers = (roster ?? []).length + (playerCards ?? []).length;
  const recruitingTeams = (teams ?? []).filter(team => team.recruitment_status === "open").length;

  return (
    <main className="min-h-screen overflow-hidden bg-[#070611] px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(126,34,206,0.19),transparent_42%),radial-gradient(ellipse_at_bottom_left,_rgba(192,38,211,0.10),transparent_38%)]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs font-black tracking-wider text-violet-300 hover:text-white">← HOME</Link>
          <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1.5 text-[10px] font-black tracking-widest text-violet-200">OWNER CONTROL</span>
        </div>

        <header className="relative mt-6 overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-[#211044] via-[#130d29] to-[#0c0a18] p-5 shadow-2xl shadow-purple-950/40 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-black tracking-[0.28em] text-fuchsia-300">FREE FIRE ESPORTS HUB</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">TEAM DASHBOARD</h1>
              <p className="mt-2 max-w-xl text-sm text-violet-200/70">Your team. Your players. Your esports journey.</p>
            </div>
            <Link href="/create-team" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-black shadow-lg shadow-fuchsia-950/40 transition hover:scale-[1.02]">
              + CREATE NEW TEAM
            </Link>
          </div>

          <div className="relative mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-[10px] font-bold tracking-widest text-violet-300">MY TEAMS</p>
              <p className="mt-1 text-3xl font-black">{teams?.length ?? 0}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-[10px] font-bold tracking-widest text-violet-300">TOTAL PLAYERS</p>
              <p className="mt-1 text-3xl font-black">{totalPlayers}</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-black/20 p-4 sm:col-span-1">
              <p className="text-[10px] font-bold tracking-widest text-violet-300">RECRUITING TEAMS</p>
              <p className="mt-1 text-3xl font-black">{recruitingTeams}</p>
            </div>
          </div>
        </header>

        {(error || cardsError || rosterError || invitationsError) && (
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error?.message || cardsError?.message || rosterError?.message || invitationsError?.message}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black tracking-[0.25em] text-fuchsia-400">MANAGE YOUR ESPORTS TEAMS</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">MY TEAMS</h2>
          </div>
          <span className="text-xs text-zinc-500">{teams?.length ?? 0} team(s)</span>
        </div>

        {!teams?.length && !error && (
          <div className="mt-5 rounded-3xl border border-dashed border-violet-500/30 bg-[#100d1b]/80 px-5 py-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-violet-400/30 bg-violet-500/10 text-3xl">🏆</div>
            <h3 className="mt-4 text-xl font-black">YOUR JOURNEY STARTS HERE</h3>
            <p className="mt-2 text-sm text-zinc-400">Create your first team and start building your roster.</p>
            <Link href="/create-team" className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-black">CREATE YOUR FIRST TEAM</Link>
          </div>
        )}

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {teams?.map(team => {
            const cards = (playerCards ?? []).filter(card => card.team_id === team.id);
            const joinedPlayers = (roster ?? [])
              .filter(entry => entry.team_id === team.id)
              .map(entry => Array.isArray(entry.players) ? entry.players[0] : entry.players)
              .filter(player => player && player.id);
            const memberCount = joinedPlayers.length + cards.length;
            const isRecruiting = team.recruitment_status === "open";

            return (
              <article key={team.id} className="space-y-4">
                <TeamCard team={team} memberCount={memberCount} />
                <DeleteTeamButton teamId={team.id} />

                <section className="rounded-2xl border border-fuchsia-500/20 bg-[#120d20] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black tracking-widest text-fuchsia-200">TEAM INVITATIONS</h4>
                    <span className="rounded-full bg-fuchsia-500/10 px-3 py-1 text-xs font-black text-fuchsia-300">
                      {(invitations ?? []).filter(invitation => invitation.team_id === team.id).length}
                    </span>
                  </div>

                  {(invitations ?? []).filter(invitation => invitation.team_id === team.id).length ? (
                    <div className="mt-3 space-y-3">
                      {(invitations ?? [])
                        .filter(invitation => invitation.team_id === team.id)
                        .map(invitation => {
                          const invitedPlayer = Array.isArray(invitation.players)
                            ? invitation.players[0]
                            : invitation.players;

                          return (
                            <div key={invitation.id} className="rounded-xl border border-white/10 bg-black/20 p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-bold text-white">
                                  {invitedPlayer?.in_game_name || invitedPlayer?.full_name || "Player"}
                                </p>
                                <span className={`rounded-full px-3 py-1 text-[10px] font-black ${
                                  invitation.status === "pending"
                                    ? "bg-amber-500/15 text-amber-300"
                                    : invitation.status === "accepted"
                                      ? "bg-green-500/15 text-green-300"
                                      : "bg-zinc-500/15 text-zinc-300"
                                }`}>
                                  {invitation.status.toUpperCase()}
                                </span>
                              </div>
                              {invitation.message && (
                                <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-zinc-400">
                                  {invitation.message}
                                </p>
                              )}
                              <p className="mt-2 text-[10px] text-zinc-500">
                                Sent: {new Date(invitation.created_at).toLocaleString()}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl border border-white/5 bg-black/20 p-4 text-xs text-zinc-500">
                      No invitations sent to players yet.
                    </p>
                  )}
                </section>
                <Link
                  href={`/team-dashboard/${team.id}/players/new`}
                  className="block rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-center text-xs font-black tracking-wider text-cyan-200 transition hover:bg-cyan-400/20"
                >
                  + ADD PLAYER TO TEAM
                </Link>

                <div className="space-y-5 p-4 sm:p-5">
                  <section>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-black tracking-widest text-violet-200">JOINED PLAYERS</h4>
                      <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-black text-violet-300">{joinedPlayers.length}</span>
                    </div>
                    {joinedPlayers.length ? (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {joinedPlayers.map(player => (
                          <div key={player.id}>
                            <PlayerCard player={player} />
                            <RemoveTeamMemberButton teamId={team.id} playerId={player.id} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl border border-white/5 bg-black/20 p-4 text-xs text-zinc-500">No players have joined this team yet.</p>
                    )}
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-black tracking-widest text-fuchsia-200">TEAM PLAYER CARDS</h4>
                      <Link href={`/team-dashboard/${team.id}/players/new`} className="text-[10px] font-black text-fuchsia-300 hover:text-white">+ CREATE CARD</Link>
                    </div>
                    {cards.length ? (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {cards.map(card => (
                          <PlayerCard key={card.id} player={card} profileHref={`/team-player-cards/${card.id}`} editHref={`/team-dashboard/${team.id}/players/${card.id}/edit`} />
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl border border-white/5 bg-black/20 p-4 text-xs text-zinc-500">No team player cards yet. Create a card for a team member.</p>
                    )}
                  </section>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
