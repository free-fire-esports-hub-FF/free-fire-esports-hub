"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Crosshair, Menu, X, LogOut, Home, UserPlus, Users, Shield,
  Trophy, Bell, User, Settings, Search, UserRoundPlus, ClipboardList
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SiteHeader() {
  const [user, setUser] = useState<any>(null);
  const [accountType, setAccountType] = useState<"player" | "team_owner">("player");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setUser(data.user);
      setAccountType(data.user?.user_metadata?.account_type === "team_owner" ? "team_owner" : "player");
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setAccountType(session?.user?.user_metadata?.account_type === "team_owner" ? "team_owner" : "player");
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const playerLinks = [
    { label: "Home", href: "/", icon: Home },
    { label: "Create My Player Card", href: "/create-player", icon: UserPlus },
    { label: "Find Players", href: "/players", icon: Users },
    { label: "Find Teams", href: "/teams", icon: Shield },
    { label: "Tournaments & Rankings", href: "/#tournaments", icon: Trophy },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "My Account", href: "/my-account", icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  const teamLinks = [
    { label: "Home", href: "/", icon: Home },
    { label: "Create My Team Card", href: "/create-team", icon: Shield },
    { label: "My Team Profile", href: "/my-team", icon: ClipboardList },
    { label: "Find Players", href: "/players", icon: Users },
    { label: "Find Teams", href: "/teams", icon: Search },
    { label: "Tournaments & Rankings", href: "/#tournaments", icon: Trophy },
    { label: "Recruit Players", href: "/players", icon: UserRoundPlus },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "Team Settings", href: "/team-settings", icon: Settings },
  ];

  const links = accountType === "team_owner" ? teamLinks : playerLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090713]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 shadow-glow">
            <Crosshair size={23} />
          </div>
          <div>
            <div className="text-sm font-black tracking-wide">
              FREE FIRE <span className="text-violet-300">ESPORTS HUB</span>
            </div>
            <div className="text-[9px] tracking-[.25em] text-zinc-500">POWERED BY DARK XCOP</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-zinc-300 lg:flex">
          <Link href="/players" className="hover:text-violet-300">Find Players</Link>
          <Link href="/teams" className="hover:text-violet-300">Find Teams</Link>
          <Link href="/#tournaments" className="hover:text-violet-300">Tournaments</Link>
          <Link href="/#leaderboard" className="hover:text-violet-300">Leaderboard</Link>
          <Link href="/#community" className="hover:text-violet-300">Community</Link>
        </nav>

        {!user ? (
          <div className="flex gap-2">
            <Link href="/login" className="rounded-xl border border-white/15 px-4 py-2 text-sm font-bold hover:border-violet-400">Login</Link>
            <Link href="/register" className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold shadow-glow hover:bg-violet-500">Register</Link>
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-bold text-violet-200"
            >
              {open ? <X size={19} /> : <Menu size={19} />}
              Menu
            </button>

            {open && (
              <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl border border-white/10 bg-[#100d1c] p-3 shadow-2xl">
                <p className="mb-2 px-3 py-2 text-[10px] font-black tracking-[.2em] text-violet-300">
                  {accountType === "team_owner" ? "TEAM ACCOUNT MENU" : "PLAYER ACCOUNT MENU"}
                </p>

                {links.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-200 hover:bg-violet-500/15 hover:text-violet-200"
                  >
                    <Icon size={17} className="shrink-0 text-violet-300" />
                    {label}
                  </Link>
                ))}

                <div className="my-2 border-t border-white/10" />
                <button
                  onClick={signOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-bold text-red-300 hover:bg-red-500/10"
                >
                  <LogOut size={17} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
