# Dockerfile
FROM node:24-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci --only=production && npm cache clean --force

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
RUN npm run build

# Production image, copy all the files and run the app
FROM base AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 v12nexus

# Copy built application
COPY --from=builder --chown=v12nexus:nodejs /app/dist ./dist
COPY --from=builder --chown=v12nexus:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=v12nexus:nodejs /app/package.json ./package.json

# Copy environment files
COPY --chown=v12nexus:nodejs .env.example .env

# Create logs directory
RUN mkdir -p /app/logs && chown v12nexus:nodejs /app/logs

USER v12nexus

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start the application
CMD ["node", "dist/index.js"]