"use client";
import { useRouter } from "next/navigation";

import countryData from "world-countries";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import PlayerCard from "@/components/player-card";

type Country = { name: string; code: string; dial: string };

const field = "w-full rounded-xl border border-white/10 bg-[#100d1b] p-3 text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

function Input({ label, name, placeholder, required = false, type = "text", helper, defaultValue, step }: { label: string; name: string; placeholder?: string; required?: boolean; type?: string; helper?: string; defaultValue?: string | number; step?: string }) {
  return (
    <label className="block space-y-2 text-sm text-zinc-300">
      <span>{label}{required ? " *" : ""}</span>
      <input className={field} name={name} placeholder={placeholder ?? label} type={type} required={required} defaultValue={defaultValue ?? ""} step={step} />
      {helper && <span className="block text-xs text-zinc-500">{helper}</span>}
    </label>
  );
}

export function PlayerProfileForm({ teamId, cardId }: { teamId?: string; cardId?: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryCode, setCountryCode] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [cityQuery, setCityQuery] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [contactDigits, setContactDigits] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const [editing, setEditing] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [viewFull, setViewFull] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoadingProfile(false);
        return;
      }
      const { data, error } = teamId && !cardId
        ? { data: null, error: null }
        : await supabase
            .from(teamId ? "team_player_cards" : "players")
            .select("*")
            .eq(teamId ? "team_id" : "user_id", teamId || user.id)
            .match(cardId ? { id: cardId } : {})
            .maybeSingle();
      if (!active) return;
      if (data && !error) {
        setPreview(data);
        setCountryQuery(data.country ?? "");
        setCityQuery(data.city ?? "");
        setEditing(new URLSearchParams(window.location.search).get("edit") === "1");
      }
      setLoadingProfile(false);
    }
    loadProfile();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!preview?.country || countries.length === 0) return;
    const match = countries.find(c => c.name === preview.country);
    if (match) {
      setCountryCode(match.code);
      const number = String(preview?.contact_number ?? "");
      setContactDigits(number.startsWith(match.dial) ? number.slice(match.dial.length) : number.replace(/^\+\d+/, ""));
    }
  }, [preview, countries]);

  const selectedCountry = useMemo(
    () => countries.find(c => c.code === countryCode),
    [countries, countryCode]
  );

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    return countries.filter(c => c.name.toLowerCase().startsWith(q)).slice(0, 12);
  }, [countries, countryQuery]);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    return cityOptions.filter(c => c.toLowerCase().startsWith(q)).slice(0, 15);
  }, [cityOptions, cityQuery]);

  useEffect(() => {
    const list = (countryData as any[])
      .map(r => ({
        name: r.name?.common ?? r.cca2,
        code: r.cca2,
        dial: (r.idd?.root ?? "") + (r.idd?.suffixes?.[0] ?? "")
      }))
      .filter(c => c.name && c.code)
      .sort((a, b) => a.name.localeCompare(b.name));
    setCountries(list);
  }, []);

  useEffect(() => {
    if (!selectedCountry) {
      setCityOptions([]);
      return;
    }
    let active = true;
    setCityLoading(true);
    setCityOptions([]);
    setCityQuery("");

    fetch("https://countriesnow.space/api/v0.1/countries/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: selectedCountry.name })
    })
      .then(r => r.json())
      .then(data => {
        if (!active) return;
        const cities = Array.isArray(data.data)
          ? data.data.filter((x: string) => typeof x === "string").sort((a: string, b: string) => a.localeCompare(b))
          : [];
        setCityOptions(cities);
      })
      .catch(() => {
        if (active) setCityOptions([]);
      })
      .finally(() => {
        if (active) setCityLoading(false);
      });

    return () => { active = false; };
  }, [selectedCountry]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Please log in first.");
        return;
      }

      const fullName = String(fd.get("full_name") || "").trim();
      const country = selectedCountry?.name ?? "";
      const city = String(fd.get("city") || "").trim();
      const digits = String(fd.get("contact_digits") || "").replace(/\D/g, "");
      const contactNumber = digits ? (selectedCountry?.dial ?? "") + digits : null;

      let photoUrl = preview?.photo_url ?? null;

      if (photo) {
        const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("player-photos")
          .upload(path, photo, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from("player-photos")
          .getPublicUrl(path);

        photoUrl = publicData.publicUrl;
      }

      const payload: any = {
        user_id: user.id,
        full_name: fullName,
        country,
        city,
        in_game_name: String(fd.get("in_game_name") || "").trim(),
        free_fire_uid: String(fd.get("free_fire_uid") || "").trim() || null,
        age: fd.get("age") ? Number(fd.get("age")) : null,
        player_role: fd.get("player_role") || null,
        experience_years: Number(fd.get("experience_years") || 0),
        previous_team: String(fd.get("previous_team") || "").trim() || null,
        playing_time: String(fd.get("playing_time") || "").trim() || null,
        contact_number: contactNumber,
        facebook_url: String(fd.get("facebook_url") || "").trim() || null,
        youtube_url: String(fd.get("youtube_url") || "").trim() || null,
        tournament_experience: String(fd.get("tournament_experience") || "").trim() || null,
        location: [city, country].filter(Boolean).join(", ") || null,
        photo_url: photoUrl,
      kd_ratio: fd.get("kd_ratio") ? Number(fd.get("kd_ratio")) : null,
      headshot_rate: fd.get("headshot_rate") ? Number(fd.get("headshot_rate")) : null,
      average_damage: fd.get("average_damage") ? Number(fd.get("average_damage")) : null,
      average_kills: fd.get("average_kills") ? Number(fd.get("average_kills")) : null,
      total_matches: fd.get("total_matches") ? Number(fd.get("total_matches")) : null,
      win_rate: fd.get("win_rate") ? Number(fd.get("win_rate")) : null,
      total_wins: fd.get("total_wins") ? Number(fd.get("total_wins")) : null,
      mvp_count: fd.get("mvp_count") ? Number(fd.get("mvp_count")) : null,
      highlights: String(fd.get("highlights") || "").split("\n").map(x => x.trim()).filter(Boolean),
      availability_status: fd.get("availability_status") || "not_available",
      tryouts_available: fd.get("tryouts_available") === "on",
      daily_playing_schedule: String(fd.get("daily_playing_schedule") || "").trim() || null,
      main_character: String(fd.get("main_character") || "").trim() || null,
      favorite_weapon: String(fd.get("favorite_weapon") || "").trim() || null,
      preferred_map: String(fd.get("preferred_map") || "").trim() || null,
      gaming_style: String(fd.get("gaming_style") || "").trim() || null,
      device_model: String(fd.get("device_model") || "").trim() || null,
      device_ram: String(fd.get("device_ram") || "").trim() || null,
      fps: String(fd.get("fps") || "").trim() || null,
      hud_code: String(fd.get("hud_code") || "").trim() || null,
      sensitivity_settings: String(fd.get("sensitivity_settings") || "").trim() || null,
      control_setup: String(fd.get("control_setup") || "").trim() || null,
        verification_proof_url: String(fd.get("verification_proof_url") || "").trim() || null
      };

      if (teamId) {
        delete payload.user_id;
        payload.team_id = teamId;
        payload.created_by = user.id;

        const result = cardId
          ? await supabase.from("team_player_cards").update(payload).eq("id", cardId).eq("team_id", teamId)
          : await supabase.from("team_player_cards").insert(payload);

        if (result.error) throw result.error;
      } else {
        const { error } = await supabase.from("players").upsert(payload, { onConflict: "user_id" });
        if (error) throw error;

        const { error: profileError } = await supabase
          .from("profiles")
          .update({ display_name: fullName, country, city })
          .eq("id", user.id);

        if (profileError) throw profileError;
      }

      setPreview(payload);
      setPhoto(null);
      setEditing(false);
      setMessage(teamId ? "Team player card saved successfully!" : "Player card saved successfully!");
    } catch (err: any) {
      setMessage(err?.message ?? "Could not save your player card. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className="rounded-2xl border border-violet-500/30 bg-[#100d1b] p-10 text-center text-violet-200">
        <p className="text-lg font-black">LOADING PLAYER PROFILE...</p>
        <p className="mt-2 text-sm text-zinc-400">Please wait while your profile is loading.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {(!preview || editing) && (
      <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input label="Full Name" name="full_name" placeholder="Enter your full name" required defaultValue={preview?.full_name ?? ""} />
        </div>

        <div className="relative space-y-2 text-sm text-zinc-300">
          <label htmlFor="country-search"><span>Search Country *</span></label>
          <input
            id="country-search"
            className={field}
            value={countryQuery}
            placeholder="Type first letter to search countries..."
            autoComplete="off"
            onFocus={() => setCountryOpen(true)}
            onChange={e => {
              const value = e.target.value;
              setCountryQuery(value);
              setCountryCode("");
              setCountryOpen(true);
            }}
            required
          />
          {countryOpen && countryQuery.trim() && (
            <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-violet-500/40 bg-[#171126] p-1 shadow-2xl">
              {filteredCountries.length ? filteredCountries.map(c => (
                <button
                  type="button"
                  key={c.code}
                  onClick={() => {
                    setCountryCode(c.code);
                    setCountryQuery(c.name);
                    setCountryOpen(false);
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-white hover:bg-violet-700"
                >
                  {c.name}
                </button>
              )) : <p className="p-3 text-zinc-400">No country found.</p>}
            </div>
          )}
          {selectedCountry && <span className="block text-xs text-violet-300">Selected: {selectedCountry.name}</span>}
        </div>

        <div className="relative space-y-2 text-sm text-zinc-300">
          <label htmlFor="city-search"><span>Search City *</span></label>
          <input
            id="city-search"
            className={field}
            name="city"
            value={cityQuery}
            autoComplete="off"
            onFocus={() => setCityOpen(true)}
            onChange={e => {
              setCityQuery(e.target.value);
              setCityOpen(true);
            }}
            placeholder={!selectedCountry ? "Select a country first" : cityLoading ? "Loading cities..." : "Type first letter to search cities..."}
            disabled={!selectedCountry}
            required
          />
          {cityOpen && selectedCountry && cityQuery.trim() && (
            <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-violet-500/40 bg-[#171126] p-1 shadow-2xl">
              {filteredCities.length ? filteredCities.map(city => (
                <button
                  type="button"
                  key={city}
                  onClick={() => {
                    setCityQuery(city);
                    setCityOpen(false);
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-white hover:bg-violet-700"
                >
                  {city}
                </button>
              )) : <p className="p-3 text-zinc-400">No matching city. You can keep typing your own city.</p>}
            </div>
          )}
          <span className="block text-xs text-zinc-500">
            {cityLoading ? "Loading city list..." : "Choose a suggestion or type your own city name."}
          </span>
        </div>

        <Input label="Age" name="age" type="number" placeholder="Your age" defaultValue={preview?.age ?? ""} />

        <label className="block space-y-2 text-sm text-zinc-300">
          <span>Contact Number</span>
          <div className="flex gap-2">
            <span className="flex min-w-16 items-center justify-center rounded-xl border border-white/10 bg-black/30 px-3 text-violet-200">
              {selectedCountry?.dial || "+—"}
            </span>
            <input className={field} name="contact_digits" inputMode="numeric" value={contactDigits} onChange={e => setContactDigits(e.target.value.replace(/\D/g, ""))} placeholder="Phone number (digits only)" />
          </div>
          <span className="block text-xs text-zinc-500">Country dialing code is added automatically. Enter only your phone number.</span>
        </label>

        <Input label="In-Game Name" name="in_game_name" placeholder="Free Fire name" required defaultValue={preview?.in_game_name ?? ""} />
        <Input label="Free Fire UID" name="free_fire_uid" placeholder="Your Free Fire UID" defaultValue={preview?.free_fire_uid ?? ""} />

        <label className="block space-y-2 text-sm text-zinc-300">
          <span>Player Role</span>
          <select name="player_role" className={field} defaultValue={preview?.player_role ?? ""}>
            <option value="">Choose role</option>
            {["rusher", "sniper", "support", "igl", "assaulter", "flex"].map(x => (
              <option key={x} value={x}>{x.toUpperCase()}</option>
            ))}
          </select>
        </label>

        <Input label="Experience (years)" name="experience_years" type="number" placeholder="e.g. 2" defaultValue={preview?.experience_years ?? ""} />

        <div className="sm:col-span-2">
          <Input label="Previous Team (Optional)" name="previous_team" helper="If you haven't played for a team before, you can leave this field blank." defaultValue={preview?.previous_team ?? ""} />
        </div>

        <label className="block space-y-2 text-sm text-zinc-300 sm:col-span-2">
          <span>Tournament Experience</span>
          <textarea name="tournament_experience" rows={4} className={field} defaultValue={preview?.tournament_experience ?? ""} placeholder="Mention tournaments played, placements, achievements, or competitive experience..." />
        </label>


        <div className="sm:col-span-2 mt-5 rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
          <h3 className="text-lg font-black text-violet-200">PERFORMANCE STATS</h3>
          <p className="mt-1 text-xs text-zinc-400">Enter your competitive performance statistics.</p>
        </div>
        <Input label="K/D Ratio" name="kd_ratio" type="number" step="0.01" placeholder="e.g. 4.5" defaultValue={preview?.kd_ratio ?? ""} />
        <Input label="Headshot Rate (%)" name="headshot_rate" type="number" step="0.01" placeholder="e.g. 35" defaultValue={preview?.headshot_rate ?? ""} />
        <Input label="Average Damage" name="average_damage" type="number" placeholder="e.g. 1200" defaultValue={preview?.average_damage ?? ""} />
        <Input label="Average Kills" name="average_kills" type="number" step="0.01" placeholder="e.g. 5.2" defaultValue={preview?.average_kills ?? ""} />
        <Input label="Total Matches" name="total_matches" type="number" placeholder="e.g. 500" defaultValue={preview?.total_matches ?? ""} />
        <Input label="Win Rate (%)" name="win_rate" type="number" step="0.01" placeholder="e.g. 25" defaultValue={preview?.win_rate ?? ""} />
        <Input label="Total Wins" name="total_wins" type="number" placeholder="e.g. 120" defaultValue={preview?.total_wins ?? ""} />
        <Input label="MVP Count" name="mvp_count" type="number" placeholder="e.g. 30" defaultValue={preview?.mvp_count ?? ""} />

        <div className="sm:col-span-2 mt-5 rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
          <h3 className="text-lg font-black text-violet-200">HIGHLIGHTS & MEDIA</h3>
          <p className="mt-1 text-xs text-zinc-400">Add one video or highlight URL per line.</p>
        </div>
        <label className="sm:col-span-2 block space-y-2 text-sm text-zinc-300">
          <span>Gameplay Highlight URLs</span>
          <textarea name="highlights" rows={4} className={field} defaultValue={Array.isArray(preview?.highlights) ? preview.highlights.join("\n") : ""} placeholder="https://youtube.com/...&#10;https://youtu.be/..." />
        </label>

        <div className="sm:col-span-2 mt-5 rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
          <h3 className="text-lg font-black text-violet-200">AVAILABILITY</h3>
        </div>
        <label className="block space-y-2 text-sm text-zinc-300">
          <span>Recruitment Availability</span>
          <select name="availability_status" className={field} defaultValue={preview?.availability_status ?? "not_available"}>
            <option value="not_available">Not Available</option>
            <option value="available">Available for Team</option>
            <option value="looking_for_team">Looking for Team</option>
          </select>
        </label>
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-200">
          <input type="checkbox" name="tryouts_available" defaultChecked={preview?.tryouts_available ?? false} className="h-5 w-5 accent-violet-500" />
          Available for Tryouts
        </label>
        <div className="sm:col-span-2">
          <Input label="Daily Playing Schedule" name="daily_playing_schedule" placeholder="e.g. Every day, 8 PM–12 AM" defaultValue={preview?.daily_playing_schedule ?? ""} />
        </div>

        <div className="sm:col-span-2 mt-5 rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
          <h3 className="text-lg font-black text-violet-200">PERSONAL GAMING DETAILS</h3>
        </div>
        <Input label="Main Character" name="main_character" placeholder="e.g. Tatsuya" defaultValue={preview?.main_character ?? ""} />
        <Input label="Favorite Weapon" name="favorite_weapon" placeholder="e.g. MP40" defaultValue={preview?.favorite_weapon ?? ""} />
        <Input label="Preferred Map" name="preferred_map" placeholder="e.g. Bermuda" defaultValue={preview?.preferred_map ?? ""} />
        <Input label="Gaming Style" name="gaming_style" placeholder="e.g. Aggressive / Tactical" defaultValue={preview?.gaming_style ?? ""} />
        <Input label="Device Model" name="device_model" placeholder="Your phone model" defaultValue={preview?.device_model ?? ""} />
        <Input label="Device RAM" name="device_ram" placeholder="e.g. 8 GB" defaultValue={preview?.device_ram ?? ""} />
        <Input label="FPS" name="fps" placeholder="e.g. 60 FPS" defaultValue={preview?.fps ?? ""} />
        <Input label="HUD Code" name="hud_code" placeholder="Your HUD code" defaultValue={preview?.hud_code ?? ""} />
        <Input label="Sensitivity Settings" name="sensitivity_settings" placeholder="Your sensitivity details" defaultValue={preview?.sensitivity_settings ?? ""} />
        <Input label="Control Setup" name="control_setup" placeholder="e.g. 4-finger claw" defaultValue={preview?.control_setup ?? ""} />

        <div className="sm:col-span-2 mt-5 rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
          <h3 className="text-lg font-black text-violet-200">VERIFICATION</h3>
          <p className="mt-1 text-xs text-zinc-400">Verification status is reviewed by the platform admin.</p>
        </div>
        <div className="sm:col-span-2">
          <Input label="Verification Proof URL (Optional)" name="verification_proof_url" placeholder="Link to your player or tournament proof" defaultValue={preview?.verification_proof_url ?? ""} />
        </div>
        <Input label="Playing Time" name="playing_time" placeholder="e.g. Evening / 8 PM–11 PM" defaultValue={preview?.playing_time ?? ""} />
        <Input label="Facebook URL (Optional)" name="facebook_url" placeholder="https://facebook.com/..." helper="If you have one, add it. Otherwise, leave it blank." defaultValue={preview?.facebook_url ?? ""} />

        <div className="sm:col-span-2">
          <Input label="YouTube URL (Optional)" name="youtube_url" placeholder="https://youtube.com/@..." helper="If you have one, add it. Otherwise, leave it blank." defaultValue={preview?.youtube_url ?? ""} />
        </div>

        <label className="block space-y-2 text-sm text-zinc-300 sm:col-span-2">
          <span>Player Photo</span>
          <input
            type="file"
            accept="image/*"
            className={field}
            onChange={e => setPhoto(e.target.files?.[0] ?? null)}
          />
          <span className="block text-xs text-zinc-500">Upload a clear profile photo. Image files only.</span>
          {photo && <span className="block text-xs text-violet-300">Selected: {photo.name}</span>}
        </label>

        <div className="sm:col-span-2">
          {message && (
            <p role="status" className="mb-4 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || countries.length === 0}
            className="w-full rounded-xl bg-violet-700 px-6 py-4 text-center font-black tracking-wide text-white shadow-[0_0_24px_rgba(139,92,246,0.28)] transition hover:bg-violet-600 hover:shadow-[0_0_32px_rgba(139,92,246,0.45)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "SAVING..." : teamId ? "SAVE TEAM PLAYER CARD" : "SAVE PLAYER CARD"}
          </button>
        </div>
      </form>
      )}

      {preview && !editing && viewFull && (
        <section className="overflow-hidden rounded-2xl border border-violet-500/40 bg-[#090711] shadow-2xl shadow-violet-950/40">
          <div className="bg-gradient-to-r from-violet-950 via-purple-800 to-violet-950 p-6">
            <a href="/" className="text-xs font-bold text-violet-200 hover:text-white">← BACK TO HOMEPAGE</a>
            <h2 className="mt-4 text-3xl font-black text-white">PLAYER FULL PROFILE</h2>
            <p className="mt-1 text-sm text-violet-200">FREE FIRE ESPORTS HUB</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => setViewFull(false)} className="rounded-lg border border-violet-300 px-4 py-2 text-xs font-black text-white hover:bg-violet-700">← BACK TO PLAYER CARD</button>
              <button type="button" onClick={() => { setViewFull(false); setEditing(true); }} className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-black text-white">EDIT PLAYER CARD</button>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:grid-cols-[180px_1fr]">
            <div>
              {preview.photo_url ? (
                <img src={preview.photo_url} alt="Player profile" className="h-44 w-44 rounded-2xl border-2 border-violet-400 object-cover shadow-lg shadow-violet-900/40" />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-2xl border border-violet-400/40 bg-violet-950 text-sm text-violet-200">NO PHOTO</div>
              )}
              <p className="mt-3 break-words text-center text-xl font-black text-white">{preview.in_game_name || "PLAYER"}</p>
              <p className="text-center text-xs text-violet-300">{preview.country || "Country not set"}</p>
              <p className="mt-2 text-center text-xs font-bold text-violet-200">{preview.verification_status === "verified" ? "✓ VERIFIED" : preview.verification_status === "pending" ? "PENDING REVIEW" : "NOT VERIFIED"}</p>
            </div>

            <div className="min-w-0 space-y-5">
              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">PLAYER INFORMATION</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Full Name", preview.full_name], ["Free Fire UID", preview.free_fire_uid],
                    ["Role", preview.player_role], ["Age", preview.age],
                    ["Country", preview.country], ["City", preview.city],
                    ["Experience", preview.experience_years != null ? preview.experience_years + " years" : null],
                    ["Previous Team", preview.previous_team], ["Playing Time", preview.playing_time],
                    ["Contact", preview.contact_number], ["Facebook", preview.facebook_url],
                    ["YouTube", preview.youtube_url], ["Tournament Experience", preview.tournament_experience]
                  ].filter(([,v]) => v !== null && v !== undefined && v !== "").map(([label,value]) => (
                    <div key={String(label)} className="rounded-lg bg-black/40 p-3">
                      <p className="text-xs text-violet-300">{label}</p>
                      <p className="break-words text-sm font-semibold text-white">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">01 · PERFORMANCE STATS</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ["K/D Ratio", preview.kd_ratio], ["Headshot Rate", preview.headshot_rate != null ? preview.headshot_rate + "%" : null],
                    ["Average Damage", preview.average_damage], ["Average Kills", preview.average_kills],
                    ["Total Matches", preview.total_matches], ["Win Rate", preview.win_rate != null ? preview.win_rate + "%" : null],
                    ["Total Wins", preview.total_wins], ["MVP Count", preview.mvp_count]
                  ].map(([label,value]) => (
                    <div key={String(label)} className="rounded-lg border border-violet-500/20 bg-black/50 p-3">
                      <p className="text-xs text-zinc-400">{label}</p>
                      <p className="mt-1 text-xl font-black text-white">{value ?? "—"}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">02 · HIGHLIGHTS & MEDIA</h3>
                {Array.isArray(preview.highlights) && preview.highlights.length > 0 ? (
                  <div className="space-y-2">
                    {preview.highlights.map((url: string, index: number) => (
                      <a key={index} href={url} target="_blank" rel="noreferrer" className="block break-all rounded-lg bg-black/40 p-3 text-sm text-violet-300 underline hover:text-white">▶ Highlight {index + 1}: {url}</a>
                    ))}
                  </div>
                ) : <p className="text-sm text-zinc-400">No highlights added yet.</p>}
              </section>

              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">03 · AVAILABILITY</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-black/40 p-3"><p className="text-xs text-zinc-400">Recruitment Status</p><p className="font-bold text-white">{preview.availability_status === "available" ? "Available for Team" : preview.availability_status === "looking_for_team" ? "Looking for Team" : "Not Available"}</p></div>
                  <div className="rounded-lg bg-black/40 p-3"><p className="text-xs text-zinc-400">Tryouts</p><p className="font-bold text-white">{preview.tryouts_available ? "Available for Tryouts" : "Not Available"}</p></div>
                  <div className="rounded-lg bg-black/40 p-3 sm:col-span-2"><p className="text-xs text-zinc-400">Daily Playing Schedule</p><p className="font-bold text-white">{preview.daily_playing_schedule || "Not provided"}</p></div>
                </div>
              </section>

              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">04 · VERIFICATION</h3>
                <p className="font-bold text-white">{preview.verification_status === "verified" ? "✓ VERIFIED PLAYER" : preview.verification_status === "pending" ? "PENDING ADMIN REVIEW" : "NOT VERIFIED"}</p>
                <p className="mt-1 text-xs text-zinc-400">Verification is reviewed and controlled by the platform admin.</p>
                {preview.verification_proof_url && <a href={preview.verification_proof_url} target="_blank" rel="noreferrer" className="mt-3 block break-all text-sm text-violet-300 underline">View Verification Proof</a>}
              </section>

              <section className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4">
                <h3 className="mb-3 font-black tracking-wider text-violet-200">05 · PERSONAL GAMING DETAILS</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Main Character", preview.main_character], ["Favorite Weapon", preview.favorite_weapon],
                    ["Preferred Map", preview.preferred_map], ["Gaming Style", preview.gaming_style],
                    ["Device Model", preview.device_model], ["Device RAM", preview.device_ram],
                    ["FPS", preview.fps], ["HUD Code", preview.hud_code],
                    ["Sensitivity Settings", preview.sensitivity_settings], ["Control Setup", preview.control_setup]
                  ].filter(([,v]) => v !== null && v !== undefined && v !== "").map(([label,value]) => (
                    <div key={String(label)} className="rounded-lg bg-black/40 p-3">
                      <p className="text-xs text-violet-300">{label}</p>
                      <p className="break-words text-sm font-semibold text-white">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </section>
      )}

      {preview && !editing && !viewFull && (
        <div className="mx-auto max-w-xl">
          <PlayerCard
            player={preview}
            isOwner
            profileHref={preview.id ? "/players/" + preview.id : ""}
          />
        </div>
      )}
    </div>
  );
}


export function TeamProfileForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const countries = useMemo(
    () => (countryData as any[])
      .map((c) => ({
        name: c.name?.common ?? c.cca2,
        code: c.cca2,
        flag: c.flag ?? "🌍",
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage("");

    const fd = new FormData(form);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in first.");
      setBusy(false);
      return;
    }

    let logoUrl: string | null = null;
    if (logoFile) {
      const extension = logoFile.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${user.id}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("team-logos")
        .upload(path, logoFile, { upsert: true });

      if (uploadError) {
        setMessage(`Logo upload failed: ${uploadError.message}`);
        setBusy(false);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("team-logos")
        .getPublicUrl(path);
      logoUrl = publicData.publicUrl;
    }

    const payload = {
      owner_id: user.id,
      team_name: String(fd.get("team_name") || "").trim(),
      team_tag: String(fd.get("team_tag") || "").trim().toUpperCase(),
      logo_url: logoUrl,
      captain_name: String(fd.get("captain_name") || "").trim() || null,
      country: String(fd.get("country") || "") || null,
      region: String(fd.get("region") || "").trim() || null,
      division: String(fd.get("division") || "").trim() || null,
      team_level: String(fd.get("team_level") || "") || null,
      established_date: String(fd.get("established_date") || "") || null,
      description: String(fd.get("description") || "").trim() || null,
      facebook_url: String(fd.get("facebook_url") || "").trim() || null,
      youtube_url: String(fd.get("youtube_url") || "").trim() || null,
      contact_method: String(fd.get("contact_method") || "").trim() || null,
      recruitment_status: String(fd.get("recruitment_status") || "open"),
      competitive_type: String(fd.get("competitive_type") || "competitive"),
      tournament_experience: String(fd.get("tournament_experience") || "").trim() || null,
    };

    const { data, error } = await supabase
      .from("teams")
      .insert(payload)
      .select("id")
      .single();

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    form.reset();
    setLogoFile(null);
    router.push("/team-dashboard");
    router.refresh();
  }

  const inputClass = "w-full rounded-xl border border-cyan-400/25 bg-[#050b16] p-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/15";
  const labelClass = "block space-y-2 text-xs font-bold tracking-wide text-cyan-100/90";

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="rounded-2xl border border-cyan-400/40 bg-[#050b16] p-4 shadow-[0_0_22px_rgba(34,211,238,0.08)] sm:p-6">
        <p className="mb-1 text-[10px] font-black tracking-[0.25em] text-cyan-300">01 / TEAM IDENTITY</p>
        <h2 className="mb-5 text-xl font-black text-white">Team Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>TEAM NAME *
            <input className={inputClass} name="team_name" placeholder="Enter team name" required />
          </label>
          <label className={labelClass}>TEAM TAG *
            <input className={inputClass} name="team_tag" placeholder="Example: DXT" maxLength={12} required />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            TEAM LOGO UPLOAD
            <input
              className={inputClass}
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
            />
            <span className="text-[10px] font-normal text-zinc-500">
              Choose your team logo from Gallery or Files. Image files only.
            </span>
            {logoFile && (
              <span className="block text-xs text-cyan-300">
                Selected: {logoFile.name}
              </span>
            )}
          </label>
          <label className={labelClass}>TEAM CAPTAIN
            <input className={inputClass} name="captain_name" placeholder="Captain name" />
          </label>
          <label className={labelClass}>ESTABLISHED DATE
            <input className={inputClass} name="established_date" type="date" />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>TEAM DESCRIPTION
            <textarea className={inputClass} name="description" rows={4} placeholder="Tell everyone about your team..." />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-cyan-400/40 bg-[#050b16] p-4 shadow-[0_0_22px_rgba(34,211,238,0.08)] sm:p-6">
        <p className="mb-1 text-[10px] font-black tracking-[0.25em] text-cyan-300">02 / LOCATION</p>
        <h2 className="mb-5 text-xl font-black text-white">Country & Region</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>COUNTRY *
            <select className={inputClass} name="country" defaultValue="" required>
              <option value="" disabled>Select your country</option>
              {countries.map((c) => (
                <option key={c.code} value={c.name}>{c.flag} {c.name}</option>
              ))}
            </select>
          </label>
          <label className={labelClass}>REGION
            <input className={inputClass} name="region" placeholder="State / Region" />
          </label>
          <label className={labelClass}>DIVISION
            <input className={inputClass} name="division" placeholder="Division / League" />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-cyan-400/40 bg-[#050b16] p-4 shadow-[0_0_22px_rgba(34,211,238,0.08)] sm:p-6">
        <p className="mb-1 text-[10px] font-black tracking-[0.25em] text-cyan-300">03 / COMPETITIVE PROFILE</p>
        <h2 className="mb-5 text-xl font-black text-white">Esports Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>TEAM LEVEL
            <select className={inputClass} name="team_level" defaultValue="">
              <option value="">Select team level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Professional">Professional</option>
            </select>
          </label>
          <label className={labelClass}>COMPETITIVE TYPE
            <select className={inputClass} name="competitive_type" defaultValue="competitive">
              <option value="competitive">Competitive</option>
              <option value="casual">Casual</option>
              <option value="semi-professional">Semi-Professional</option>
              <option value="professional">Professional</option>
            </select>
          </label>
          <label className={`${labelClass} sm:col-span-2`}>TOURNAMENT EXPERIENCE
            <textarea className={inputClass} name="tournament_experience" rows={3} placeholder="Describe tournaments and experience..." />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-cyan-400/40 bg-[#050b16] p-4 shadow-[0_0_22px_rgba(34,211,238,0.08)] sm:p-6">
        <p className="mb-1 text-[10px] font-black tracking-[0.25em] text-cyan-300">04 / RECRUITMENT</p>
        <h2 className="mb-5 text-xl font-black text-white">Recruitment Settings</h2>
        <label className={labelClass}>RECRUITMENT STATUS
          <select className={inputClass} name="recruitment_status" defaultValue="open">
            <option value="open">Open — Recruiting Players</option>
            <option value="closed">Closed — Not Recruiting</option>
          </select>
        </label>
        <p className="mt-2 text-xs text-zinc-500">You can change recruitment status later from your team settings.</p>
      </div>

      <div className="rounded-2xl border border-cyan-400/40 bg-[#050b16] p-4 shadow-[0_0_22px_rgba(34,211,238,0.08)] sm:p-6">
        <p className="mb-1 text-[10px] font-black tracking-[0.25em] text-cyan-300">05 / SOCIAL & CONTACT</p>
        <h2 className="mb-5 text-xl font-black text-white">Connect With Your Team</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>FACEBOOK PAGE
            <input className={inputClass} name="facebook_url" type="url" placeholder="https://facebook.com/..." />
          </label>
          <label className={labelClass}>YOUTUBE CHANNEL
            <input className={inputClass} name="youtube_url" type="url" placeholder="https://youtube.com/..." />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>CONTACT METHOD
            <input className={inputClass} name="contact_method" placeholder="Discord username / WhatsApp / other contact" />
          </label>
        </div>
      </div>

      {message && (
        <p role="status" className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-sm text-cyan-100">
          {message}
        </p>
      )}

      <button disabled={busy} className="w-full rounded-xl border-2 border-cyan-300 bg-gradient-to-r from-cyan-700 to-blue-700 px-6 py-4 text-sm font-black tracking-[0.2em] text-white shadow-[0_0_20px_rgba(34,211,238,0.25)] transition hover:brightness-125 disabled:opacity-50">
        {busy ? "CREATING TEAM..." : "✦ CREATE YOUR TEAM ✦"}
      </button>
    </form>
  );
}
