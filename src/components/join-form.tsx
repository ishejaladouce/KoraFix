"use client";

import { useState } from "react";
import { PhoneInput } from "@/components/phone-input";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormError, chipClass, choiceClass, inputClass } from "@/components/ui/form";
import { SuccessPanel, panelClass } from "@/components/ui/panel";
import { useAction } from "@/components/use-action";
import { applyAsFundi } from "@/lib/actions/applications";
import { firstName } from "@/lib/format";
import { AREAS } from "@/lib/types";
import { EXPERIENCE, SKILLS, toRwandaPhone } from "@/lib/validation";
import { useT } from "@/i18n/client";

/** Choose several from a list */
export function ChipPicker({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const t = useT();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">
        {legend} <span className="font-normal text-fg/65">{t("(choose one or more)")}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((item) => {
          const active = value.includes(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? value.filter((other) => other !== item) : [...value, item])}
              className={chipClass(active)}
            >
              {t.say(item)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function JoinForm() {
  const t = useT();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [workType, setWorkType] = useState<"SOLO" | "TEAM">("SOLO");
  const [teamSize, setTeamSize] = useState("");
  const [cooperative, setCooperative] = useState("");
  const [done, setDone] = useState(false);
  const { pending, error, setError, run } = useAction();

  if (done) {
    return (
      <SuccessPanel title={t("Application received")} actions={<ButtonLink href="/">{t("Back to home")}</ButtonLink>}>
        <p>
          {t("Thank you, {}. We will call you within 3 working days to check your ID and skills. After that, log in with this phone number to see job offers.", firstName(name))}
        </p>
      </SuccessPanel>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const team = workType === "TEAM";
    if (name.trim().length < 3) return setError("Enter your full name.");
    if (!toRwandaPhone(phone)) return setError("Enter a valid MTN or Airtel number, like 788 123 456.");
    if (skills.length === 0) return setError("Choose at least one skill.");
    if (areas.length === 0) return setError("Choose at least one area where you work.");
    if (!experience) return setError("Choose your experience.");
    if (team && !(Number(teamSize) >= 2)) return setError("Enter your team size (2 or more).");

    run(
      () =>
        applyAsFundi({
          name,
          phone,
          skills,
          areas,
          experience,
          workType,
          teamSize: team ? Number(teamSize) : undefined,
          cooperative: team ? cooperative : undefined,
        }),
      () => setDone(true),
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${panelClass} grid gap-6`}>
      <h2 className="text-2xl">{t("Apply in 2 minutes")}</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label={t("Full name")}>
          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className={inputClass}
          />
        </Field>
        <Field id="phone" label={t("Phone number")}>
          <PhoneInput id="phone" value={phone} onChange={setPhone} />
        </Field>
      </div>
      <ChipPicker legend={t("Your skills")} options={SKILLS} value={skills} onChange={setSkills} />
      <ChipPicker legend={t("Where you work")} options={AREAS} value={areas} onChange={setAreas} />
      <Field id="experience" label={t("Experience")}>
        <select
          id="experience"
          value={experience}
          onChange={(event) => setExperience(event.target.value)}
          className={inputClass}
        >
          <option value="">{t("Choose one")}</option>
          {EXPERIENCE.map((item) => (
            <option key={item} value={item}>{t.say(item)}</option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("How do you work?")}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["SOLO", "TEAM"] as const).map((item) => (
            <label key={item} className={`${choiceClass(workType === item)} px-4 py-3 text-sm font-medium`}>
              <input
                type="radio"
                name="workType"
                value={item}
                checked={workType === item}
                onChange={() => setWorkType(item)}
                className="sr-only"
              />
              {item === "SOLO" ? t("Alone") : t("With a team")}
            </label>
          ))}
        </div>
      </fieldset>
      {workType === "TEAM" && (
        <div className="grid animate-pop gap-6 sm:grid-cols-2">
          <Field id="teamSize" label={t("People in your team")}>
            <input
              id="teamSize"
              inputMode="numeric"
              value={teamSize}
              onChange={(event) => setTeamSize(event.target.value.replace(/\D/g, "").slice(0, 2))}
              className={inputClass}
            />
          </Field>
          <Field id="cooperative" label={t("Cooperative")} optional>
            <input
              id="cooperative"
              maxLength={80}
              value={cooperative}
              onChange={(event) => setCooperative(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      )}
      <FormError>{error}</FormError>
      <Button type="submit" pending={pending}>
        {t("Send application")}
      </Button>
    </form>
  );
}
