FROM node:20-slim

WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar solo dependencias necesarias
RUN npm install --omit=dev

# Copiar el resto del código
COPY . .

ENV NODE_ENV=production

EXPOSE 4000

CMD ["node", "src/server.js"]
