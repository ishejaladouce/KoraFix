"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const skills = ["Plumbing", "Electrical", "Painting", "Tiling", "Roofing", "Masonry", "Carpentry"];
const experienceLevels = ["Less than 1 year", "1–3 years", "3–5 years", "5+ years"];
const workTypes = ["I work alone", "I lead a team"];

// MTN (78, 79) and Airtel (72, 73) numbers, without +250 or 0
const RWANDA_PHONE = /^7[2389]\d{7}$/;

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

const chipClass = (selected: boolean) =>
  `rounded-full px-4 py-2 text-sm transition-colors ${
    selected
      ? "bg-ink text-cream"
      : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
  }`;

export function JoinForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [chosenSkills, setChosenSkills] = useState<string[]>([]);
  const [area, setArea] = useState("");
  const [experience, setExperience] = useState("");
  const [workType, setWorkType] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function toggleSkill(skill: string) {
    setChosenSkills(
      chosenSkills.includes(skill)
        ? chosenSkills.filter((item) => item !== skill)
        : [...chosenSkills, skill],
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = phone.replace(/\D/g, "").replace(/^(250|0)/, "");

    if (name.trim().length < 3) {
      setError("Enter your full name.");
      return;
    }
    if (!RWANDA_PHONE.test(number)) {
      setError("Enter a valid MTN or Airtel number, like 78 123 4567.");
      return;
    }
    if (chosenSkills.length === 0) {
      setError("Choose at least one skill.");
      return;
    }
    if (area.trim().length < 2) {
      setError("Tell us where you work, like Kicukiro.");
      return;
    }
    if (!experience) {
      setError("Choose your years of experience.");
      return;
    }
    if (!workType) {
      setError("Tell us if you work alone or lead a team.");
      return;
    }

    setError("");
    // TODO (backend): save the application for the KoFi team to review
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 text-3xl">Thank you, {name.split(" ")[0]}</h2>
        <p className="mt-2 text-sm text-ink/60">
          Our team will call you to check your details and invite you to a
          short meeting.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-2xl bg-white/60 p-6 sm:p-8">
      <h2 className="text-3xl">Apply to join</h2>

      <label htmlFor="name" className="mt-8 block text-sm font-medium">
        Full name
      </label>
      <input
        id="name"
        type="text"
        autoComplete="name"
        placeholder="e.g. Jean Bosco Habimana"
        value={name}
        onChange={(event) => setName(event.target.value)}
        className={inputClass}
      />

      <label htmlFor="join-phone" className="mt-6 block text-sm font-medium">
        Phone number
      </label>
      <div className="mt-2 flex items-center rounded-xl border border-ink/15 bg-white/60 focus-within:border-ink">
        <span className="border-r border-ink/10 px-4 text-sm text-ink/60">+250</span>
        <input
          id="join-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="78 123 4567"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-ink/30"
        />
      </div>

      <p className="mt-6 text-sm font-medium">
        Skills <span className="text-ink/40">(choose all that apply)</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => toggleSkill(skill)}
            className={chipClass(chosenSkills.includes(skill))}
          >
            {skill}
          </button>
        ))}
      </div>

      <label htmlFor="join-area" className="mt-6 block text-sm font-medium">
        Where do you work?
      </label>
      <input
        id="join-area"
        type="text"
        placeholder="e.g. Kicukiro, Remera"
        value={area}
        onChange={(event) => setArea(event.target.value)}
        className={inputClass}
      />

      <p className="mt-6 text-sm font-medium">Experience</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {experienceLevels.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setExperience(level)}
            className={chipClass(experience === level)}
          >
            {level}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm font-medium">How do you work?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {workTypes.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setWorkType(type)}
            className={chipClass(workType === type)}
          >
            {type}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        className="mt-8 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
      >
        Send application
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">
        No smartphone? Call us and we will help you apply.
      </p>
    </form>
  );
}