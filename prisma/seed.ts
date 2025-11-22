import { prisma } from '@/lib/prisma'
import { Role } from '../generated/prisma';

async function main() {
  console.log('🚀 Starting Database Seed...')

  // ---------------------------------------------------------------------------
  // 1. BAKERY SETTINGS
  // ---------------------------------------------------------------------------
  console.log('⚙️  Seeding Settings...')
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
  // 2. USERS (Admin + 5 Demo Users)
  // ---------------------------------------------------------------------------
  console.log('👥 Seeding Users...')

  // Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dilsebakery.com' },
    update: {},
    create: {
      email: 'admin@dilsebakery.com',
      name: 'Bakery Admin',
      role: Role.ADMIN,
      phone: '9999999999',
      emailVerified: true,
    },
  })
  console.log(`   - Created Admin: ${admin.email}`)

  // Demo Users
  const demoUsers = [
    { email: 'alice@example.com', name: 'Alice Baker' },
    { email: 'bob@example.com', name: 'Bob Dough' },
    { email: 'charlie@example.com', name: 'Charlie Cake' },
    { email: 'diana@example.com', name: 'Diana Pastry' },
    { email: 'eve@example.com', name: 'Eve Muffin' },
  ]

  for (const u of demoUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        role: Role.USER,
        phone: '5550001234',
        emailVerified: true,
      },
    })
  }
  console.log(`   - Created ${demoUsers.length} Demo Users`)

  // ---------------------------------------------------------------------------
  // 3. CATEGORIES
  // ---------------------------------------------------------------------------
  console.log('🏷️  Seeding Categories...')

  const categories = [
    { name: 'Breads', slug: 'breads', icon: '🥖', displayOrder: 1 },
    { name: 'Cakes', slug: 'cakes', icon: '🎂', displayOrder: 2 },
    { name: 'Pastries', slug: 'pastries', icon: '🥐', displayOrder: 3 },
    { name: 'Cookies', slug: 'cookies', icon: '🍪', displayOrder: 4 },
    { name: 'Beverages', slug: 'beverages', icon: '☕', displayOrder: 5 },
  ]

  // We map creating categories to a promise array to execute them
  // We also store the created objects to link products later
  const catMap: Record<string, string> = {}

  for (const c of categories) {
    const cat = await prisma.productCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    })
    catMap[c.slug] = cat.id
  }

  // ---------------------------------------------------------------------------
  // 4. PRODUCTS (Mixed Types)
  // ---------------------------------------------------------------------------
  console.log('🍞 Seeding Products...')

  const products = [
    // --- BREADS (Pre-baked) ---
    {
      name: 'Sourdough Loaf',
      description: 'Classic fermented sourdough with a crispy crust and chewy interior.',
      price: 6.50,
      stock: 20,
      categoryId: catMap['breads'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: '' // No image as requested
    },
    {
      name: 'Multigrain Bread',
      description: 'Healthy loaf packed with flax, sunflower, and pumpkin seeds.',
      price: 5.00,
      stock: 15,
      categoryId: catMap['breads'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: ''
    },
    {
      name: 'Garlic Breadsticks (6pc)',
      description: 'Freshly baked breadsticks brushed with garlic butter and herbs.',
      price: 4.50,
      stock: 0, // Out of stock demo
      categoryId: catMap['breads'],
      isPreBaked: false, // Made to order
      bakingTimeMinutes: 15,
      imageUrl: ''
    },

    // --- CAKES (Made to Order) ---
    {
      name: 'Chocolate Truffle Cake (1kg)',
      description: 'Rich, dense chocolate cake layered with ganache. Needs preparation time.',
      price: 35.00,
      stock: 100, // High stock simply means "available to order" for made-to-order items
      categoryId: catMap['cakes'],
      isPreBaked: false,
      bakingTimeMinutes: 60, // 1 hour prep
      imageUrl: ''
    },
    {
      name: 'Red Velvet Cupcake',
      description: 'Classic red velvet with cream cheese frosting.',
      price: 3.50,
      stock: 25,
      categoryId: catMap['cakes'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: ''
    },

    // --- PASTRIES (Mixed) ---
    {
      name: 'Butter Croissant',
      description: 'Flaky, buttery, and golden brown French classic.',
      price: 3.00,
      stock: 30,
      categoryId: catMap['pastries'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: ''
    },
    {
      name: 'Fresh Fruit Tart',
      description: 'Vanilla custard tart topped with seasonal fresh fruits.',
      price: 4.50,
      stock: 10,
      categoryId: catMap['pastries'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: ''
    },

    // --- COOKIES ---
    {
      name: 'Choco-Chip Cookie Pack (6)',
      description: 'Chewy cookies loaded with dark chocolate chunks.',
      price: 5.99,
      stock: 50,
      categoryId: catMap['cookies'],
      isPreBaked: true,
      bakingTimeMinutes: 0,
      imageUrl: ''
    },
  ]

  for (const p of products) {
    // We use name as a pseudo-unique key for upserting in this seed script
    // In production, avoid upserting by name if names change often
    const existing = await prisma.product.findFirst({ where: { name: p.name } })

    if (!existing) {
      await prisma.product.create({ data: p })
    }
  }

  console.log('✅ Seeding Complete!')
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
