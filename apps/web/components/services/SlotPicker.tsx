"use client";

import React, { useState } from "react";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { clsx } from "clsx";
import { addDays, format, isToday, isTomorrow } from "date-fns";

const TIME_SLOTS = [
  "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
  "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM",
];

// Simulate some slots being unavailable
const UNAVAILABLE = new Set(["12:00 PM", "01:00 PM"]);

interface SlotPickerProps {
  selectedDate: string | null;
  selectedSlot: string | null;
  onSelect: (date: string, slot: string) => void;
}

export function SlotPicker({ selectedDate, selectedSlot, onSelect }: SlotPickerProps) {
  const today = new Date();
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const [activeDate, setActiveDate] = useState<Date>(
    selectedDate ? new Date(selectedDate) : today
  );

  const handleDateChange = (date: Date) => {
    setActiveDate(date);
    if (selectedSlot) onSelect(date.toISOString(), selectedSlot);
  };

  const handleSlot = (slot: string) => {
    if (UNAVAILABLE.has(slot)) return;
    onSelect(activeDate.toISOString(), slot);
  };

  return (
    <div className="space-y-4">
      {/* Date Picker */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <CalendarTodayIcon fontSize="small" className="text-accent-indigo" />
          <span className="text-sm font-bold text-text-primary">Select Date</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {dates.map((date) => {
            const isActive = format(activeDate, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");
            return (
              <button
                key={date.toISOString()}
                onClick={() => handleDateChange(date)}
                className={clsx(
                  "flex flex-col items-center py-2 rounded-xl text-xs transition-all",
                  isActive
                    ? "bg-brand-black text-white"
                    : "border border-brand-border text-text-secondary hover:border-brand-black"
                )}
              >
                <span className="font-semibold uppercase" style={{ fontSize: 9 }}>
                  {isToday(date) ? "Today" : isTomorrow(date) ? "Tmrw" : format(date, "EEE")}
                </span>
                <span className="font-extrabold text-base leading-tight">{format(date, "d")}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slots */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <AccessTimeIcon fontSize="small" className="text-accent-indigo" />
          <span className="text-sm font-bold text-text-primary">Select Time</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((slot) => {
            const isUnavailable = UNAVAILABLE.has(slot);
            const isSelected = selectedSlot === slot && !isUnavailable;
            return (
              <button
                key={slot}
                onClick={() => handleSlot(slot)}
                disabled={isUnavailable}
                className={clsx(
                  "py-2 rounded-xl text-xs font-semibold transition-all",
                  isSelected
                    ? "bg-brand-black text-white"
                    : isUnavailable
                    ? "bg-gray-50 text-text-muted line-through cursor-not-allowed"
                    : "border border-brand-border text-text-secondary hover:border-brand-black hover:text-text-primary"
                )}
              >
                {slot}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-text-muted mt-2">
          Crossed-out slots are unavailable. Booking confirmed within 15 minutes.
        </p>
      </div>
    </div>
  );
}
