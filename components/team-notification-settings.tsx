"use client";

import { useState, useTransition } from "react";
import { updateTeamNotificationPreferences } from "@/app/team-dashboard/actions";

type Preferences = {
  join_requests: boolean;
  player_invitations: boolean;
  application_updates: boolean;
  team_updates: boolean;
};

export default function TeamNotificationSettings({
  teamId,
  preferences,
}: {
  teamId: string;
  preferences: Preferences | null;
}) {
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const options = [
    { name: "join_requests", label: "Join Requests", description: "When a player requests to join your team." },
    { name: "player_invitations", label: "Player Invitations", description: "When a player responds to your invitation." },
    { name: "application_updates", label: "Application Updates", description: "Updates about player applications." },
    { name: "team_updates", label: "Team Updates", description: "Important updates about your team." },
  ] as const;

  function save(formData: FormData) {
    setMessage("");

    startTransition(async () => {
      const result = await updateTeamNotificationPreferences(teamId, formData);
      setMessage(result.error ?? "Notification preferences saved.");
    });
  }

  return (
    <form action={save} className="space-y-4 rounded-3xl border border-violet-400/25 bg-[#100d1b] p-5 sm:p-7">
      <div>
        <p className="text-[10px] font-black tracking-[0.25em] text-fuchsia-300">OWNER CONTROL CENTER</p>
        <h3 className="mt-2 text-xl font-black text-violet-200">07 / NOTIFICATION PREFERENCES</h3>
        <p className="mt-1 text-xs text-zinc-400">Choose which team notifications you want to receive.</p>
      </div>

      {options.map((option) => (
        <label key={option.name} className="flex cursor-pointer items-start gap-3 rounded-xl border border-violet-400/15 bg-[#090713] p-4">
          <input
            type="checkbox"
            name={option.name}
            defaultChecked={preferences?.[option.name] ?? true}
            className="mt-1 h-4 w-4 accent-violet-500"
          />
          <span>
            <span className="block text-sm font-bold text-white">{option.label}</span>
            <span className="mt-1 block text-xs text-zinc-400">{option.description}</span>
          </span>
        </label>
      ))}

      {message && <p role="status" className="text-xs text-violet-200">{message}</p>}

      <button type="submit" disabled={busy} className="w-full rounded-xl border border-violet-400/30 bg-violet-600/20 px-5 py-3 text-sm font-black text-violet-100 hover:bg-violet-600/40 disabled:opacity-50">
        {busy ? "SAVING..." : "SAVE NOTIFICATION PREFERENCES"}
      </button>
    </form>
  );
}
