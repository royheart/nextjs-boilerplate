import { db } from "@/lib/db";
import { scheduleEvents } from "@/lib/db/schema";
import { and, asc, gte, lte } from "drizzle-orm";

export async function getEventsBetween(start: string, end: string) {
  return db
    .select()
    .from(scheduleEvents)
    .where(and(gte(scheduleEvents.eventDate, start), lte(scheduleEvents.eventDate, end)))
    .orderBy(asc(scheduleEvents.eventDate), asc(scheduleEvents.startTime));
}
