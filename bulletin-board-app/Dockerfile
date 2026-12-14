FROM node:22-bookworm-slim

WORKDIR /usr/src/app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.js app.js index.html site.css ./
COPY backend ./backend
COPY fonts ./fonts

ENV NODE_ENV=production

USER node

EXPOSE 8080

CMD ["npm", "start"]
