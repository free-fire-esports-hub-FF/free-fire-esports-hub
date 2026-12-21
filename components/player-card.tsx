import Link from "next/link";

export default function PlayerCard({ player, isOwner = false, profileHref, editHref }: { player: any; isOwner?: boolean; profileHref?: string; editHref?: string }) {
  return (
    <section className="overflow-hidden rounded-3xl border-2 border-fuchsia-500 bg-[#090518] shadow-[0_0_25px_rgba(168,85,247,0.25)]">
      <header className="border-b border-fuchsia-500/50 bg-gradient-to-r from-black via-purple-950 to-violet-900 px-4 py-3">
        <p className="text-2xl font-black italic text-white">FREE FIRE</p>
      </header>
      <div className="grid grid-cols-2 items-stretch gap-2 p-2">
        <div className="min-w-0 overflow-hidden rounded-xl border border-violet-500/60 bg-[#100b23]">
          <h3 className="bg-gradient-to-r from-purple-900 to-violet-800 px-2 py-2 text-xs font-black text-white">♛ PLAYER INFORMATION</h3>
          <div className="divide-y divide-purple-500/30 px-2">
            {[
              ["♟", "In-Game Name", player.in_game_name],
              ["▣", "Free Fire UID", player.free_fire_uid],
              ["✦", "Role", player.player_role],
              ["◎", "Country", player.country],
              ["⌖", "City", player.city],
              ["▦", "Age", player.age],
            ].map(([symbol, label, value]) => (
              <div key={String(label)} className="flex items-center gap-2 py-2">
                <span className="text-lg font-black text-fuchsia-400">{symbol}</span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-violet-300">{label}</p>
                  <p className="break-words text-xs font-black text-white">{value ?? "—"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex min-w-0 flex-col rounded-xl border-4 border-fuchsia-400 bg-gradient-to-b from-purple-900 to-black p-1 ring-2 ring-violet-700">
          <span className="absolute right-1 top-0 z-10 text-2xl">👑</span>
          <div className="relative min-h-40 flex-1 overflow-hidden rounded-lg bg-[#100b23]">
            {player.photo_url ? <img src={player.photo_url} alt="Player photo" className="absolute inset-0 h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-violet-300">NO PHOTO</div>}
          </div>
          <div className="bg-gradient-to-r from-purple-950 via-black to-purple-950 px-1 py-2 text-center">
            <p className="break-words text-xl font-black italic text-white">{player.in_game_name || "PLAYER"}</p>
            <p className="text-[10px] font-black tracking-wider text-fuchsia-300">FREE FIRE PLAYER</p>
          </div>
        </div>
      </div>
      <div className="space-y-3 px-2 pb-4">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-purple-500/40 bg-purple-950/30 p-3">
          <div><h3 className="font-black text-fuchsia-300">★ ABOUT ME</h3><p className="mt-1 break-words text-sm text-white">{player.full_name || "Player"}</p></div>
          <div><p className="text-xs text-violet-300">🏆 Experience</p><p className="font-bold text-white">{player.experience_years ?? "—"} years</p></div>
          <div><p className="text-xs text-violet-300">◷ Playing Time</p><p className="font-bold text-white">{player.playing_time || "—"}</p></div>
          <div><p className="text-xs text-violet-300">STATUS</p><p className="font-bold text-white">{(player.availability_status || "PLAYER").replaceAll("_", " ").toUpperCase()}</p></div>
        </div>
        <div className="rounded-xl border border-purple-500/40 bg-purple-950/30 p-3">
          <h3 className="font-black text-violet-200">TOURNAMENT EXPERIENCE</h3>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-white">{player.tournament_experience || "Not provided"}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {profileHref !== "" && <Link href={profileHref || ("/players/" + player.id)} className="rounded-xl border border-violet-400 px-4 py-3 text-center text-xs font-black text-white">VIEW FULL PROFILE</Link>}
          {(isOwner || editHref) && <a href={editHref || "/create-player?edit=1"} className="rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-xs font-black text-white">EDIT PLAYER CARD</a>}
        </div>
      </div>
    </section>
  );
}
