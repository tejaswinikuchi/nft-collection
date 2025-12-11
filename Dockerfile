# Dockerfile — builds an image that runs hardhat tests
FROM node:18-bullseye

# Create app directory
WORKDIR /app

# Avoid interactive prompts
ENV DEBIAN_FRONTEND=noninteractive

# Copy package files first to use Docker cache
COPY package*.json ./

# Install dev dependencies and production deps
RUN npm ci

# Copy the rest of the project
COPY . .

# Precompile contracts (will download solc) so build fails early if there are errors
RUN npx hardhat compile

# Default command: run the test suite (use spec reporter)
CMD ["npx", "hardhat", "test"]
