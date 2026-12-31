FROM node:22-alpine
WORKDIR /app
# compiler tools, in case the prebuilt bcrypt binary cannot be downloaded
RUN apk add --no-cache python3 make g++
ENV npm_config_nodedir=/usr/local
COPY package*.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
EXPOSE 8000
CMD ["node", "server.js"]
