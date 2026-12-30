FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY web ./web
COPY server ./server
ENV HOST=0.0.0.0 PORT=8787 DATA_DIR=/data
RUN mkdir /data && chown -R node:node /app /data
USER node
EXPOSE 8787
VOLUME ["/data"]
CMD ["node","server/server.mjs"]
