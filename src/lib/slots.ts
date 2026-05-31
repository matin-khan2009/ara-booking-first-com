import type { WorkingHours } from "@/generated/prisma/client";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function generateAvailableSlots(
  workingHour: WorkingHours | null | undefined,
  slotDuration: number,
  bookedTimes: string[],
  partialDayOff?: { start: string; end: string } | null
): string[] {
  if (!workingHour || workingHour.isClosed) return [];

  const start = timeToMinutes(workingHour.startTime);
  const end = timeToMinutes(workingHour.endTime);
  const breakStart = workingHour.breakStart
    ? timeToMinutes(workingHour.breakStart)
    : null;
  const breakEnd = workingHour.breakEnd
    ? timeToMinutes(workingHour.breakEnd)
    : null;

  const offStart = partialDayOff ? timeToMinutes(partialDayOff.start) : null;
  const offEnd = partialDayOff ? timeToMinutes(partialDayOff.end) : null;

  const slots: string[] = [];
  const booked = new Set(bookedTimes);

  for (let t = start; t + slotDuration <= end; t += slotDuration) {
    const slotEnd = t + slotDuration;

    if (breakStart !== null && breakEnd !== null) {
      if (t < breakEnd && slotEnd > breakStart) continue;
    }

    if (offStart !== null && offEnd !== null) {
      if (t < offEnd && slotEnd > offStart) continue;
    }

    const timeStr = minutesToTime(t);
    if (!booked.has(timeStr)) {
      slots.push(timeStr);
    }
  }

  return slots;
}

export function isSlotAvailable(
  time: string,
  bookedTimes: string[]
): boolean {
  return !bookedTimes.includes(time);
}
