# Use Node.js LTS base image
FROM node:18

# Set working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install dependencies with legacy peer deps to avoid conflicts
RUN npm install --legacy-peer-deps --force

# Copy the rest of the application
COPY . .

# Build the frontend (adjust if not using Vite)
RUN npm run db:push

# Build the frontend (adjust if not using Vite)
RUN npm run build

# Build the frontend (adjust if not using Vite)

# Expose the port the app runs on (adjust if different)
EXPOSE 2005

# Start the app
CMD ["npm", "run", "start"]
#:CMD ["tail", "-f", "/dev/null"]
