FROM node:22.14.0-alpine AS builder
WORKDIR /usr/src/app

# Copy the application files and install dependencies 
# COPY package*.json ./
COPY . .
RUN npm install
RUN npm run build

# Production stage
FROM node:22.14.0-alpine

# Set the working directory
WORKDIR /usr/src/app

# Copy the built application files from the builder stage
COPY --from=builder /usr/src/app/ .

# Install global dependencies
RUN npm install pm2 sequelize-cli -g

RUN addgroup -S appgroup && \
    adduser -S -D -h /home/appuser -s /bin/sh -G appgroup appuser && \
    mkdir -p /home/appuser/.pm2 && \
    mkdir -p /usr/src/app/logs && \
    chown -R appuser:appgroup /home/appuser /usr/src/app/logs

ENV HOME=/home/appuser

# RUN useradd -m appuser
USER appuser

# Expose the port for the application
EXPOSE 8000

# Command to run the application with PM2
CMD ["sh", "-c", "pm2-runtime ecosystem.config.js --only oliva-dev"]