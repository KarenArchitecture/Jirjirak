FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG SITE_URL=http://127.0.0.1:3001
ENV SITE_URL=$SITE_URL
COPY frontend-next/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY frontend-next/ ./
COPY frontend/public/ ./public/
RUN npm run build
ENV NODE_ENV=production
USER node
EXPOSE 3001
CMD ["npm","run","start"]
