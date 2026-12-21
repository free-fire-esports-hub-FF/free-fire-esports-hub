"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeTeamMember } from "@/app/team-dashboard/actions";

export default function RemoveTeamMemberButton({
  teamId,
  playerId,
}: {
  teamId: string;
  playerId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleRemove() {
    if (!window.confirm("Are you sure you want to remove this player from your team?")) {
      return;
    }

    setMessage("");

    startTransition(async () => {
      const result = await removeTeamMember(teamId, playerId);

      if (result.error) {
        setMessage(result.error);
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={handleRemove}
        disabled={isPending}
        className="w-full rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[10px] font-black tracking-widest text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
      >
        {isPending ? "REMOVING..." : "✕ REMOVE MEMBER"}
      </button>

      {message && (
        <p className="mt-2 text-xs text-red-400">{message}</p>
      )}
    </div>
  );
}
