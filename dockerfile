FROM node:22

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install

COPY . .

RUN ls

RUN yarn build

ARG PORT=3000
ENV PORT=${PORT}
EXPOSE ${PORT}

CMD ["yarn", "start"]
