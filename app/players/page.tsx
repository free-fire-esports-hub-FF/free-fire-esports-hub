import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PlayerCard from "@/components/player-card";

export default async function Players() {
  const supabase = await createClient();

  const { data: players, error } = await supabase
    .from("players")
    .select("*")
    .is("current_team_id", null)
    .order("created_at", { ascending: false })
    .limit(60);

  return (
    <main className="min-h-screen bg-[#080711] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="font-bold text-violet-300">← HOME</Link>

        <div className="mt-8">
          <p className="text-xs font-black tracking-[.25em] text-fuchsia-400">SCOUT YOUR NEXT MVP</p>
          <h1 className="mt-2 text-4xl font-black">FIND PLAYERS</h1>
          <p className="mt-2 text-zinc-400">Discover players from Bangladesh and around the world.</p>
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            Could not load players: {error.message}
          </p>
        )}

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {players?.map((player: any) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </div>

        {!error && (!players || players.length === 0) && (
          <div className="mt-8 rounded-2xl border border-violet-500/20 bg-[#100d1b] p-8 text-center text-zinc-400">
            No player cards yet. Be the first to create one after registering.
          </div>
        )}
      </div>
    </main>
  );
}
