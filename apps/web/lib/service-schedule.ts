export const TIME_WINDOWS = [
  {
    id: "Morning",
    slotValue: "08:00 AM",
    rangeLabel: "08:00 AM - 10:00 AM",
    startHour24: 8,
    recommended: false,
  },
  {
    id: "Noon",
    slotValue: "10:00 AM",
    rangeLabel: "10:00 AM - 12:00 PM",
    startHour24: 10,
    recommended: true,
  },
  {
    id: "Afternoon",
    slotValue: "02:00 PM",
    rangeLabel: "02:00 PM - 04:00 PM",
    startHour24: 14,
    recommended: false,
  },
  {
    id: "Evening",
    slotValue: "05:00 PM",
    rangeLabel: "05:00 PM - 07:00 PM",
    startHour24: 17,
    recommended: false,
  },
] as const;

// Service days follow Prayagraj (IST, UTC+05:30), regardless of browser or server zone.
export function serviceClock(now = Date.now()) {
  const ist = new Date(now + 330 * 60_000);
  return { today: ist.toISOString().slice(0, 10), hour: ist.getUTCHours() };
}

export function validWindow(date: string, slot: string, now = Date.now()) {
  const window = TIME_WINDOWS.find((w) => w.rangeLabel === slot || w.slotValue === slot);
  const { today, hour } = serviceClock(now);
  const day = Date.parse(date + "T00:00:00Z");
  const delta = (day - Date.parse(today + "T00:00:00Z")) / 86_400_000;
  return !!window && Number.isFinite(day) && new Date(day).toISOString().slice(0, 10) === date &&
    delta >= 0 && delta < 7 && (delta > 0 || hour < window.startHour24);
}

export function validSchedule(value: string, now = Date.now()) {
  if (value[10] === " ") return validWindow(value.slice(0, 10), value.slice(11), now);
  // Android sends an ISO instant with an explicit offset.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return false;
  const day = Date.parse(value.slice(0, 10) + "T00:00:00Z");
  const timestamp = Date.parse(value);
  return Number.isFinite(day) && new Date(day).toISOString().slice(0, 10) === value.slice(0, 10)
    && timestamp > now && serviceClock(timestamp).today <= serviceClock(now + 6 * 86_400_000).today;
}
