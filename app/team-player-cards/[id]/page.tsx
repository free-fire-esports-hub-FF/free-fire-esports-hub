import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PlayerCard from "@/components/player-card";

export default async function TeamPlayerCardDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();

  const { data: player } = await supabase
    .from("team_player_cards")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!player) notFound();

  const { data: team } = await supabase
    .from("teams")
    .select("id,team_name")
    .eq("id", player.team_id)
    .maybeSingle();

  return (
    <main className="min-h-screen bg-[#080711] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href={`/teams/${player.team_id}`} className="text-sm font-bold text-violet-300">
          ← BACK TO {team?.team_name || "TEAM"}
        </Link>
        <h1 className="my-6 text-2xl font-black text-fuchsia-300">TEAM PLAYER PROFILE</h1>
        <PlayerCard player={player} profileHref="" />
      </div>
    </main>
  );
}
