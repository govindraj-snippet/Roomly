#!/bin/bash
set -e

# Wait for database if DATABASE_URL is postgresql
if [[ "$DATABASE_URL" == *"postgres"* ]]; then
  echo "Waiting for PostgreSQL database to be ready..."
  python -c "
import asyncio
import sys
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text

async def check_db():
    engine = create_async_engine('$DATABASE_URL', future=True)
    for _ in range(30):
        try:
            async with engine.connect() as conn:
                await conn.execute(text('SELECT 1'))
            print('PostgreSQL is ready!')
            await engine.dispose()
            sys.exit(0)
        except Exception as e:
            print('Waiting for database...', e)
            await asyncio.sleep(1)
    print('Error: Database not ready')
    sys.exit(1)

asyncio.run(check_db())
"
fi

# Run database migrations
echo "Running database migrations..."
alembic upgrade head

# Start application
echo "Starting FastAPI application..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
