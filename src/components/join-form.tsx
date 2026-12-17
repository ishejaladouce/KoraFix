"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { applyAsFundi } from "@/lib/actions/applications";
import { AREAS } from "@/lib/types";
import { EXPERIENCE, SKILLS } from "@/lib/validation";

const field =
  "mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-ink/50";

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-full px-4 py-2 text-sm transition-colors ${
        selected
          ? "bg-ink text-white"
          : "border border-ink/15 text-ink/70 hover:border-ink/40 hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}

export function JoinForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [workType, setWorkType] = useState<"SOLO" | "TEAM">("SOLO");
  const [teamSize, setTeamSize] = useState("");
  const [cooperative, setCooperative] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  if (done) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="mt-4 text-2xl">Application received</h2>
        <p className="mt-2 text-ink/70">
          Thank you, {name.split(" ")[0]}. The KoFi team will call you within 3 working
          days to check your ID and skills.
        </p>
      </div>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 3) return setError("Enter your full name.");
    if (!/^7[2389]\d{7}$/.test(phone.replace(/\s+/g, "").replace(/^0/, "")))
      return setError("Enter a valid MTN or Airtel number, like 788 123 456.");
    if (skills.length === 0) return setError("Choose at least one skill.");
    if (areas.length === 0) return setError("Choose at least one area where you work.");
    if (!experience) return setError("Choose your experience.");
    if (workType === "TEAM" && !(Number(teamSize) >= 2))
      return setError("Enter your team size (2 or more).");

    startSaving(async () => {
      const result = await applyAsFundi({
        name,
        phone,
        skills,
        areas,
        experience,
        workType,
        teamSize: workType === "TEAM" ? Number(teamSize) : undefined,
        cooperative,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(true);
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-6 rounded-3xl border border-ink/10 bg-white p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Full name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-medium">
            Phone number
          </label>
          <div className="mt-2 flex items-center rounded-2xl border border-ink/15 focus-within:border-ink/50">
            <span className="border-r border-ink/10 px-4 py-3 text-ink/60">+250</span>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="788 123 456"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none"
            />
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Your skills</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.map((skill) => (
            <Chip
              key={skill}
              label={skill}
              selected={skills.includes(skill)}
              onClick={() => setSkills(toggle(skills, skill))}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Areas where you can work</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {AREAS.map((area) => (
            <Chip
              key={area}
              label={area}
              selected={areas.includes(area)}
              onClick={() => setAreas(toggle(areas, area))}
            />
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="experience" className="text-sm font-medium">
          Experience
        </label>
        <select
          id="experience"
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          className={field}
        >
          <option value="">Choose one</option>
          {EXPERIENCE.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">How do you work?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            { value: "SOLO", label: "Alone" },
            { value: "TEAM", label: "With a team" },
          ].map((item) => (
            <label
              key={item.value}
              className={`cursor-pointer rounded-2xl border px-4 py-3 text-center text-sm font-medium transition-colors ${
                workType === item.value
                  ? "border-ink bg-ink text-white"
                  : "border-ink/15 hover:border-ink/40"
              }`}
            >
              <input
                type="radio"
                name="workType"
                value={item.value}
                checked={workType === item.value}
                onChange={() => setWorkType(item.value as "SOLO" | "TEAM")}
                className="sr-only"
              />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>

      {workType === "TEAM" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="teamSize" className="text-sm font-medium">
              Team size
            </label>
            <input
              id="teamSize"
              type="number"
              min={2}
              max={50}
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="cooperative" className="text-sm font-medium">
              Cooperative <span className="font-normal text-ink/50">(optional)</span>
            </label>
            <input
              id="cooperative"
              value={cooperative}
              onChange={(e) => setCooperative(e.target.value)}
              className={field}
            />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85 disabled:opacity-60"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Send application
      </button>
    </form>
  );
}