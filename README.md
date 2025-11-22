# 🍞 Dil Se Bakery

A full-stack, production-grade e-commerce application for a bakery, built with the latest web technologies. It features sophisticated business logic for order queuing, inventory management, and a robust admin dashboard.

## ⚡ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Runtime:** Bun
- **Language:** TypeScript
- **Database:** PostgreSQL (Primary), Redis (Caching & Locking)
- **ORM:** Prisma (v5 Stable)
- **State Management:** Jotai (Client), TanStack Query (Async Server State)
- **UI/Styling:** Tailwind CSS, Shadcn UI, Magic UI (Bento Grid), Lucide Icons
- **Authentication:** JWT with Email OTP (Nodemailer)
- **Validation:** Zod & React Hook Form
- **Media:** Cloudinary

## ✨ Key Features

### 🛍️ Customer Experience
- **Smart Cart:** Guest cart functionality with automatic merging upon login.
- **Real-time Stock:** Prevents ordering more items than available.
- **Time Slot Picker:** Intelligent pickup scheduling (11 AM - 11 PM window, Next Day logic).
- **Responsive Design:** Beautiful product cards with image cropping and zoom capabilities.
- **Search & Filter:** Debounced search and category filtering.

### 🛡️ Admin Dashboard
- **Bento Grid Layout:** Interactive dashboard overviewing Active Orders and Low Stock.
- **Order Management:** Kanban-style status updates (Pending -> Preparing -> Ready -> Completed).
- **Inventory Control:** Full CRUD for Products and Categories with Soft Delete.
- **User Management:** Track active users with "Online" status indicators.
- **Business Settings:** Configure operating hours and off-days dynamically.

### ⚙️ Backend Logic
- **Sequential Queuing:** Calculates pickup times based on baking duration of current active orders.
- **Concurrency Control:** Redis Mutex locks to prevent race conditions during checkout.
- **Rate Limiting:** Redis-based token bucket to prevent API abuse.
- **Strict Typing:** Shared Zod schemas between client forms and server actions.

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) installed
- [Docker](https://www.docker.com/) & Docker Compose

### 1. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://myuser:mypassword@localhost:5432/dil_se_bakery?schema=public"
REDIS_URL="redis://localhost:6379"

# Auth
NEXTAUTH_SECRET="your_secure_random_string"
NEXTAUTH_URL="http://localhost:3000"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your_email@example.com"
SMTP_PASS="your_app_password"

# Cloudinary (Images)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

# Node Environment
NODE_ENV="development"
```

### 2. Install & Run Infrastructure

```bash
# Install dependencies
bun install

# Start Database & Redis containers
docker-compose up -d
```

### 3. Database Migration & Seeding

```bash
# Apply migrations
bunx prisma migrate dev --name init

# Seed default data (Admin, Settings, Demo Products)
bun prisma/seed.ts
```

### 4. Run Application

```bash
bun dev
```

Visit `http://localhost:3000`.

## 👤 Default Login Credentials (Dev Mode)

When running in `development` mode, the OTP is hardcoded to `123456`.

- **Admin:** `admin@dilsebakery.com` / OTP: `123456`
- **User:** `alice@example.com` / OTP: `123456`

## 🐳 Production Deployment

The project includes a production-ready Docker setup in the `prod/` folder.

1. Navigate to the production folder:
   ```bash
   cd prod
   ```
2. Create/Edit `.env.prod` with real credentials.
3. Deploy:
   ```bash
   ./deploy.sh
   ```

This launches a multi-stage Node.js container along with Postgres, Redis, and Adminer.

## 🧪 Testing

Business logic unit tests (specifically for queue calculation) are available via Vitest.

```bash
bun vitest
```

---

Made with ❤️ by Pranav K
