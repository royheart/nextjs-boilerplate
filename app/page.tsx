import { AgendaList } from "@/components/schedule/agenda-list";
import { DayTimeline } from "@/components/schedule/day-timeline";
import { EventForm } from "@/components/schedule/event-form";
import { WeekHeader } from "@/components/schedule/week-header";
import { formatDate, isValidISODate, todayISO, weekDays } from "@/lib/dates";
import { getEventsBetween } from "@/lib/events";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const today = todayISO();
  const selected = isValidISODate(date) ? date : today;
  const week = weekDays(selected);
  const weekEvents = await getEventsBetween(week[0], week[6]);
  const dayEvents = weekEvents.filter((event) => event.eventDate === selected);

  const countsByDay = Object.fromEntries(
    week.map((day) => [day, weekEvents.filter((e) => e.eventDate === day).length]),
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-8">
      <WeekHeader week={week} selected={selected} today={today} counts={countsByDay} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section
          aria-labelledby="day-heading"
          className="flex min-w-0 flex-1 flex-col rounded-lg border border-border bg-card"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
            <h2 id="day-heading" className="text-lg font-semibold text-balance">
              {formatDate(selected, { weekday: "long", month: "long", day: "numeric" })}
            </h2>
            <p className="font-mono text-sm text-muted-foreground">
              {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
            </p>
          </div>
          <DayTimeline events={dayEvents} date={selected} />
        </section>

        <aside className="flex w-full flex-col gap-6 lg:w-96 lg:shrink-0">
          <EventForm date={selected} />
          <AgendaList events={dayEvents} />
        </aside>
      </div>
    </main>
  );
}
