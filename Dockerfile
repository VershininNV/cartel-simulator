FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY lobby.mjs server.mjs game.mjs gunfx.mjs sky.mjs world.mjs simulation.mjs models.mjs index.html ./
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
USER node
CMD ["node","server.mjs"]
