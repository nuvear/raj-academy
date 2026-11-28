FROM node:22-bookworm-slim
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.18.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
RUN CI=1 pnpm install --frozen-lockfile
COPY . .
ARG BASE_PATH=/academy
ENV BASE_PATH=$BASE_PATH
RUN pnpm build
ENV NODE_ENV=production
ENV PORT=8080
ENV BASE_PATH=/academy
EXPOSE 8080
CMD ["node", "dist/index.js"]
