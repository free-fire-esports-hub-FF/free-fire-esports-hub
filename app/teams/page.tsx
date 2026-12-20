import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TeamCard from "@/components/team-card";

export default async function Teams() {
  const supabase = await createClient();
  const { data: teams, error } = await supabase
    .from("teams")
    .select("id,team_name,team_tag,logo_url,country,region,team_level,division,recruitment_status,description")
    .order("created_at", { ascending: false })
    .limit(60);

  return (
    <main className="min-h-screen bg-[#080711] px-5 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-violet-300">← Home</Link>
        <h1 className="mt-8 text-4xl font-black">FIND TEAMS</h1>
        <p className="mt-2 text-zinc-400">Explore teams recruiting across regions and roles.</p>

        {error && (
          <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-200">
            Could not load teams. Check your Supabase setup and run the database schema.
          </p>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teams?.map(team => <TeamCard key={team.id} team={team} />)}
        </div>

        {!error && (!teams || teams.length === 0) && (
          <div className="mt-8 rounded-2xl border border-white/10 p-8 text-center text-zinc-400">
            No teams yet. Register as a team owner to create the first team.
          </div>
        )}
      </div>
    </main>
  );
}
