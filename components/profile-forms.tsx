"use client";

import countryData from "world-countries";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Country = { name: string; code: string; dial: string };

const field = "w-full rounded-xl border border-white/10 bg-[#100d1b] p-3 text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

function Input({ label, name, placeholder, required = false, type = "text", helper }: { label: string; name: string; placeholder?: string; required?: boolean; type?: string; helper?: string }) {
  return (
    <label className="block space-y-2 text-sm text-zinc-300">
      <span>{label}{required ? " *" : ""}</span>
      <input className={field} name={name} placeholder={placeholder ?? label} type={type} required={required} />
      {helper && <span className="block text-xs text-zinc-500">{helper}</span>}
    </label>
  );
}

export function PlayerProfileForm() {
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
  const [preview, setPreview] = useState<any>(null);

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

      const payload = {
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
        photo_url: photoUrl
      };

      const { error } = await supabase.from("players").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ display_name: fullName, country, city })
        .eq("id", user.id);

      if (profileError) throw profileError;

      setPreview(payload);
      setPhoto(null);
      setMessage("Player card saved successfully!");
    } catch (err: any) {
      setMessage(err?.message ?? "Could not save your player card. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input label="Full Name" name="full_name" placeholder="Enter your full name" required />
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

        <Input label="Age" name="age" type="number" placeholder="Your age" />

        <label className="block space-y-2 text-sm text-zinc-300">
          <span>Contact Number</span>
          <div className="flex gap-2">
            <span className="flex min-w-16 items-center justify-center rounded-xl border border-white/10 bg-black/30 px-3 text-violet-200">
              {selectedCountry?.dial || "+—"}
            </span>
            <input className={field} name="contact_digits" inputMode="numeric" placeholder="Phone number (digits only)" />
          </div>
          <span className="block text-xs text-zinc-500">Country dialing code is added automatically. Enter only your phone number.</span>
        </label>

        <Input label="In-Game Name" name="in_game_name" placeholder="Free Fire name" required />
        <Input label="Free Fire UID" name="free_fire_uid" placeholder="Your Free Fire UID" />

        <label className="block space-y-2 text-sm text-zinc-300">
          <span>Player Role</span>
          <select name="player_role" className={field}>
            <option value="">Choose role</option>
            {["rusher", "sniper", "support", "igl", "assaulter", "flex"].map(x => (
              <option key={x} value={x}>{x.toUpperCase()}</option>
            ))}
          </select>
        </label>

        <Input label="Experience (years)" name="experience_years" type="number" placeholder="e.g. 2" />

        <div className="sm:col-span-2">
          <Input label="Previous Team (Optional)" name="previous_team" helper="If you haven't played for a team before, you can leave this field blank." />
        </div>

        <label className="block space-y-2 text-sm text-zinc-300 sm:col-span-2">
          <span>Tournament Experience</span>
          <textarea name="tournament_experience" rows={4} className={field} placeholder="Mention tournaments played, placements, achievements, or competitive experience..." />
        </label>

        <Input label="Playing Time" name="playing_time" placeholder="e.g. Evening / 8 PM–11 PM" />
        <Input label="Facebook URL (Optional)" name="facebook_url" placeholder="https://facebook.com/..." helper="If you have one, add it. Otherwise, leave it blank." />

        <div className="sm:col-span-2">
          <Input label="YouTube URL (Optional)" name="youtube_url" placeholder="https://youtube.com/@..." helper="If you have one, add it. Otherwise, leave it blank." />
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
            {busy ? "SAVING..." : "SAVE PLAYER CARD"}
          </button>
        </div>
      </form>

      {preview && (
        <section className="overflow-hidden rounded-2xl border border-violet-500/30 bg-[#100d1b] shadow-xl shadow-violet-950/30">
          <div className="bg-violet-700 px-5 py-4">
            <h2 className="text-xl font-black text-white">PLAYER CARD PREVIEW</h2>
          </div>
          <div className="grid gap-5 p-5 sm:grid-cols-[160px_1fr]">
            <div>
              {preview.photo_url ? (
                <img src={preview.photo_url} alt="Player profile" className="h-40 w-40 rounded-2xl border-2 border-violet-400 object-cover" />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/10 text-sm text-zinc-400">
                  No Photo
                </div>
              )}
            </div>
            <div className="min-w-0 space-y-3">
              <h3 className="text-2xl font-black text-white">{preview.in_game_name}</h3>
              <p className="text-sm text-violet-300">{preview.full_name}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["UID", preview.free_fire_uid],
                  ["Role", preview.player_role?.toUpperCase()],
                  ["Country", preview.country],
                  ["City", preview.city],
                  ["Age", preview.age],
                  ["Experience", `${preview.experience_years ?? 0} years`],
                  ["Previous Team", preview.previous_team],
                  ["Playing Time", preview.playing_time],
                  ["Contact", preview.contact_number],
                  ["Facebook", preview.facebook_url],
                  ["YouTube", preview.youtube_url]
                ].filter(([, value]) => value !== null && value !== undefined && value !== "").map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg bg-white/5 p-3">
                    <p className="text-xs text-zinc-500">{label}</p>
                    <p className="break-words font-semibold text-white">{String(value)}</p>
                  </div>
                ))}
              </div>
              {preview.tournament_experience && (
                <div className="rounded-lg bg-white/5 p-3">
                  <p className="mb-1 text-xs text-zinc-500">Tournament Experience</p>
                  <p className="whitespace-pre-wrap text-sm text-white">{preview.tournament_experience}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export function TeamProfileForm() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const fd = new FormData(e.currentTarget);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in first.");
      setBusy(false);
      return;
    }

    const payload = {
      owner_id: user.id,
      team_name: String(fd.get("team_name")),
      team_tag: String(fd.get("team_tag")).toUpperCase(),
      captain_name: String(fd.get("captain_name") || "") || null,
      country: String(fd.get("country") || "") || null,
      region: String(fd.get("region") || "") || null,
      division: String(fd.get("division") || "") || null,
      team_level: String(fd.get("team_level") || "") || null,
      description: String(fd.get("description") || "") || null,
      contact_method: String(fd.get("contact_method") || "") || null,
      recruitment_status: String(fd.get("recruitment_status") || "open")
    };

    const { error } = await supabase.from("teams").insert(payload);
    setMessage(error ? error.message : "Team created successfully!");
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      <Input label="Team Name" name="team_name" required />
      <Input label="Team Tag (unique)" name="team_tag" required />
      <Input label="Team Captain" name="captain_name" />
      <Input label="Country" name="country" />
      <Input label="Region" name="region" />
      <Input label="Division" name="division" />
      <Input label="Team Level" name="team_level" />
      <Input label="Contact" name="contact_method" />
      <label className="block space-y-2 text-sm text-zinc-300">
        Recruitment Status
        <select name="recruitment_status" className={field}>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </label>
      <label className="block space-y-2 text-sm text-zinc-300 sm:col-span-2">
        Team Description
        <textarea name="description" rows={4} className={field} />
      </label>
      <div className="sm:col-span-2">
        {message && <p role="status" className="mb-3 rounded-xl bg-violet-500/10 p-3 text-sm">{message}</p>}
        <button disabled={busy} className="rounded-xl bg-violet-600 px-6 py-3 font-black disabled:opacity-50">
          {busy ? "SAVING..." : "CREATE TEAM"}
        </button>
      </div>
    </form>
  );
}
