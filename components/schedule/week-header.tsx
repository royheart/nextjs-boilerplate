import { addDays, formatDate } from "@/lib/dates";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type WeekHeaderProps = {
  week: string[];
  selected: string;
  today: string;
  counts: Record<string, number>;
};

export function WeekHeader({ week, selected, today, counts }: WeekHeaderProps) {
  const navButton =
    "flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            My schedule
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {formatDate(selected, { month: "long", year: "numeric" })}
          </h1>
        </div>
        <nav aria-label="Week navigation" className="flex items-center gap-2">
          <Link href={`/?date=${addDays(selected, -7)}`} className={navButton} aria-label="Previous week">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href={`/?date=${today}`}
            className="flex h-9 items-center rounded-md border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Today
          </Link>
          <Link href={`/?date=${addDays(selected, 7)}`} className={navButton} aria-label="Next week">
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>

      <ol className="grid grid-cols-7 gap-1.5 md:gap-2">
        {week.map((day) => {
          const isSelected = day === selected;
          const isToday = day === today;
          const count = counts[day] ?? 0;
          return (
            <li key={day}>
              <Link
                href={`/?date=${day}`}
                aria-current={isSelected ? "date" : undefined}
                aria-label={`${formatDate(day, { weekday: "long", month: "long", day: "numeric" })}, ${count} ${count === 1 ? "event" : "events"}`}
                className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                <span
                  className={`font-mono text-xs uppercase ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}`}
                >
                  {formatDate(day, { weekday: "short" })}
                </span>
                <span className="text-xl font-semibold leading-none md:text-2xl">
                  {formatDate(day, { day: "numeric" })}
                </span>
                <span className="flex h-1.5 items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: Math.min(count, 4) }, (_, i) => (
                    <span
                      key={i}
                      className={`size-1.5 rounded-full ${isSelected ? "bg-primary-foreground" : "bg-primary"}`}
                    />
                  ))}
                </span>
                {isToday && (
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${isSelected ? "text-primary-foreground" : "text-accent"}`}
                  >
                    Today
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </header>
  );
}
