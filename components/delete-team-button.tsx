"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTeam } from "@/app/team-dashboard/actions";

export default function DeleteTeamButton({ teamId }: { teamId: string }) {
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();

  function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this team? Its team player cards and roster records will also be deleted. This cannot be undone.")) return;

    setMessage("");
    startTransition(async () => {
      const result = await deleteTeam(teamId);
      if (result.error) {
        setMessage(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="w-full rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-black tracking-wider text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
      >
        {busy ? "DELETING..." : "🗑 DELETE TEAM"}
      </button>
      {message && <p className="mt-2 text-xs text-red-300">{message}</p>}
    </div>
  );
}
