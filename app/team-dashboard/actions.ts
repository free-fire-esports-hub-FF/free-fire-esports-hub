"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deleteTeam(teamId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };

  const { error } = await supabase
    .from("teams")
    .delete()
    .eq("id", teamId)
    .eq("owner_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/team-dashboard");
  revalidatePath("/teams");
  revalidatePath("/");

  return { success: true };
}

export async function updateTeam(teamId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };
  if (user.user_metadata?.account_type !== "team_owner") {
    return { error: "Only team owners can update team settings." };
  }

  const teamName = String(formData.get("team_name") || "").trim();
  const teamTag = String(formData.get("team_tag") || "").trim().toUpperCase();

  if (!teamName || !teamTag) {
    return { error: "Team name and team tag are required." };
  }

  const payload = {
    team_name: teamName,
    team_tag: teamTag,
    captain_name: String(formData.get("captain_name") || "").trim() || null,
    country: String(formData.get("country") || "").trim() || null,
    region: String(formData.get("region") || "").trim() || null,
    division: String(formData.get("division") || "").trim() || null,
    team_level: String(formData.get("team_level") || "").trim() || null,
    established_date: String(formData.get("established_date") || "").trim() || null,
    description: String(formData.get("description") || "").trim() || null,
    facebook_url: String(formData.get("facebook_url") || "").trim() || null,
    youtube_url: String(formData.get("youtube_url") || "").trim() || null,
    contact_method: String(formData.get("contact_method") || "").trim() || null,
    recruitment_status: String(formData.get("recruitment_status") || "open"),
    competitive_type: String(formData.get("competitive_type") || "competitive"),
    tournament_experience: String(formData.get("tournament_experience") || "").trim() || null,
    discord_url: String(formData.get("discord_url") || "").trim() || null,
    min_player_level: formData.get("min_player_level") ? Number(formData.get("min_player_level")) : null,
    required_roles: formData.getAll("required_roles").map(String),
    recruitment_requirements: String(formData.get("recruitment_requirements") || "").trim() || null,
    is_active: formData.get("is_active") === "on",
  };

  const { error } = await supabase
    .from("teams")
    .update(payload)
    .eq("id", teamId)
    .eq("owner_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/team-dashboard");
  revalidatePath("/teams");
  revalidatePath(`/teams/${teamId}`);
  revalidatePath("/");

  return { success: true };
}

export async function updateTeamNotificationPreferences(
  teamId: string,
  formData: FormData
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };
  if (user.user_metadata?.account_type !== "team_owner") {
    return { error: "Only team owners can update notification preferences." };
  }

  const { error } = await supabase
    .from("team_notification_preferences")
    .upsert({
      team_id: teamId,
      owner_id: user.id,
      join_requests: formData.get("join_requests") === "on",
      player_invitations: formData.get("player_invitations") === "on",
      application_updates: formData.get("application_updates") === "on",
      team_updates: formData.get("team_updates") === "on",
      updated_at: new Date().toISOString(),
    }, { onConflict: "team_id" });

  if (error) return { error: error.message };

  revalidatePath("/team-settings");
  return { success: true };
}

export async function removeTeamMember(teamId: string, playerId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };

  if (user.user_metadata?.account_type !== "team_owner") {
    return { error: "Only team owners can remove team members." };
  }

  const { error } = await supabase.rpc("remove_team_member", {
    p_team_id: teamId,
    p_player_id: playerId,
  });

  if (error) return { error: error.message };

  revalidatePath("/team-dashboard");
  revalidatePath("/players");
  revalidatePath(`/players/${playerId}`);
  revalidatePath(`/teams/${teamId}`);

  return { success: true };
}

export async function sendTeamInvitation(teamId: string, playerId: string, message: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };
  if (user.user_metadata?.account_type !== "team_owner") {
    return { error: "Only team owners can send invitations." };
  }

  const { data: team } = await supabase
    .from("teams")
    .select("id,team_name")
    .eq("id", teamId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!team) return { error: "Team not found or permission denied." };

  const { data: player } = await supabase
    .from("players")
    .select("id,user_id,current_team_id")
    .eq("id", playerId)
    .maybeSingle();

  if (!player) return { error: "Player not found." };
  if (player.current_team_id) return { error: "This player is already a member of a team." };

  const cleanMessage = message.trim();
  if (cleanMessage.length > 1000) return { error: "Message must be 1000 characters or fewer." };

  const { data: existing, error: existingError } = await supabase
    .from("invitations")
    .select("id,status")
    .eq("team_id", teamId)
    .eq("player_id", playerId)
    .maybeSingle();

  if (existingError) return { error: existingError.message };
  if (existing?.status === "pending") return { error: "An invitation is already pending." };

  let invitationError;

  if (existing) {
    const result = await supabase
      .from("invitations")
      .update({ message: cleanMessage || null, status: "pending", created_at: new Date().toISOString() })
      .eq("id", existing.id);
    invitationError = result.error;
  } else {
    const result = await supabase
      .from("invitations")
      .insert({ team_id: teamId, player_id: playerId, message: cleanMessage || null });
    invitationError = result.error;
  }

  if (invitationError) return { error: invitationError.message };

  const { error: notificationError } = await supabase
    .from("notifications")
    .insert({
      user_id: player.user_id,
      title: `Team Invitation: ${team.team_name}`,
      body: cleanMessage || `${team.team_name} invited you to join their team.`,
      type: "team_invitation",
    });

  if (notificationError) {
    return { error: `Invitation saved, but notification could not be created: ${notificationError.message}` };
  }

  revalidatePath("/team-dashboard");
  revalidatePath(`/players/${playerId}`);
  revalidatePath("/notifications");

  return { success: true };
}

export async function respondToTeamInvitation(
  invitationId: string,
  decision: "accepted" | "rejected"
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in again." };

  if (user.user_metadata?.account_type !== "player") {
    return { error: "Only player accounts can respond to invitations." };
  }

  if (!["accepted", "rejected"].includes(decision)) {
    return { error: "Invalid invitation decision." };
  }

  const { data, error } = await supabase.rpc(
    "respond_to_team_invitation",
    {
      p_invitation_id: invitationId,
      p_decision: decision,
    }
  );

  if (error) return { error: error.message };

  revalidatePath("/notifications");
  revalidatePath("/players");
  revalidatePath("/team-dashboard");

  return { success: true, status: data };
}
