"use client";

import { useState, useTransition } from "react";
import { updateTeam } from "@/app/team-dashboard/actions";

type Team = {
  id: string;
  team_name: string;
  team_tag: string;
  captain_name?: string | null;
  country?: string | null;
  region?: string | null;
  division?: string | null;
  team_level?: string | null;
  established_date?: string | null;
  description?: string | null;
  facebook_url?: string | null;
  youtube_url?: string | null;
  contact_method?: string | null;
  recruitment_status?: string | null;
  competitive_type?: string | null;
  tournament_experience?: string | null;
  discord_url?: string | null;
  min_player_level?: number | null;
  required_roles?: string[] | null;
  recruitment_requirements?: string | null;
  is_active?: boolean | null;
};

export default function TeamSettingsForm({ team }: { team: Team }) {
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-violet-400/25 bg-[#090713] p-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-300 focus:ring-2 focus:ring-violet-400/15";

  const labelClass =
    "block space-y-2 text-xs font-bold tracking-wide text-violet-100/90";

  function save(formData: FormData) {
    setMessage("");
    setSuccess(false);

    startTransition(async () => {
      const result = await updateTeam(team.id, formData);

      if (result.error) {
        setMessage(result.error);
        return;
      }

      setSuccess(true);
      setMessage("Team settings saved successfully.");
    });
  }

  return (
    <form action={save} className="space-y-5 rounded-3xl border border-violet-400/25 bg-[#100d1b] p-5 shadow-xl sm:p-7">
      <div className="border-b border-white/10 pb-4">
        <p className="text-[10px] font-black tracking-[0.25em] text-fuchsia-300">
          TEAM PROFILE SETTINGS
        </p>
        <h2 className="mt-2 text-2xl font-black">{team.team_name}</h2>
        <p className="mt-1 text-xs text-zinc-500">TEAM TAG: {team.team_tag}</p>
      </div>

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">01 / TEAM IDENTITY</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>TEAM NAME *
            <input className={inputClass} name="team_name" defaultValue={team.team_name} required />
          </label>
          <label className={labelClass}>TEAM TAG *
            <input className={inputClass} name="team_tag" defaultValue={team.team_tag} maxLength={12} required />
          </label>
          <label className={labelClass}>TEAM CAPTAIN
            <input className={inputClass} name="captain_name" defaultValue={team.captain_name ?? ""} />
          </label>
          <label className={labelClass}>ESTABLISHED DATE
            <input className={inputClass} type="date" name="established_date" defaultValue={team.established_date ?? ""} />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>TEAM DESCRIPTION
            <textarea className={inputClass} name="description" rows={4} defaultValue={team.description ?? ""} />
          </label>
        </div>
      </section>

      <div className="h-px bg-white/10" />

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">02 / TEAM LOCATION</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>COUNTRY
            <input className={inputClass} name="country" defaultValue={team.country ?? ""} />
          </label>
          <label className={labelClass}>REGION
            <input className={inputClass} name="region" defaultValue={team.region ?? ""} />
          </label>
          <label className={labelClass}>DIVISION
            <input className={inputClass} name="division" defaultValue={team.division ?? ""} />
          </label>
        </div>
      </section>

      <div className="h-px bg-white/10" />

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">03 / COMPETITIVE PROFILE</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>TEAM LEVEL
            <select className={inputClass} name="team_level" defaultValue={team.team_level ?? ""}>
              <option value="">Select team level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Professional">Professional</option>
            </select>
          </label>
          <label className={labelClass}>COMPETITIVE TYPE
            <select className={inputClass} name="competitive_type" defaultValue={team.competitive_type ?? "competitive"}>
              <option value="competitive">Competitive</option>
              <option value="casual">Casual</option>
              <option value="semi-professional">Semi-Professional</option>
              <option value="professional">Professional</option>
            </select>
          </label>
          <label className={`${labelClass} sm:col-span-2`}>TOURNAMENT EXPERIENCE
            <textarea className={inputClass} name="tournament_experience" rows={3} defaultValue={team.tournament_experience ?? ""} />
          </label>
        </div>
      </section>

      <div className="h-px bg-white/10" />

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">04 / RECRUITMENT SETTINGS</h3>
        <label className={labelClass}>RECRUITMENT STATUS
          <select className={inputClass} name="recruitment_status" defaultValue={team.recruitment_status ?? "open"}>
            <option value="open">Open — Recruiting Players</option>
            <option value="closed">Closed — Not Recruiting</option>
          </select>
        </label>
      </section>

      <label className="flex items-center gap-3 rounded-xl border border-violet-400/20 bg-[#090713] p-4 text-sm font-bold text-violet-100">
        <input type="checkbox" name="is_active" defaultChecked={team.is_active ?? true} className="h-4 w-4 accent-violet-500" />
        TEAM ACTIVE — Show this team publicly
      </label>

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">05 / RECRUITMENT REQUIREMENTS</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>MINIMUM PLAYER LEVEL
            <input className={inputClass} type="number" name="min_player_level" min="1" max="100" defaultValue={team.min_player_level ?? ""} placeholder="Minimum level" />
          </label>
          <div className={labelClass}>
            REQUIRED PLAYER ROLES
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-violet-400/20 bg-[#090713] p-3">
              {["rusher", "sniper", "support", "igl", "assaulter", "flex"].map((role) => (
                <label key={role} className="flex items-center gap-2 capitalize text-white">
                  <input type="checkbox" name="required_roles" value={role} defaultChecked={team.required_roles?.includes(role) ?? false} className="accent-violet-500" />
                  {role === "igl" ? "IGL" : role}
                </label>
              ))}
            </div>
          </div>
          <label className={`${labelClass} sm:col-span-2`}>RECRUITMENT REQUIREMENTS
            <textarea className={inputClass} name="recruitment_requirements" rows={3} defaultValue={team.recruitment_requirements ?? ""} placeholder="Describe the requirements for joining your team..." />
          </label>
        </div>
      </section>

      <div className="h-px bg-white/10" />

      <section className="space-y-4">
        <h3 className="font-black text-violet-200">06 / SOCIAL & CONTACT</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>FACEBOOK PAGE
            <input className={inputClass} type="url" name="facebook_url" defaultValue={team.facebook_url ?? ""} placeholder="https://facebook.com/..." />
          </label>
          <label className={labelClass}>YOUTUBE CHANNEL
            <input className={inputClass} type="url" name="youtube_url" defaultValue={team.youtube_url ?? ""} placeholder="https://youtube.com/..." />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>DISCORD SERVER
            <input className={inputClass} type="url" name="discord_url" defaultValue={team.discord_url ?? ""} placeholder="https://discord.gg/..." />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>CONTACT METHOD
            <input className={inputClass} name="contact_method" defaultValue={team.contact_method ?? ""} placeholder="Discord / WhatsApp / other contact" />
          </label>
        </div>
      </section>

      {message && (
        <p role="status" className={`rounded-xl border p-3 text-sm ${success ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-red-400/30 bg-red-400/10 text-red-200"}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 text-sm font-black tracking-widest text-white shadow-lg shadow-purple-950/40 transition hover:brightness-125 disabled:opacity-50"
      >
        {busy ? "SAVING..." : "✦ SAVE TEAM SETTINGS ✦"}
      </button>
    </form>
  );
}
