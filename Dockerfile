FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

RUN npm install
RUN cd client && npm install
RUN cd server && npm install

COPY . .

RUN cd client && npm run build

EXPOSE 5001 5173

CMD ["npm", "run", "dev"]
