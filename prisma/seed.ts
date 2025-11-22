import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  await prisma.bakerySettings.createMany({
    data: [
      { settingKey: 'business_hours_open', settingValue: '11:00' },
      { settingKey: 'business_hours_close', settingValue: '23:00' },
      { settingKey: 'off_days', settingValue: '["Sunday"]' },
      { settingKey: 'min_order_time', settingValue: '15' },
    ],
    skipDuplicates: true,
  });
  console.log("✅ Seeding complete.")
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
