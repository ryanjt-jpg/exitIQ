FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY apps/web/package*.json ./apps/web/
COPY apps/widget/package*.json ./apps/widget/
COPY server/package*.json ./server/
RUN npm ci

COPY . .
RUN npm run build --workspace @exitiq/web
RUN npm run build --workspace @exitiq/widget

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY apps/web/package*.json ./apps/web/
COPY apps/widget/package*.json ./apps/widget/
COPY server/package*.json ./server/
RUN npm ci --omit=dev

COPY server ./server
COPY --from=builder /app/apps/web/dist ./apps/web/dist
COPY --from=builder /app/apps/widget/dist ./apps/widget/dist

EXPOSE 3001
CMD ["npm", "run", "start", "--workspace", "@exitiq/server"]
