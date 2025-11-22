"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Clock, DoorClosed, DoorOpen } from "lucide-react";

interface Props {
  openTime: string;
  closeTime: string;
  isClosedToday: boolean;
}

export function StoreStatusBanner({ openTime, closeTime, isClosedToday }: Props) {
  // Client side time check for visual feedback
  const now = new Date();
  const currentHour = now.getHours();
  const [openH] = openTime.split(":").map(Number);
  const [closeH] = closeTime.split(":").map(Number);
  
  const isOpen = !isClosedToday && currentHour >= openH && currentHour < closeH;

  if (!isOpen) {
    return (
      <Alert variant="destructive" className="mb-6 bg-amber-50 border-amber-200 text-amber-900">
        <DoorClosed className="h-4 w-4 text-amber-900" />
        <AlertTitle>We are currently closed</AlertTitle>
        <AlertDescription>
          You can still place orders for tomorrow! We open at {openTime}.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="mb-6 bg-green-50 border-green-200 text-green-900">
      <DoorOpen className="h-4 w-4 text-green-700" />
      <AlertTitle>We are Open!</AlertTitle>
      <AlertDescription>
        Fresh batches are ready. Ordering closes at {closeTime}.
      </AlertDescription>
    </Alert>
  );
}
