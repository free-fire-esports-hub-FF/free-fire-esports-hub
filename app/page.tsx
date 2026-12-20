import SiteHeader from "@/components/site-header";
import PlayerCard from "@/components/player-card";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight, Crosshair, Shield, Trophy, Users, Zap, Search, Swords, Crown, Gamepad2 } from "lucide-react";
const players = [
  { name: "亗 DARK々RAZ", role: "RUSHER", country: "Bangladesh", exp: "3 Years", tag: "AVAILABLE", color: "from-violet-500 to-fuchsia-500" },
  { name: "NOVA • X", role: "SNIPER", country: "India", exp: "2 Years", tag: "LOOKING FOR TEAM", color: "from-cyan-500 to-blue-600" },
  { name: "亗 SHADOW", role: "IGL", country: "Bangladesh", exp: "4 Years", tag: "AVAILABLE", color: "from-rose-500 to-purple-600" }
];
const teams = [
  { name: "DARK ESPORTS", tag: "DRK", region: "South Asia", need: "Rusher · Support", level: "COMPETITIVE" },
  { name: "NOVA LEGENDS", tag: "NVL", region: "International", need: "Sniper · IGL", level: "SEMI-PRO" },
  { name: "PHANTOM X", tag: "PHX", region: "Bangladesh", need: "Flex · Assaulter", level: "COMPETITIVE" }
];
function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return <div className="mb-8"><p className="mb-2 text-xs font-black tracking-[.28em] text-violet-300">{eyebrow}</p><h2 className="text-3xl font-black sm:text-4xl">{title}</h2><p className="mt-2 text-sm text-zinc-400">{sub}</p></div>;
}
export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: players } = await supabase.from("players").select("*").order("created_at", { ascending: false }).limit(4);
  const { data: teams } = await supabase.from("teams").select("id,team_name,team_tag,country,region,team_level,division,recruitment_status,description").order("created_at", { ascending: false }).limit(4);
 return <main className="min-h-screen overflow-hidden">
  <SiteHeader />
  <section className="grid-bg relative">
   <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-700/20 blur-[130px]"/><div className="absolute -right-32 top-24 h-96 w-96 rounded-full bg-fuchsia-700/10 blur-[130px]"/>
   <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_.9fr] lg:py-28">
    <div><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-bold tracking-wider text-violet-200"><span className="h-2 w-2 animate-pulse rounded-full bg-green-400"/> THE NEXT GENERATION OF FREE FIRE ESPORTS</div>
     <h1 className="max-w-3xl text-5xl font-black leading-[1.06] sm:text-7xl">BUILD YOUR <span className="gradient-text">LEGACY.</span><br/>FIND YOUR <span className="gradient-text">SQUAD.</span></h1>
     <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400">Connect with skilled players, discover competitive teams and take your Free Fire journey to the next level. Bangladesh to the world.</p>
     {user?.user_metadata?.account_type === "team_owner" && <div className="mt-8"><Link href="/team-dashboard" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-4 font-black text-white shadow-glow hover:opacity-90"><Shield size={18}/> TEAM DASHBOARD <ArrowRight size={18}/></Link></div>}
        {!user && <div className="mt-8 flex flex-wrap gap-3"><Link href="/register?type=player" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-black shadow-glow hover:bg-violet-500">I'M A PLAYER <ArrowRight size={18}/></Link><Link href="/register?type=team" className="inline-flex items-center gap-2 rounded-xl border border-violet-300/40 bg-white/5 px-6 py-4 font-black hover:bg-violet-500/10">I'M A TEAM <Shield size={18}/></Link></div>}
     <div className="mt-10 flex flex-wrap gap-8 text-sm"><div><b className="block text-2xl">01</b><span className="text-zinc-500">Find your squad</span></div><div><b className="block text-2xl">02</b><span className="text-zinc-500">Build your roster</span></div><div><b className="block text-2xl">03</b><span className="text-zinc-500">Compete & win</span></div></div>
    </div>
    <div className="relative mx-auto w-full max-w-lg"><div className="absolute inset-8 rounded-full bg-violet-600/20 blur-3xl"/><div className="glass relative rounded-3xl p-5 shadow-glow">
     <div className="mb-5 flex items-center justify-between"><span className="text-xs font-black tracking-[.2em] text-violet-200">HUB ACTIVITY</span><span className="rounded-full bg-green-400/10 px-3 py-1 text-[10px] font-bold text-green-300">● LIVE PLATFORM</span></div>
     <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Link href="/players" className="rounded-2xl bg-white/5 p-5 transition hover:bg-violet-500/15"><Users className="mb-3 text-violet-300"/><b className="text-2xl">PLAYERS</b><p className="mt-1 text-xs text-zinc-500">Discover your next teammate</p></Link><Link href="/teams" className="rounded-2xl bg-white/5 p-5 transition hover:bg-violet-500/15"><Shield className="mb-3 text-fuchsia-300"/><b className="text-2xl">TEAMS</b><p className="mt-1 text-xs text-zinc-500">Build a winning roster</p></Link><Link href="/#tournaments" className="rounded-2xl bg-white/5 p-5 transition hover:bg-violet-500/15"><Trophy className="mb-3 text-amber-300"/><b className="text-xl">TOURNAMENTS</b><p className="mt-1 text-xs text-zinc-500">Rankings & competition</p></Link><div className="col-span-2 rounded-2xl border border-violet-400/20 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/10 p-5"><div className="flex items-center justify-between"><div><p className="text-xs text-violet-200">YOUR NEXT MOVE</p><b className="mt-1 block text-xl">READY TO GO PRO?</b></div><Crown size={38} className="text-violet-300"/></div><p className="mt-2 text-sm text-zinc-400">Create your profile and get noticed by teams.</p></div></div>
    </div></div>
   </div>
  </section>
  <section className="mx-auto max-w-7xl px-5 py-16" id="players">
  <SectionTitle eyebrow="SCOUT YOUR NEXT MVP" title="FEATURED PLAYERS" sub="Meet players looking for their next opportunity."/>
  <div className="grid gap-5 md:grid-cols-2">
    {players?.map((p: any) => <PlayerCard key={p.id} player={p} />)}
  </div>
  {!players?.length && <p className="mt-6 text-center text-sm text-zinc-500">No player cards available yet.</p>}
  <div className="mt-7 text-center"><Link href="/players" className="font-bold text-violet-300 hover:text-violet-200">See More Players →</Link></div>
</section><section className="bg-white/[.02] py-16" id="teams">
  <div className="mx-auto max-w-7xl px-5">
    <SectionTitle eyebrow="FIND YOUR PEOPLE" title="FEATURED TEAMS" sub="Teams recruiting players across regions and roles."/>
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {teams?.map((t: any) => (
        <article key={t.id} className="glass rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-xl font-black text-violet-200">{t.team_tag ?? "TEAM"}</div>
            <div>
              <h3 className="font-black">{t.team_name}</h3>
              <p className="text-xs text-zinc-500">{t.region ?? t.country ?? "Region not set"}</p>
            </div>
          </div>
          <p className="mt-4 line-clamp-2 min-h-10 text-sm text-zinc-400">{t.description ?? "Team profile"}</p>
          <div className="mt-5 flex items-center justify-between text-xs">
            <span className="text-zinc-400">{t.team_level ?? t.division ?? "Team"}</span>
            <span className={t.recruitment_status === "open" ? "rounded bg-green-500/10 px-2 py-1 text-green-300" : "rounded bg-white/5 px-2 py-1 text-zinc-400"}>{t.recruitment_status === "open" ? "RECRUITING" : "CLOSED"}</span>
          </div>
          <Link href="/teams" className="mt-5 block rounded-lg bg-white/5 py-2 text-center text-sm font-bold hover:bg-violet-600">View Team</Link>
        </article>
      ))}
    </div>
    {!teams?.length && <p className="mt-6 text-center text-sm text-zinc-500">No team cards available yet.</p>}
    <div className="mt-7 text-center"><Link href="/teams" className="font-bold text-violet-300 hover:text-violet-200">See More Teams →</Link></div>
  </div>
</section><section className="mx-auto max-w-7xl px-5 py-16" id="tournaments"><SectionTitle eyebrow="PROVE YOUR SKILL" title="TOURNAMENTS & RANKINGS" sub="A home for competitive play, results and recognition."/><div className="grid gap-4 md:grid-cols-3"><div className="glass rounded-2xl p-6"><Trophy className="mb-4 text-violet-300" size={30}/><h3 className="text-xl font-black">Upcoming Tournaments</h3><p className="mt-2 text-sm text-zinc-400">Discover events and register your squad.</p></div><div className="glass rounded-2xl p-6" id="leaderboard"><Crown className="mb-4 text-violet-300" size={30}/><h3 className="text-xl font-black">Leaderboard</h3><p className="mt-2 text-sm text-zinc-400">Track top players and teams with verified results.</p></div><div className="glass rounded-2xl p-6" id="community"><Swords className="mb-4 text-violet-300" size={30}/><h3 className="text-xl font-black">Community</h3><p className="mt-2 text-sm text-zinc-400">Connect, share highlights and grow together.</p></div></div></section>
  <section className="mx-auto max-w-7xl px-5 pb-20"><div className="rounded-3xl border border-violet-400/20 bg-gradient-to-r from-violet-700/25 to-fuchsia-700/10 p-8 text-center sm:p-12"><Zap className="mx-auto mb-4 text-violet-200" size={34}/><h2 className="text-3xl font-black sm:text-4xl">YOUR SQUAD IS WAITING.</h2><p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300">Create your free account and get into the game.</p><Link href="/register" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3 font-black hover:bg-violet-500">JOIN THE HUB <ArrowRight size={18}/></Link></div></section>
  <footer className="border-t border-white/10 bg-[#06050c]"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 sm:flex-row"><div><b>FREE FIRE ESPORTS HUB</b><p className="mt-1 text-xs text-zinc-500">Powered by Dark Xcop</p></div><div className="flex flex-wrap gap-5 text-xs text-zinc-400"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><p className="text-xs text-zinc-600">© {new Date().getFullYear()} Dark Xcop. Community platform.</p></div></footer>
 </main>;
}