"use client";

import { createEvent, type EventFormState } from "@/app/actions/events";
import { CATEGORIES } from "@/lib/dates";
import { Plus } from "lucide-react";
import { useActionState } from "react";

const initialState: EventFormState = { submissionId: 0 };

const inputClass =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
const labelClass = "text-sm font-medium text-foreground";

export function EventForm({ date }: { date: string }) {
  const [state, formAction, pending] = useActionState(createEvent, initialState);
  const fields = state.fields ?? {};

  return (
    <section
      aria-labelledby="new-event-heading"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
    >
      <h2 id="new-event-heading" className="text-base font-semibold">
        New event
      </h2>
      <form key={`${state.submissionId}-${date}`} action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="date" value={date} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className={labelClass}>
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            maxLength={120}
            defaultValue={fields.title}
            placeholder="Morning run"
            className={inputClass}
          />
        </div>

        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="startTime" className={labelClass}>
              Start
            </label>
            <input
              id="startTime"
              name="startTime"
              type="time"
              required
              defaultValue={fields.startTime ?? "09:00"}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="endTime" className={labelClass}>
              End
            </label>
            <input
              id="endTime"
              name="endTime"
              type="time"
              required
              defaultValue={fields.endTime ?? "10:00"}
              className={`${inputClass} font-mono`}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className={`${labelClass} mb-1.5`}>Category</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <label key={category} className="cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value={category}
                  defaultChecked={(fields.category ?? "personal") === category}
                  className="peer sr-only"
                />
                <span className="flex rounded-full border border-border px-3 py-1 text-sm capitalize text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  {category}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="notes" className={labelClass}>
            Notes <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            maxLength={500}
            defaultValue={fields.notes}
            className={`${inputClass} resize-none leading-relaxed`}
          />
        </div>

        {state.error && (
          <p role="alert" className="text-sm font-medium text-accent-foreground">
            <span className="mr-1.5 inline-block size-2 rounded-full bg-accent" aria-hidden="true" />
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        >
          <Plus className="size-4" aria-hidden="true" />
          {pending ? "Adding..." : "Add to schedule"}
        </button>
      </form>
    </section>
  );
}
