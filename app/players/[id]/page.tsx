import ViewCounter from "./view-counter";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function PlayerProfile({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: p, error } = await supabase
    .from("players")
    .select("id,in_game_name,photo_url,player_role,country,city,age,experience_years,previous_team,playing_time,tournament_experience,kd_ratio,headshot_rate,average_damage,average_kills,total_matches,win_rate,total_wins,mvp_count,availability_status,tryouts_available,highlights,views_count")
    .eq("id", id)
    .maybeSingle();

  if (error || !p) notFound();

  return (
    <main className="min-h-screen bg-[#080711] px-4 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        <ViewCounter playerId={id} />
        <Link href="/players" className="text-sm text-violet-300">← Find Players</Link>
        <section className="mt-5 overflow-hidden rounded-3xl border border-violet-500/50 bg-[#100d1b] shadow-xl shadow-violet-950/40">
          <div className="bg-gradient-to-r from-violet-950 via-purple-900 to-black p-5">
            <p className="text-xs font-black tracking-widest text-violet-300">FREE FIRE ESPORTS HUB</p>
            <h1 className="mt-2 text-3xl font-black">PLAYER PROFILE</h1>
          </div>
          <div className="grid gap-5 p-5 sm:grid-cols-[1fr_180px]">
            <div>
              <h2 className="break-words text-2xl font-black">{p.in_game_name}</h2>
              <p className="mt-2 text-violet-300">{p.player_role ?? "Player"} · {p.country ?? "Unknown"}</p>
              <p className="mt-2 text-sm text-zinc-400">Views: {p.views_count ?? 0}</p>
            </div>
            {p.photo_url && <img src={p.photo_url} alt="Player photo" className="h-44 w-44 rounded-2xl border-2 border-violet-400 object-cover" />}
          </div>
          <div className="space-y-4 p-5">
            <section className="rounded-xl border border-violet-500/30 p-4">
              <h3 className="font-black text-violet-200">PLAYER INFORMATION</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  ["City", p.city], ["Age", p.age],
                  ["Experience (years)", p.experience_years],
                  ["Previous Team", p.previous_team], ["Playing Time", p.playing_time],
                  ["Availability", p.availability_status?.replaceAll("_", " ")]
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg bg-black/40 p-3">
                    <p className="text-xs text-zinc-400">{label}</p>
                    <p className="break-words font-semibold">{value ?? "—"}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-xl border border-violet-500/30 p-4">
              <h3 className="font-black text-violet-200">PERFORMANCE STATS</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["K/D", p.kd_ratio], ["Headshot %", p.headshot_rate],
                  ["Avg Damage", p.average_damage], ["Avg Kills", p.average_kills],
                  ["Matches", p.total_matches], ["Win %", p.win_rate],
                  ["Wins", p.total_wins], ["MVP", p.mvp_count]
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg bg-black/40 p-3">
                    <p className="text-xs text-zinc-400">{label}</p>
                    <p className="text-xl font-black">{value ?? "—"}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-xl border border-violet-500/30 p-4">
              <h3 className="font-black text-violet-200">TOURNAMENT EXPERIENCE</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm">{p.tournament_experience || "Not provided"}</p>
              <p className="mt-3 text-sm text-violet-300">Tryouts: {p.tryouts_available ? "Available" : "Not available"}</p>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
