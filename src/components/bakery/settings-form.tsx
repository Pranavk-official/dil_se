"use client";

import { updateSettingsAction } from "@/actions/settings-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

interface SettingsProps {
  defaultValues: {
    openTime: string;
    closeTime: string;
    offDays: string;
    minOrderTime: string;
  }
}

export function SettingsForm({ defaultValues }: SettingsProps) {
  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const result = await updateSettingsAction(formData);
      if (!result.success) throw new Error(result.message);
      return result;
    },
    onSuccess: (data) => toast.success(data.message),
    onError: (err) => toast.error(err.message)
  });

  return (
    <form action={(fd) => mutate(fd)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Open Time (HH:MM)</label>
          <Input name="business_hours_open" defaultValue={defaultValues.openTime} />
        </div>
        <div>
          <label className="text-sm font-medium">Close Time (HH:MM)</label>
          <Input name="business_hours_close" defaultValue={defaultValues.closeTime} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Off Days (JSON Array)</label>
        <Input name="off_days" defaultValue={defaultValues.offDays} placeholder='["Sunday"]' />
      </div>
      <div>
        <label className="text-sm font-medium">Min Prep Buffer (Minutes)</label>
        <Input name="min_order_time" defaultValue={defaultValues.minOrderTime} />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  );
}
