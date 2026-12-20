import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PlayerProfileForm } from "@/components/profile-forms";

export default async function EditTeamPlayerCardPage({
  params,
}: {
  params: Promise<{ teamId: string; cardId: string }>;
}) {
  const { teamId, cardId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login?type=team");

  const { data: team } = await supabase
    .from("teams")
    .select("id, team_name")
    .eq("id", teamId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!team) notFound();

  const { data: card } = await supabase
    .from("team_player_cards")
    .select("id")
    .eq("id", cardId)
    .eq("team_id", teamId)
    .maybeSingle();

  if (!card) notFound();

  return (
    <main className="min-h-screen bg-[#070510] px-4 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <a href={`/team-dashboard`} className="text-sm font-bold text-fuchsia-300">← TEAM DASHBOARD</a>
        <h1 className="my-6 text-3xl font-black">EDIT PLAYER CARD</h1>
        <p className="mb-6 text-violet-300">Team: {team.team_name}</p>
        <PlayerProfileForm teamId={team.id} cardId={card.id} />
      </div>
    </main>
  );
}
