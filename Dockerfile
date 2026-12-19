FROM node:24-alpine AS verify
WORKDIR /app
COPY package.json ./
COPY backend ./backend
COPY frontend ./frontend
COPY tests ./tests
RUN node --test tests/shop.test.js tests/cart.test.js
FROM node:24-alpine
WORKDIR /app
COPY --from=verify /app /app
ENV LAB_HOST=0.0.0.0
USER node
EXPOSE 4173
CMD ["node","backend/server.js"]
