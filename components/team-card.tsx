import Image from "next/image";
import Link from "next/link";

type Team = {
  id: string;
  team_name: string;
  team_tag?: string | null;
  logo_url?: string | null;
  country?: string | null;
  region?: string | null;
  division?: string | null;
  team_level?: string | null;
  recruitment_status?: string | null;
  description?: string | null;
};

export default function TeamCard({
  team,
  memberCount,
}: {
  team: Team;
  memberCount?: number;
}) {
  const recruiting = team.recruitment_status === "open";

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#050b16] shadow-[0_0_22px_rgba(34,211,238,0.10)] transition duration-300 hover:border-cyan-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.22)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.16),transparent_55%)]" />

      <div className="relative flex gap-3 p-4 sm:gap-5 sm:p-5">
        <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-cyan-300/50 bg-gradient-to-br from-cyan-950 to-[#10152b] shadow-[0_0_16px_rgba(34,211,238,0.16)] sm:h-28 sm:w-28">
          {team.logo_url ? (
            <Image
              src={team.logo_url}
              alt={`${team.team_name} logo`}
              fill
              sizes="112px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <span className="text-3xl font-black text-cyan-300 sm:text-4xl">
              {(team.team_tag || "FF").slice(0, 4)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-black tracking-[0.2em] text-cyan-300 sm:text-[10px]">
              ✦ ESPORTS TEAM
            </span>
            <span className={`rounded-full border px-2 py-1 text-[8px] font-black tracking-wider ${
              recruiting
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : "border-zinc-500/30 bg-zinc-500/10 text-zinc-400"
            }`}>
              {recruiting ? "● RECRUITING" : "● CLOSED"}
            </span>
          </div>

          <h2 className="mt-2 break-words text-lg font-black leading-tight text-white sm:text-2xl">
            {team.team_name}
          </h2>

          <p className="mt-1 inline-block rounded border border-cyan-400/30 bg-cyan-400/10 px-2 py-1 text-[10px] font-black tracking-widest text-cyan-200 sm:text-xs">
            [{team.team_tag || "TEAM"}]
          </p>

          <p className="mt-2 text-[10px] font-bold text-zinc-400 sm:text-xs">
            {team.country || "Country not set"}
            {team.region ? ` · ${team.region}` : ""}
          </p>
        </div>
      </div>

      <div className="relative mx-4 grid grid-cols-2 gap-2 border-y border-cyan-400/15 py-3 sm:mx-5 sm:grid-cols-3">
        <div className="rounded-lg bg-white/[0.04] p-2">
          <p className="text-[8px] font-bold tracking-widest text-cyan-300/70">TEAM LEVEL</p>
          <p className="mt-1 truncate text-xs font-black text-white">{team.team_level || "Not set"}</p>
        </div>
        <div className="rounded-lg bg-white/[0.04] p-2">
          <p className="text-[8px] font-bold tracking-widest text-cyan-300/70">DIVISION</p>
          <p className="mt-1 truncate text-xs font-black text-white">{team.division || "Not set"}</p>
        </div>
        {memberCount !== undefined && (
          <div className="rounded-lg bg-white/[0.04] p-2">
            <p className="text-[8px] font-bold tracking-widest text-cyan-300/70">PLAYERS</p>
            <p className="mt-1 text-xs font-black text-white">{memberCount}</p>
          </div>
        )}
      </div>

      <div className="relative p-4 pt-3 sm:px-5">
        <p className="line-clamp-2 min-h-9 text-xs leading-relaxed text-zinc-400">
          {team.description || "Ready to compete. Visit this team profile to learn more."}
        </p>

        <Link
          href={`/teams/${team.id}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-300/60 bg-gradient-to-r from-cyan-700 to-blue-700 px-4 py-3 text-xs font-black tracking-widest text-white shadow-[0_0_16px_rgba(34,211,238,0.18)] transition hover:brightness-125"
        >
          VIEW TEAM <span aria-hidden="true">➜</span>
        </Link>
      </div>
    </article>
  );
}
