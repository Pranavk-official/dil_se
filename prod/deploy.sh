#!/bin/bash

echo "🚀 Deploying Dil Se Bakery (Production / Node.js)..."

# 1. Check for .env file
if [ ! -f .env.prod ]; then
    echo "❌ Error: prod/.env.prod file not found!"
    echo "👉 Please edit prod/.env.prod with real secrets before deploying."
    exit 1
fi

# 2. Load environment variables from .env.prod to shell for docker-compose
export $(grep -v '^#' .env.prod | xargs)

# 3. Build and Start Containers
echo "🐳 Building and starting containers..."
docker-compose -f docker-compose.yml up -d --build

# 4. Run Migrations (inside the container using npx)
echo "🔄 Running Database Migrations..."
# We wait a few seconds for DB to initialize
sleep 5
docker exec dil_se_app_prod npx prisma migrate deploy

# 5. Seed Database (Optional)
# Note: Seeding in prod usually requires building the TS seed file or using ts-node
# docker exec dil_se_app_prod npx prisma db seed

echo "✅ Deployment Complete!"
echo "🌍 App: http://localhost:3000"
echo "🗄️  Adminer: http://localhost:8080 (System: PostgreSQL, Server: postgres, Username: $POSTGRES_USER, Pass: $POSTGRES_PASSWORD, DB: $POSTGRES_DB)"
