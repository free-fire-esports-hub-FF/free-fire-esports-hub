import ViewCounter from "./view-counter";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InviteToTeamButton from "@/components/invite-to-team-button";

export default async function PlayerProfile({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: ownerTeams } =
    user?.user_metadata?.account_type === "team_owner"
      ? await supabase
          .from("teams")
          .select("id,team_name")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false })
      : { data: [] };

  const { data: p, error } = await supabase
    .from("players")
    .select("id,user_id,full_name,free_fire_uid,contact_number,facebook_url,youtube_url,in_game_name,photo_url,player_role,country,city,age,experience_years,previous_team,playing_time,tournament_experience,kd_ratio,headshot_rate,average_damage,average_kills,total_matches,win_rate,total_wins,mvp_count,availability_status,tryouts_available,highlights,views_count,daily_playing_schedule,main_character,favorite_weapon,preferred_map,gaming_style,device_model,device_ram,fps,hud_code,sensitivity_settings,control_setup,verification_proof_url")
    .eq("id", id)
    .maybeSingle();

  if (error || !p) notFound();

  const { data: verification } = await supabase
    .from("profiles")
    .select("is_verified")
    .eq("id", p.user_id)
    .maybeSingle();

  const info = [
    ["City", p.city], ["Age", p.age],
    ["Experience (years)", p.experience_years],
    ["Previous Team", p.previous_team],
    ["Playing Time", p.playing_time],
    ["Matches", p.total_matches]
  ];

  const stats = [
    ["K/D Ratio", p.kd_ratio], ["Headshot %", p.headshot_rate],
    ["Avg Damage", p.average_damage], ["Avg Kills", p.average_kills],
    ["Matches", p.total_matches], ["Win %", p.win_rate],
    ["Total Wins", p.total_wins], ["MVP", p.mvp_count]
  ];

  return (
    <main className="min-h-screen bg-[#080711] px-3 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <ViewCounter playerId={id} />
        <Link href="/players" className="inline-block rounded-full border border-violet-500/40 px-4 py-2 text-sm font-semibold text-violet-200">
          ← Find Players
        </Link>

        <article className="mt-5 overflow-hidden rounded-3xl border border-purple-500/40 bg-[#100d1b] shadow-2xl shadow-purple-950/50">
          <header className="relative overflow-hidden border-b border-purple-500/40 bg-gradient-to-br from-[#100b20] via-[#3b0764] to-[#100b20] p-5 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rotate-45 rounded-3xl border-[18px] border-purple-400/10" />
            <p className="relative text-xs font-black tracking-[0.2em] text-fuchsia-300">FREE FIRE ESPORTS HUB</p>
            <div className="relative mt-5 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              {p.photo_url ? (
                <img src={p.photo_url} alt="Player photo" className="h-32 w-32 rounded-2xl border-2 border-fuchsia-400 object-cover shadow-lg shadow-purple-500/40 sm:h-44 sm:w-44" />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-fuchsia-400 bg-purple-950 text-5xl font-black text-fuchsia-300 sm:h-44 sm:w-44">
                  {p.in_game_name?.slice(0, 1) || "P"}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-widest text-violet-300">PLAYER PROFILE</p>
                <h1 className="mt-1 break-words text-3xl font-black sm:text-5xl">{p.in_game_name}</h1>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  verification?.is_verified
                    ? "bg-green-900 text-green-300"
                    : "bg-zinc-800 text-zinc-300"
                }`}>
                  {verification?.is_verified
                    ? "✓ Verified"
                    : "Not Verified"}
                </span>
                <p className="mt-2 font-semibold text-violet-200">{p.player_role ?? "Player"} · {p.country ?? "Unknown"}</p>
                <span className="mt-3 inline-block rounded-full border border-fuchsia-400/40 bg-black/30 px-3 py-1 text-xs font-bold uppercase text-fuchsia-200">
                  {p.availability_status?.replaceAll("_", " ") ?? "Unknown"}
                </span>
                <p className="mt-2 text-xs text-zinc-300">Views: {p.views_count ?? 0}</p>
              </div>
            </div>
          </header>

          <div className="space-y-5 p-4 sm:p-6">
            <section>
              <section className="rounded-2xl border border-violet-500/30 bg-black/20 p-4">
              <h2 className="text-lg font-black tracking-wide text-fuchsia-300">IDENTITY &amp; CONTACT</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  ["Full Name", p.full_name],
                  ["Free Fire UID", p.free_fire_uid],
                  ["Contact Number", p.contact_number],
                  ["Facebook", p.facebook_url],
                  ["YouTube", p.youtube_url],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-xl bg-[#1c142d] p-3">
                    <p className="text-xs text-violet-300">{label}</p>
                    <p className="mt-1 break-words font-semibold">{value || "—"}</p>
                  </div>
                ))}
              </div>
            </section>
            <h2 className="text-lg font-black tracking-wide text-fuchsia-300">PERFORMANCE STATS</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stats.map(([label, value]) => (
                  <div key={String(label)} className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-[#291443] to-[#130e20] p-4">
                    <p className="text-xs font-semibold text-violet-200">{label}</p>
                    <p className="mt-1 text-2xl font-black tabular-nums">{value ?? "—"}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-violet-500/30 bg-black/20 p-4">
              <h2 className="text-lg font-black tracking-wide text-fuchsia-300">PLAYER INFORMATION</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {info.map(([label, value]) => (
                  <div key={String(label)} className="rounded-xl bg-[#1c142d] p-3">
                    <p className="text-xs text-violet-300">{label}</p>
                    <p className="mt-1 break-words font-semibold">{value ?? "—"}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-violet-500/30 bg-black/20 p-4">
              <h2 className="text-lg font-black tracking-wide text-fuchsia-300">GAMING & DEVICE DETAILS</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  ["Daily Schedule", p.daily_playing_schedule],
                  ["Main Character", p.main_character],
                  ["Favorite Weapon", p.favorite_weapon],
                  ["Preferred Map", p.preferred_map],
                  ["Gaming Style", p.gaming_style],
                  ["Device Model", p.device_model],
                  ["Device RAM", p.device_ram],
                  ["FPS", p.fps],
                  ["HUD Code", p.hud_code],
                  ["Sensitivity", p.sensitivity_settings],
                  ["Control Setup", p.control_setup],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-xl bg-[#1c142d] p-3">
                    <p className="text-xs text-violet-300">{label}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words font-semibold">{value || "—"}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-violet-500/30 bg-black/20 p-4">
              <h2 className="text-lg font-black tracking-wide text-fuchsia-300">HIGHLIGHTS</h2>
              {p.highlights?.length ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-200">
                  {p.highlights.map((item: string, i: number) => (
                    <li key={i} className="break-words">{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-zinc-400">No highlights added.</p>
              )}
            </section>

            <section className="rounded-2xl border border-violet-500/30 bg-[#1c142d] p-4">
              <h2 className="text-lg font-black tracking-wide text-fuchsia-300">TOURNAMENT EXPERIENCE</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-200">{p.tournament_experience || "Not provided"}</p>
              <p className="mt-3 text-sm font-semibold text-violet-300">Tryouts: {p.tryouts_available ? "Available" : "Not available"}</p>
            </section>
          </div>
        </article>

        {user?.user_metadata?.account_type === "team_owner" && (
          <div className="mt-4">
            <InviteToTeamButton playerId={id} teams={ownerTeams ?? []} />
          </div>
        )}
      </div>
    </main>
  );
}
