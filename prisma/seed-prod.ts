import { PrismaClient, Role } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🚀 Starting Production Seed...')

  // ---------------------------------------------------------------------------
  // 1. ESSENTIAL SETTINGS (Required for App Logic)
  // ---------------------------------------------------------------------------
  console.log('⚙️  Seeding Default Configuration...')
  await prisma.bakerySettings.createMany({
    data: [
      { settingKey: 'business_hours_open', settingValue: '11:00' },
      { settingKey: 'business_hours_close', settingValue: '23:00' },
      { settingKey: 'off_days', settingValue: '["Sunday"]' },
      { settingKey: 'min_order_time', settingValue: '15' },
    ],
    skipDuplicates: true,
  });

  // ---------------------------------------------------------------------------
  // 2. PRODUCTION ADMIN
  // ---------------------------------------------------------------------------
  // You can override this via environment variable or use the default
  const adminEmail = process.env.PROD_ADMIN_EMAIL || 'admin@dilsebakery.com';
  
  console.log(`👤 Seeding Admin User (${adminEmail})...`)
  
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { 
      role: Role.ADMIN, // Ensure they remain Admin if run again
      emailVerified: true 
    }, 
    create: {
      email: adminEmail,
      name: 'Bakery Owner',
      role: Role.ADMIN,
      phone: '0000000000', // Placeholder
      emailVerified: true,
    },
  })

  console.log('✅ Production Seeding Complete!')
  console.log('------------------------------------------------')
  console.log(`🔐 Admin Login: ${admin.email}`)
  console.log('------------------------------------------------')
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
