"use client";

import { useState } from "react";
import { respondToTeamInvitation } from "@/app/team-dashboard/actions";

export default function InvitationResponseButtons({
  invitationId,
}: {
  invitationId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function respond(decision: "accepted" | "rejected") {
    setLoading(true);
    setMessage("");

    try {
      const result = await respondToTeamInvitation(invitationId, decision);

      if (result.error) {
        setMessage(result.error);
      } else {
        setMessage(
          decision === "accepted"
            ? "Invitation accepted successfully!"
            : "Invitation rejected."
        );
        window.location.reload();
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={loading}
        onClick={() => respond("accepted")}
        className="rounded-xl bg-green-600 px-5 py-3 text-sm font-black text-white transition hover:bg-green-500 disabled:opacity-50"
      >
        {loading ? "PLEASE WAIT..." : "ACCEPT"}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => respond("rejected")}
        className="rounded-xl border border-red-500/50 bg-red-950/30 px-5 py-3 text-sm font-black text-red-300 transition hover:bg-red-900/50 disabled:opacity-50"
      >
        REJECT
      </button>

      {message && (
        <p role="status" className="w-full text-sm text-violet-200">
          {message}
        </p>
      )}
    </div>
  );
}
