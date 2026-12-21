"use client";

import { useState } from "react";
import { sendTeamInvitation } from "@/app/team-dashboard/actions";

type Team = {
  id: string;
  team_name: string;
};

export default function InviteToTeamButton({
  playerId,
  teams,
}: {
  playerId: string;
  teams: Team[];
}) {
  const [teamId, setTeamId] = useState(teams[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleInvite() {
    if (!teamId) {
      setResult("Please select a team.");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const response = await sendTeamInvitation(teamId, playerId, message);
      setResult(response.error ?? "Invitation sent successfully!");
      if (response.success) setMessage("");
    } catch {
      setResult("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!teams.length) {
    return (
      <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
        Create a team before inviting players.
      </p>
    );
  }

  return (
    <section className="mt-5 rounded-2xl border border-cyan-400/30 bg-cyan-400/5 p-4">
      <h3 className="font-black tracking-wider text-cyan-200">
        INVITE TO MY TEAM
      </h3>

      <label className="mt-3 block text-xs font-bold text-zinc-300">
        SELECT TEAM
      </label>
      <select
        value={teamId}
        onChange={(event) => setTeamId(event.target.value)}
        className="mt-2 w-full rounded-lg border border-cyan-400/30 bg-[#100d1b] p-3 text-white"
      >
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {team.team_name}
          </option>
        ))}
      </select>

      <label className="mt-3 block text-xs font-bold text-zinc-300">
        INVITATION MESSAGE
      </label>
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Write a message to this player..."
        className="mt-2 w-full rounded-lg border border-cyan-400/30 bg-[#100d1b] p-3 text-sm text-white"
      />

      <button
        type="button"
        onClick={handleInvite}
        disabled={loading || !teamId}
        className="mt-3 w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-3 text-sm font-black text-white disabled:opacity-50"
      >
        {loading ? "SENDING..." : "SEND TEAM INVITATION"}
      </button>

      {result && (
        <p className="mt-3 text-sm text-cyan-200" role="status">
          {result}
        </p>
      )}
    </section>
  );
}
