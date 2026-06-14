#!/bin/sh
set -e

# Run database migrations
echo "Running database migrations..."
drizzle-kit migrate

# Start the application
echo "Starting application..."
exec node server.js
