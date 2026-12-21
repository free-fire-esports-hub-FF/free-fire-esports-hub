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

const countryFlags: Record<string, string> = {
  bangladesh: "🇧🇩",
  india: "🇮🇳",
  nepal: "🇳🇵",
  pakistan: "🇵🇰",
  brazil: "🇧🇷",
  indonesia: "🇮🇩",
  thailand: "🇹🇭",
  malaysia: "🇲🇾",
  singapore: "🇸🇬",
  philippines: "🇵🇭",
  vietnam: "🇻🇳",
  "sri lanka": "🇱🇰",
  "united states": "🇺🇸",
  usa: "🇺🇸",
  "united kingdom": "🇬🇧",
  uk: "🇬🇧",
  japan: "🇯🇵",
  "south korea": "🇰🇷",
  turkey: "🇹🇷",
  "saudi arabia": "🇸🇦",
  "united arab emirates": "🇦🇪",
  uae: "🇦🇪",
  egypt: "🇪🇬",
};

function getCountryFlag(country?: string | null) {
  if (!country?.trim()) return null;
  return countryFlags[country.trim().toLowerCase()] || "🌍";
}

export default function TeamCard({
  team,
  memberCount,
}: {
  team: Team;
  memberCount?: number;
}) {
  const recruiting = team.recruitment_status === "open";
  const flag = getCountryFlag(team.country);

  return (
    <article className="group relative isolate overflow-hidden rounded-[18px] border-2 border-cyan-400 bg-[#030711] text-white shadow-[0_0_12px_rgba(0,195,255,0.28),inset_0_0_25px_rgba(0,110,255,0.08)] transition duration-300 hover:shadow-[0_0_25px_rgba(0,195,255,0.48)]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_20%,rgba(0,105,255,0.18),transparent_48%),radial-gradient(ellipse_at_90%_80%,rgba(0,220,255,0.13),transparent_45%)]" />
      <div className="pointer-events-none absolute left-0 top-0 h-12 w-12 border-l-[5px] border-t-[5px] border-cyan-300/80 [clip-path:polygon(0_0,100%_0,0_100%)]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-12 w-12 border-b-[5px] border-r-[5px] border-blue-500/80 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />

      <div className="relative grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-2 p-3 sm:gap-4 sm:p-5">
        <div className="min-w-0 text-center">
          <div className="relative mx-auto aspect-square w-full max-w-[190px] overflow-hidden rounded-xl bg-gradient-to-br from-blue-950/70 via-[#080b19] to-cyan-950/50">
            {team.logo_url ? (
              <Image
                src={team.logo_url}
                alt={`${team.team_name} logo`}
                fill
                sizes="(max-width: 640px) 42vw, 190px"
                className="object-contain p-1"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center text-4xl font-black italic text-cyan-300 sm:text-6xl">
                {(team.team_tag || "FF").slice(0, 4)}
              </div>
            )}
          </div>
          <p className="mt-2 break-words text-base font-black italic leading-none text-white [text-shadow:0_2px_8px_rgba(0,180,255,0.5)] sm:text-2xl">
            {team.team_name}
          </p>
          <p className="mt-1 text-[9px] font-black italic tracking-[0.28em] text-cyan-300 sm:text-xs">
            ESPORTS
          </p>
        </div>

        <div className="min-w-0 space-y-2 sm:space-y-3">
          <h2 className="flex items-center gap-1.5 text-sm font-black uppercase leading-tight sm:gap-2 sm:text-2xl">
            <span className="text-lg text-cyan-300 sm:text-3xl">♛</span>
            <span className="break-words">{team.team_name}</span>
          </h2>

          <div className="inline-block rounded-lg border border-blue-500 bg-[#10133b]/90 px-3 py-1 text-xs font-black tracking-wider text-cyan-300 shadow-[0_0_10px_rgba(60,70,255,0.35)] sm:text-base">
            #{team.team_tag || "TEAM"}
          </div>

          <div className="space-y-2 text-[11px] font-semibold sm:space-y-3 sm:text-base">
            <p className="flex items-center gap-2">
              <span className="text-base sm:text-xl">{flag || "🌍"}</span>
              <span className="break-words">{team.country || "Country not set"}</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-base sm:text-xl">🏆</span>
              <span>Rank: <strong>—</strong></span>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-base sm:text-xl">♟</span>
              <span>Members: <strong>{memberCount ?? "—"}</strong></span>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-base sm:text-xl">⭐</span>
              <span>Level: <strong>{team.team_level || "Not set"}</strong></span>
            </p>
          </div>

          <p className={`text-[9px] font-black uppercase tracking-wider sm:text-[10px] ${
            recruiting ? "text-emerald-300" : "text-zinc-400"
          }`}>
            {recruiting ? "● Recruiting" : "● Not recruiting"}
          </p>
        </div>
      </div>

      <div className="relative flex min-h-14 items-center justify-between gap-3 px-3 pb-3 sm:px-5 sm:pb-5">
        <p className="min-w-0 flex-1 break-words font-semibold italic leading-tight text-cyan-300 [text-shadow:0_0_10px_rgba(0,220,255,0.45)]">
          <span className="line-clamp-2 text-sm sm:text-xl">
            {team.description || "Dream Big, Play Hard"}
          </span>
        </p>

        <Link
          href={`/teams/${team.id}`}
          className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-cyan-300 bg-[#06172a] px-3 py-2.5 text-[10px] font-black text-white shadow-[0_0_12px_rgba(0,220,255,0.45),inset_0_0_10px_rgba(0,180,255,0.16)] transition hover:bg-cyan-950 sm:px-5 sm:py-3 sm:text-sm"
        >
          View Team <span className="text-base text-cyan-300">➜</span>
        </Link>
      </div>
    </article>
  );
}
