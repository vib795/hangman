FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

EXPOSE 5003

ENV NODE_ENV=production

CMD ["npm", "run", "start"]
