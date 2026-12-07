FROM node:24-alpine AS build
WORKDIR /academia
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm test && npm prune --omit=dev
FROM node:24-alpine
WORKDIR /academia
ENV NODE_ENV=production
COPY --from=build --chown=node:node /academia/package.json ./
COPY --from=build --chown=node:node /academia/node_modules ./node_modules
COPY --from=build --chown=node:node /academia/dist ./dist
COPY --from=build --chown=node:node /academia/apps/api ./apps/api
COPY --from=build --chown=node:node /academia/packages ./packages
COPY --from=build --chown=node:node /academia/content ./content
USER node
EXPOSE 8080
CMD ["node","apps/api/server.ts"]
