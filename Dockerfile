FROM node:26-bookworm-slim
ENV NODE_OPTIONS=--max-old-space-size=512
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg git python3 make g++ && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
CMD ["npm", "start"]
