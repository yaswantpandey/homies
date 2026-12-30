"use client";

import React, { useMemo, useEffect } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { clsx } from "clsx";

import { TIME_WINDOWS, serviceClock, validWindow } from "@/lib/service-schedule";

interface SlotPickerProps {
  selectedDate: string | null;
  selectedSlot: string | null;
  onSelect: (date: string, slot: string) => void;
}

export function SlotPicker({
  selectedDate,
  selectedSlot,
  onSelect,
}: SlotPickerProps) {
  const [now, setNow] = React.useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const { today: todayIso, hour: currentHour } = serviceClock(now);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = new Date(todayIso + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + i);
    return {
      iso: date.toISOString().slice(0, 10),
      primaryLabel: date.toLocaleDateString("en-IN", {
        timeZone: "UTC", weekday: "short", day: "numeric", month: "short",
      }),
      isToday: i === 0,
    };
  }), [todayIso]);
  const isTodaySelected = selectedDate === todayIso;
  const firstToday = TIME_WINDOWS.find((w) => currentHour < w.startHour24);

  useEffect(() => {
    if (selectedDate && selectedSlot && validWindow(selectedDate, selectedSlot, now)) return;
    onSelect(firstToday ? todayIso : days[1].iso, (firstToday ?? TIME_WINDOWS[1]).rangeLabel);
  }, [selectedDate, selectedSlot, now, todayIso, days, firstToday, onSelect]);

  const handleDateClick = (iso: string) => {
    const isNowToday = iso === todayIso;
    const currentWin = TIME_WINDOWS.find(
      (w) => w.slotValue === selectedSlot || w.rangeLabel === selectedSlot
    );
    const keepCurrent =
      currentWin && (!isNowToday || currentHour < currentWin.startHour24);
    const nextWin =
      keepCurrent
        ? currentWin.rangeLabel
        : TIME_WINDOWS.find((w) => !isNowToday || currentHour < w.startHour24)
            ?.rangeLabel ?? TIME_WINDOWS[1].rangeLabel;
    onSelect(iso, nextWin);
  };

  return (
    <div className="space-y-5">
      {/* Horizontal Date Strip matching Screen 4 */}
      <div>
        <p className="text-xs font-bold text-ink-secondary mb-2.5">Date:</p>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {days.map((d) => {
            const active = selectedDate === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                disabled={d.isToday && !firstToday}
                onClick={() => handleDateClick(d.iso)}
                className={clsx(
                  "disabled:opacity-40 disabled:cursor-not-allowed shrink-0 px-3.5 py-2.5 rounded-xl border text-center transition-all min-w-[106px] min-h-[54px] flex flex-col items-center justify-center",
                  active
                    ? "border-primary bg-primary-tint text-ink shadow-xs"
                    : "border-line bg-surface text-ink hover:border-primary/40"
                )}
              >
                <span
                  className={clsx(
                    "text-xs font-bold whitespace-nowrap",
                    active ? "text-primary" : "text-ink"
                  )}
                >
                  {d.primaryLabel}
                </span>
                {d.isToday && (
                  <span className="text-[10px] font-semibold text-ink-secondary mt-0.5">
                    (Today)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Time Windows matching Screen 4 */}
      <div>
        <p className="text-xs font-bold text-ink-secondary mb-2.5">
          Select Arrival Window:
        </p>
        <div className="space-y-2.5">
          {TIME_WINDOWS.map((win) => {
            const isPastToday = isTodaySelected && currentHour >= win.startHour24;
            const active =
              !isPastToday &&
              (selectedSlot === win.slotValue || selectedSlot === win.rangeLabel);

            return (
              <button
                key={win.id}
                type="button"
                disabled={isPastToday}
                onClick={() => onSelect(selectedDate ?? todayIso, win.rangeLabel)}
                className={clsx(
                  "w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3",
                  isPastToday
                    ? "bg-elevated/40 border-line/60 opacity-50 cursor-not-allowed"
                    : active
                    ? "bg-primary-tint/70 border-primary ring-1 ring-primary/30"
                    : "bg-surface border-line hover:border-primary/40"
                )}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink-secondary">
                      {win.id}
                    </span>
                    {win.recommended && !isPastToday && (
                      <span className="px-2 py-0.5 rounded-full bg-primary-cta/15 text-primary text-[10px] font-bold">
                        Recommended
                      </span>
                    )}
                    {isPastToday && (
                      <span className="text-[10px] font-semibold text-ink-secondary">
                        Window passed
                      </span>
                    )}
                  </div>
                  <p
                    className={clsx(
                      "text-sm sm:text-base font-bold mt-1",
                      active ? "text-primary" : "text-ink"
                    )}
                  >
                    {win.rangeLabel}
                  </p>
                </div>

                {active && (
                  <CheckCircleIcon
                    className="text-primary shrink-0"
                    style={{ fontSize: 22 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
