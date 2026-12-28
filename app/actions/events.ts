"use server";

import { db } from "@/lib/db";
import { scheduleEvents } from "@/lib/db/schema";
import { CATEGORIES, isValidISODate, timeToMinutes } from "@/lib/dates";
import { eq, not } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type EventFormState = {
  error?: string;
  submissionId: number;
  fields?: Record<string, string>;
};

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createEvent(
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const fields = {
    title: readString(formData, "title"),
    notes: readString(formData, "notes"),
    date: readString(formData, "date"),
    startTime: readString(formData, "startTime"),
    endTime: readString(formData, "endTime"),
    category: readString(formData, "category"),
  };
  const fail = (error: string) => ({ error, fields, submissionId: Date.now() });

  if (!fields.title) return fail("Give the event a title.");
  if (fields.title.length > 120) return fail("Title must be 120 characters or fewer.");
  if (fields.notes.length > 500) return fail("Notes must be 500 characters or fewer.");
  if (!isValidISODate(fields.date)) return fail("Choose a valid date.");
  if (!TIME_PATTERN.test(fields.startTime) || !TIME_PATTERN.test(fields.endTime)) {
    return fail("Enter valid start and end times.");
  }
  if (timeToMinutes(fields.endTime) <= timeToMinutes(fields.startTime)) {
    return fail("End time must be after the start time.");
  }
  if (!(CATEGORIES as readonly string[]).includes(fields.category)) {
    return fail("Choose a category.");
  }

  await db.insert(scheduleEvents).values({
    title: fields.title,
    notes: fields.notes || null,
    eventDate: fields.date,
    startTime: fields.startTime,
    endTime: fields.endTime,
    category: fields.category,
  });

  revalidatePath("/");
  return { submissionId: Date.now() };
}

function readId(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid event id");
  return id;
}

export async function toggleEvent(formData: FormData) {
  const id = readId(formData);
  await db
    .update(scheduleEvents)
    .set({ completed: not(scheduleEvents.completed) })
    .where(eq(scheduleEvents.id, id));
  revalidatePath("/");
}

export async function deleteEvent(formData: FormData) {
  const id = readId(formData);
  await db.delete(scheduleEvents).where(eq(scheduleEvents.id, id));
  revalidatePath("/");
}
