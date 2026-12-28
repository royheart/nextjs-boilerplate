"use client";

import type { ScheduleEvent } from "@/lib/db/schema";
import { formatHour, formatTime, timeToMinutes, todayISO } from "@/lib/dates";
import { useEffect, useState } from "react";

const HOUR_HEIGHT = 64;
const DEFAULT_START_HOUR = 7;
const END_HOUR = 24;

type PositionedEvent = ScheduleEvent & { lane: number; lanes: number };

function layoutEvents(events: ScheduleEvent[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
  );
  const result: PositionedEvent[] = [];
  let cluster: PositionedEvent[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;

  const flush = () => {
    cluster.forEach((e) => (e.lanes = laneEnds.length));
    result.push(...cluster);
    cluster = [];
    laneEnds = [];
  };

  for (const event of sorted) {
    const start = timeToMinutes(event.startTime);
    const end = timeToMinutes(event.endTime);
    if (start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(end);
    } else {
      laneEnds[lane] = end;
    }
    cluster.push({ ...event, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, end);
  }
  flush();
  return result;
}

function useNowMinutes(date: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNow(todayISO() === date ? d.getHours() * 60 + d.getMinutes() : null);
    };
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [date]);
  return now;
}

export function DayTimeline({ events, date }: { events: ScheduleEvent[]; date: string }) {
  const nowMinutes = useNowMinutes(date);
  const earliest = events.reduce(
    (min, e) => Math.min(min, Math.floor(timeToMinutes(e.startTime) / 60)),
    DEFAULT_START_HOUR,
  );
  const startHour = Math.max(0, earliest);
  const hours = Array.from({ length: END_HOUR - startHour }, (_, i) => startHour + i);
  const toOffset = (minutes: number) => ((minutes - startHour * 60) / 60) * HOUR_HEIGHT;
  const positioned = layoutEvents(events);

  return (
    <div className="relative flex px-3 py-4 md:px-5">
      <div className="flex w-14 shrink-0 flex-col" aria-hidden="true">
        {hours.map((hour) => (
          <div key={hour} className="relative" style={{ height: HOUR_HEIGHT }}>
            <span className="absolute -top-2 font-mono text-[11px] text-muted-foreground">
              {formatHour(hour)}
            </span>
          </div>
        ))}
      </div>

      <div className="relative flex-1" style={{ height: hours.length * HOUR_HEIGHT }}>
        {hours.map((hour, i) => (
          <div
            key={hour}
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-border"
            style={{ top: i * HOUR_HEIGHT }}
          />
        ))}

        {events.length === 0 && (
          <p className="absolute inset-x-0 top-24 text-center text-sm leading-relaxed text-muted-foreground">
            Nothing planned. Add an event to start shaping your day.
          </p>
        )}

        <ul aria-label="Timeline">
          {positioned.map((event) => {
            const start = timeToMinutes(event.startTime);
            const end = timeToMinutes(event.endTime);
            const height = Math.max(toOffset(end) - toOffset(start), 28);
            const compact = height < 52;
            return (
              <li
                key={event.id}
                className={`absolute overflow-hidden rounded-md border px-3 py-1.5 ${
                  event.completed
                    ? "border-border bg-muted text-muted-foreground"
                    : "border-primary/20 bg-primary-soft text-foreground"
                }`}
                style={{
                  top: toOffset(start) + 1,
                  height: height - 2,
                  left: `calc(${(event.lane / event.lanes) * 100}% + 4px)`,
                  width: `calc(${100 / event.lanes}% - 8px)`,
                }}
              >
                <div className={`flex gap-x-2 ${compact ? "flex-row items-center" : "flex-col"}`}>
                  <p
                    className={`truncate text-sm font-medium ${event.completed ? "line-through" : ""}`}
                  >
                    {event.title}
                  </p>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {formatTime(event.startTime)} – {formatTime(event.endTime)}
                    {!compact && <span className="capitalize"> · {event.category}</span>}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        {nowMinutes !== null && nowMinutes >= startHour * 60 && (
          <div
            className="pointer-events-none absolute inset-x-0 flex items-center"
            style={{ top: toOffset(nowMinutes) }}
          >
            <span className="-ml-1.5 size-3 rounded-full bg-accent" />
            <span className="h-0.5 flex-1 bg-accent" />
            <span className="sr-only">Current time</span>
          </div>
        )}
      </div>
    </div>
  );
}
