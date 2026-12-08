"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ImagePlus, X } from "lucide-react";

const jobTypes = ["Plumbing", "Electrical", "Painting", "Tiling", "Roofing", "Other"];
const timings = ["As soon as possible", "This week", "I'm flexible"];
const MAX_PHOTOS = 5;

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

const chipClass = (selected: boolean) =>
  `rounded-full px-4 py-2 text-sm transition-colors ${
    selected
      ? "bg-ink text-cream"
      : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
  }`;

type Photo = { url: string; name: string };

export function QuoteForm() {
  const [jobType, setJobType] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [area, setArea] = useState("");
  const [timing, setTiming] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function addPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const room = MAX_PHOTOS - photos.length;
    const added = files.slice(0, room).map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    setPhotos([...photos, ...added]);
    event.target.value = "";
  }

  function removePhoto(url: string) {
    URL.revokeObjectURL(url);
    setPhotos(photos.filter((photo) => photo.url !== url));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!jobType) {
      setError("Choose the type of job.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Describe the job in a few more words.");
      return;
    }
    if (area.trim().length < 2) {
      setError("Tell us your area, like Kimironko.");
      return;
    }
    if (!timing) {
      setError("Tell us when you need it done.");
      return;
    }

    setError("");
    // TODO (backend): save the request, upload photos, notify fundis
    setDone(true);
  }

  if (done) {
    return (
      <div className="mt-10 max-w-xl rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 text-3xl">Request sent</h2>
        <p className="mt-2 text-sm text-ink/60">
          Verified fundis will send you their offers. We will let you know by
          SMS.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-10 max-w-xl rounded-2xl bg-white/60 p-6 sm:p-8"
    >
      <p className="text-sm font-medium">Type of job</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {jobTypes.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setJobType(type)}
            className={chipClass(jobType === type)}
          >
            {type}
          </button>
        ))}
      </div>

      <label htmlFor="description" className="mt-8 block text-sm font-medium">
        Describe the job
      </label>
      <textarea
        id="description"
        rows={4}
        placeholder="e.g. Repaint the living room and two bedrooms. The walls have some cracks."
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        className={`${inputClass} resize-none`}
      />

      <p className="mt-8 text-sm font-medium">
        Photos <span className="text-ink/40">(optional, up to {MAX_PHOTOS})</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        {photos.map((photo) => (
          <div key={photo.url} className="relative h-20 w-20 overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={photo.name} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removePhoto(photo.url)}
              aria-label={`Remove ${photo.name}`}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-cream"
            >
              <X size={12} strokeWidth={1.5} />
            </button>
          </div>
        ))}

        {photos.length < MAX_PHOTOS && (
          <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink/25 text-ink/50 transition-colors hover:border-ink hover:text-ink">
            <ImagePlus size={18} strokeWidth={1.5} />
            <span className="text-[11px]">Add</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={addPhotos}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <label htmlFor="quote-area" className="mt-8 block text-sm font-medium">
        Area
      </label>
      <input
        id="quote-area"
        type="text"
        placeholder="e.g. Kimironko"
        value={area}
        onChange={(event) => setArea(event.target.value)}
        className={inputClass}
      />

      <p className="mt-8 text-sm font-medium">When do you need it?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {timings.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTiming(item)}
            className={chipClass(timing === item)}
          >
            {item}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        className="mt-8 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
      >
        Send request
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">
        Free to ask. You choose the offer you like.
      </p>
    </form>
  );
}