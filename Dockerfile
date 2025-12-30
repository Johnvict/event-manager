# Stage 1: Build
FROM node:24-slim AS builder

WORKDIR /usr/src/app

RUN apt-get update && apt-get install -y procps && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
COPY tsconfig.json tsconfig.json
COPY nest-cli.json nest-cli.json

RUN pnpm install --frozen-lockfile
RUN pnpm run build

# Stage 2: Production
FROM node:24-slim

WORKDIR /usr/src/app

# Install runtime dependencies
RUN apt-get update && apt-get install -y procps && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm

# Copy only the built app and necessary files
ARG APP_NAME
COPY --from=builder /usr/src/app/dist/ ./dist/
COPY --from=builder /usr/src/app/package.json ./package.json
COPY --from=builder /usr/src/app/pnpm-lock.yaml ./pnpm-lock.yaml

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

# Set environment to production
ENV NODE_ENV=production

# Pass port as a build argument
ARG PORT=4000
ENV PORT=${PORT}
EXPOSE ${PORT}

# Start the app
# CMD ["pnpm", "run", "start:prod"]
CMD ["node","dist/apps/main"]
