import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TeamSettingsForm from "@/components/team-settings-form";
import TeamNotificationSettings from "@/components/team-notification-settings";

export default async function TeamSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login?type=team");
  if (user.user_metadata?.account_type !== "team_owner") redirect("/");

  const { data: teams, error } = await supabase
    .from("teams")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const teamIds = (teams ?? []).map((team) => team.id);

  const { data: preferences } = teamIds.length
    ? await supabase
        .from("team_notification_preferences")
        .select("*")
        .in("team_id", teamIds)
    : { data: [] };

  const preferencesByTeam = new Map(
    (preferences ?? []).map((item) => [item.team_id, item])
  );

  return (
    <main className="min-h-screen bg-[#070611] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/team-dashboard" className="text-xs font-black tracking-wider text-violet-300 hover:text-white">
          ← BACK TO TEAM DASHBOARD
        </Link>

        <header className="mt-6 rounded-3xl border border-violet-400/30 bg-gradient-to-br from-[#211044] via-[#130d29] to-[#0c0a18] p-6 sm:p-8">
          <p className="text-xs font-black tracking-[0.25em] text-fuchsia-300">OWNER CONTROL CENTER</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">TEAM SETTINGS</h1>
          <p className="mt-2 text-sm text-violet-200/70">
            Manage your team profile, members, recruitment and account preferences.
          </p>
        </header>

        {error && (
          <p className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error.message}
          </p>
        )}

        {!teams?.length && !error ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#100d1b] p-8 text-center">
            <p className="text-zinc-300">You have not created a team yet.</p>
            <Link href="/create-team" className="mt-4 inline-block rounded-xl bg-violet-600 px-5 py-3 text-sm font-black">
              CREATE YOUR TEAM
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {teams?.map((team) => (
              <div key={team.id} className="space-y-6">
                <TeamSettingsForm team={team} />
                <TeamNotificationSettings
                  teamId={team.id}
                  preferences={preferencesByTeam.get(team.id) ?? null}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
