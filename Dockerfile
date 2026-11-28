# FlowPilot AI Multi-stage Production Dockerfile

# Stage 1: Build Frontend
FROM node:22-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
COPY shared/ ../shared/
RUN npm run build

# Stage 2: Build Backend
FROM node:22-alpine AS server-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
COPY shared/ ../shared/
RUN npm run build

# Stage 3: Production Runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

# Install production dependencies for server
COPY server/package*.json ./
RUN npm ci --only=production

# Copy compiled backend and frontend assets
COPY --from=server-builder /app/server/dist ./dist
COPY --from=client-builder /app/client/dist ./public

EXPOSE 5000
CMD ["node", "dist/index.js"]
