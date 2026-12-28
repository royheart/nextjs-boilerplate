import { deleteEvent, toggleEvent } from "@/app/actions/events";
import type { ScheduleEvent } from "@/lib/db/schema";
import { formatTime } from "@/lib/dates";
import { Check, Trash2 } from "lucide-react";

export function AgendaList({ events }: { events: ScheduleEvent[] }) {
  const done = events.filter((e) => e.completed).length;
  const progress = events.length ? Math.round((done / events.length) * 100) : 0;

  return (
    <section
      aria-labelledby="agenda-heading"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 id="agenda-heading" className="text-base font-semibold">
            Agenda
          </h2>
          <p className="font-mono text-sm text-muted-foreground">
            {done}/{events.length} done
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Completed events"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {events.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">No events for this day yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {events.map((event) => (
            <li key={event.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <form action={toggleEvent}>
                <input type="hidden" name="id" value={event.id} />
                <button
                  type="submit"
                  aria-label={event.completed ? `Mark "${event.title}" as not done` : `Mark "${event.title}" as done`}
                  aria-pressed={event.completed}
                  className={`mt-0.5 flex size-5 items-center justify-center rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    event.completed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:border-primary"
                  }`}
                >
                  {event.completed && <Check className="size-3.5" aria-hidden="true" />}
                </button>
              </form>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p
                  className={`text-sm font-medium ${event.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                >
                  {event.title}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {formatTime(event.startTime)} – {formatTime(event.endTime)}
                  <span className="capitalize"> · {event.category}</span>
                </p>
                {event.notes && (
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{event.notes}</p>
                )}
              </div>

              <form action={deleteEvent}>
                <input type="hidden" name="id" value={event.id} />
                <button
                  type="submit"
                  aria-label={`Delete "${event.title}"`}
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
