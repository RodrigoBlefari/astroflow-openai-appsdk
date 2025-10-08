# Use the official Node.js 20 image as the base image
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json to the container
COPY server/package.json ./

# Install all dependencies (not just production) to ensure we have dev dependencies needed for build
RUN npm install

# Copy the rest of the application code to the container
COPY server/src ./src
COPY server/tsconfig.json ./

# Build the TypeScript code
RUN npm run build

# Remove development dependencies to reduce image size
RUN npm prune --production

# Expose the port the app runs on
EXPOSE 2091

# Set environment variable defaults
ENV NODE_ENV=production
ENV PORT=2091

# Run the application
CMD ["npm", "start"]