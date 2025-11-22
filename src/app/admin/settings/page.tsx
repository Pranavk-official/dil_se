import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/bakery/settings-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await prisma.bakerySettings.findMany();
  const getVal = (key: string) => settings.find(s => s.settingKey === key)?.settingValue || "";

  const defaultValues = {
    openTime: getVal('business_hours_open'),
    closeTime: getVal('business_hours_close'),
    offDays: getVal('off_days'),
    minOrderTime: getVal('min_order_time'),
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-4">Bakery Configuration</h2>
      <Card>
        <CardHeader><CardTitle>Business Rules</CardTitle></CardHeader>
        <CardContent>
          <SettingsForm defaultValues={defaultValues} />
        </CardContent>
      </Card>
    </div>
  );
}
