import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PlayerCard from "@/components/player-card";

export default async function TeamDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: team, error } = await supabase
    .from("teams")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !team) notFound();

  const { data: roster } = await supabase
    .from("team_roster")
    .select("id,roster_role,joined_at,players(*)")
    .eq("team_id", id)
    .order("joined_at", { ascending: true });

  const { data: customCards } = await supabase
    .from("team_player_cards")
    .select("*")
    .eq("team_id", id)
    .order("created_at", { ascending: false });

  const players = (roster || []).map((entry: any) => entry.players).filter(Boolean);

  return (
    <main className="min-h-screen bg-[#080711] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link href="/teams" className="text-sm font-bold text-violet-300">← FIND TEAMS</Link>
        <section className="mt-6 rounded-3xl border border-fuchsia-500/40 bg-gradient-to-br from-purple-950 via-[#100d1b] to-black p-6 shadow-xl shadow-purple-950/30 sm:p-9">
          <div className="flex flex-wrap items-center gap-5">
            <div className="grid h-20 w-20 place-items-center rounded-2xl border border-fuchsia-400/50 bg-violet-500/20 text-2xl font-black text-fuchsia-200">{team.team_tag}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black tracking-widest text-fuchsia-300">FREE FIRE ESPORTS TEAM</p>
              <h1 className="mt-1 break-words text-3xl font-black sm:text-4xl">{team.team_name}</h1>
              <p className="mt-2 text-sm text-violet-200">{team.region || team.country || "Region not set"} · {team.team_level || team.division || "Team"}</p>
            </div>
            <span className={team.recruitment_status === "open" ? "rounded-full bg-green-500/15 px-4 py-2 text-xs font-black text-green-300" : "rounded-full bg-zinc-500/15 px-4 py-2 text-xs font-black text-zinc-300"}>{team.recruitment_status === "open" ? "RECRUITING" : "RECRUITMENT CLOSED"}</span>
          </div>
          <div className="mt-7 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <div><p className="text-xs text-violet-300">TEAM CAPTAIN</p><p className="mt-1 font-bold">{team.captain_name || "Not provided"}</p></div>
            <div><p className="text-xs text-violet-300">COUNTRY</p><p className="mt-1 font-bold">{team.country || "Not provided"}</p></div>
            <div><p className="text-xs text-violet-300">DIVISION</p><p className="mt-1 font-bold">{team.division || "Not provided"}</p></div>
          </div>
          <div className="mt-5"><p className="text-xs font-black text-violet-300">ABOUT THE TEAM</p><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-zinc-200">{team.description || "No description provided."}</p></div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-2xl font-black">TEAM ROSTER</h2><p className="mt-1 text-sm text-zinc-400">{players.length + (customCards?.length || 0)} player card(s)</p></div>
          </div>
          {players.length > 0 && <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{players.map((player: any) => <PlayerCard key={player.id} player={player} />)}</div>}
          {customCards?.length ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {customCards.map((player: any) => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  profileHref={"/team-player-cards/" + player.id}
                />
              ))}
            </div>
          ) : null}
          {!players.length && !customCards?.length && <div className="mt-5 rounded-2xl border border-white/10 p-8 text-center text-zinc-400">No players have joined this team yet.</div>}
        </section>
      </div>
    </main>
  );
}
