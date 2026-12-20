"use client";
import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ViewCounter({ playerId }: { playerId: string }) {
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (counted.current === playerId) return;
    counted.current = playerId;
    const supabase = createClient();
    supabase.rpc("increment_player_views", { player_id: playerId })
      .then(({ error }) => {
        if (error) console.error("View count error:", error.message);
      });
  }, [playerId]);
  return null;
}
