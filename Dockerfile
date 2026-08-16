# Multi-stage Dockerfile for CloudMart Grocery Management System
# Base Image: OpenJDK 17 Alpine for lightweight footprint (<150MB)
FROM openjdk:17-alpine AS builder

WORKDIR /app

# Copy all source files
COPY . .

# Compile Java backend
RUN javac backend/GroceryServer.java

# Production Runner Stage
FROM openjdk:17-alpine

WORKDIR /app

# Copy compiled classes and web assets
COPY --from=builder /app /app

# Expose standard HTTP port
EXPOSE 8080

# Run the CloudMart Java Server
CMD ["java", "backend.GroceryServer"]
