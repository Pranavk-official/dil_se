"use client";

import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addDays, format, setHours, setMinutes, isAfter, isBefore, startOfToday } from "date-fns";

interface TimePickerProps {
  onTimeSelect: (isoString: string) => void;
}

export function BakeryTimePicker({ onTimeSelect }: TimePickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Date[]>([]);

  useEffect(() => {
    // Logic: Check if currently past 11 PM
    const now = new Date();
    const currentHour = now.getHours();
    const closingHour = 23; // 11 PM
    
    let targetDate = startOfToday();
    
    // If it's late, force start from tomorrow
    if (currentHour >= closingHour) {
      targetDate = addDays(now, 1);
    }
    
    setSelectedDate(targetDate);
    generateSlots(targetDate);
  }, []);

  const generateSlots = (baseDate: Date) => {
    const slots: Date[] = [];
    const openTime = setMinutes(setHours(baseDate, 11), 0); // 11:00 AM
    const closeTime = setMinutes(setHours(baseDate, 23), 0); // 11:00 PM
    
    const now = new Date();
    // Buffer: Orders must be at least 30 mins from now
    const earliestPossible = new Date(now.getTime() + 30 * 60000);

    let currentTime = openTime;
    while (isBefore(currentTime, closeTime)) {
      // Only add slot if it is in the future (with buffer)
      if (isAfter(currentTime, earliestPossible)) {
        slots.push(new Date(currentTime));
      }
      currentTime = new Date(currentTime.getTime() + 30 * 60000); // 30 min intervals
    }
    setAvailableSlots(slots);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Pickup Time</label>
      <Select onValueChange={(val) => onTimeSelect(val)}>
        <SelectTrigger>
          <SelectValue placeholder="Select a pickup time" />
        </SelectTrigger>
        <SelectContent>
          {availableSlots.length === 0 ? (
            <div className="p-2 text-sm text-muted-foreground">No slots available today (Shop Closed)</div>
          ) : (
            availableSlots.map((slot) => (
              <SelectItem key={slot.toISOString()} value={slot.toISOString()}>
                {format(slot, "MMM d - h:mm a")}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {availableSlots.length === 0 && (
        <p className="text-xs text-red-500">
          We are closed or closing soon. Please check back tomorrow at 11 AM.
        </p>
      )}
    </div>
  );
}
