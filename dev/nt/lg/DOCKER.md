# 🐳 Docker Deployment Guide

This guide explains how to run the NT Logistics Dashboard using Docker.

## 📋 Prerequisites

- Docker installed ([Get Docker](https://docs.docker.com/get-docker/))
- Docker Compose installed (included with Docker Desktop)

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

The dashboard will be available at: **http://localhost:3000**

### Option 2: Using Docker Commands

```bash
# Build the image
docker build -t nt-logistics:latest .

# Run the container
docker run -d \
  --name logistics-dashboard \
  -p 3000:3000 \
  --restart unless-stopped \
  nt-logistics:latest

# View logs
docker logs -f logistics-dashboard

# Stop the container
docker stop logistics-dashboard

# Remove the container
docker rm logistics-dashboard
```

## 🔍 Health Checks

The container includes automatic health checks:

```bash
# Check container health status
docker ps

# View health check details
docker inspect logistics-dashboard | grep -A 10 Health
```

Health check runs every 30 seconds and verifies:
- Server is responding
- API endpoints are accessible
- Dashboard data can be retrieved

## 🛠️ Configuration

### Environment Variables

You can customize the container with environment variables:

```yaml
# docker-compose.yml
environment:
  - NODE_ENV=production
  - PORT=3000
  - LOG_LEVEL=info
```

Or with docker run:

```bash
docker run -d \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -p 3000:3000 \
  nt-logistics:latest
```

### Port Mapping

Change the exposed port:

```bash
# Run on port 8080 instead of 3000
docker run -d -p 8080:3000 nt-logistics:latest
```

Or in docker-compose.yml:

```yaml
ports:
  - "8080:3000"  # host:container
```

## 📊 Container Details

### Image Specifications

- **Base Image**: node:20-alpine (minimal size)
- **Multi-stage build**: Optimized for production
- **Image Size**: ~150MB (compressed)
- **Build Time**: ~30-60 seconds

### What's Included

The container includes:
- ✅ Compiled TypeScript code
- ✅ Production dependencies only
- ✅ Dashboard HTML/CSS/JS
- ✅ Express.js API server
- ✅ Health checks
- ✅ Automatic restart

### What's Excluded

The build excludes:
- ❌ Development dependencies
- ❌ Test files
- ❌ Source TypeScript files
- ❌ Documentation (except README)
- ❌ Git history

## 🔧 Development vs Production

### Development Mode

For development with hot reload:

```bash
# Run without building
npm install
npm run build
node dashboard/server.js
```

### Production Mode

Use Docker for production deployments:

```bash
docker-compose up -d
```

Benefits:
- ✅ Consistent environment
- ✅ Easy scaling
- ✅ Automatic restarts
- ✅ Resource isolation
- ✅ Simple deployment

## 📦 Building for Different Platforms

### Build for Linux (ARM64)

```bash
docker buildx build --platform linux/arm64 -t nt-logistics:arm64 .
```

### Build for Multiple Platforms

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t nt-logistics:multi-arch .
```

## 🌐 Deployment Options

### 1. Docker Hub

```bash
# Tag the image
docker tag nt-logistics:latest yourusername/nt-logistics:latest

# Push to Docker Hub
docker push yourusername/nt-logistics:latest

# Pull and run on another server
docker pull yourusername/nt-logistics:latest
docker run -d -p 3000:3000 yourusername/nt-logistics:latest
```

### 2. AWS ECS / Fargate

```bash
# Tag for ECR
docker tag nt-logistics:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/nt-logistics:latest

# Push to ECR
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/nt-logistics:latest

# Deploy via ECS task definition
```

### 3. Google Cloud Run

```bash
# Tag for GCR
docker tag nt-logistics:latest gcr.io/your-project/nt-logistics:latest

# Push to GCR
docker push gcr.io/your-project/nt-logistics:latest

# Deploy to Cloud Run
gcloud run deploy logistics-dashboard \
  --image gcr.io/your-project/nt-logistics:latest \
  --platform managed \
  --port 3000
```

### 4. Azure Container Instances

```bash
# Tag for ACR
docker tag nt-logistics:latest yourregistry.azurecr.io/nt-logistics:latest

# Push to ACR
docker push yourregistry.azurecr.io/nt-logistics:latest

# Deploy to ACI
az container create \
  --resource-group myResourceGroup \
  --name logistics-dashboard \
  --image yourregistry.azurecr.io/nt-logistics:latest \
  --ports 3000
```

### 5. DigitalOcean App Platform

```bash
# Push to DockerHub
docker push yourusername/nt-logistics:latest

# Create app via UI or doctl
doctl apps create --spec app.yaml
```

### 6. Heroku

```bash
# Install Heroku CLI
# Login to container registry
heroku container:login

# Tag and push
docker tag nt-logistics:latest registry.heroku.com/your-app-name/web
docker push registry.heroku.com/your-app-name/web

# Release
heroku container:release web -a your-app-name
```

## 🔐 Security Best Practices

### 1. Use Non-Root User

The Dockerfile already uses Node's non-root user:

```dockerfile
# Already implemented in the Dockerfile
USER node
```

### 2. Scan for Vulnerabilities

```bash
# Scan image with Docker Scout
docker scout cves nt-logistics:latest

# Scan with Trivy
trivy image nt-logistics:latest
```

### 3. Update Base Image Regularly

```bash
# Pull latest Node 20 Alpine
docker pull node:20-alpine

# Rebuild
docker-compose build --no-cache
```

## 📈 Monitoring & Logging

### View Real-Time Logs

```bash
# Follow logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100

# Specific service
docker-compose logs logistics-dashboard
```

### Export Logs

```bash
# Save logs to file
docker logs logistics-dashboard > logs.txt

# With timestamps
docker logs --timestamps logistics-dashboard > logs.txt
```

### Resource Usage

```bash
# Monitor resource usage
docker stats logistics-dashboard

# One-time stats
docker stats --no-stream logistics-dashboard
```

## 🔄 Updates & Maintenance

### Update to Latest Version

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build

# Clean up old images
docker image prune -f
```

### Backup Data (if needed)

```bash
# Backup volume (if you add persistent storage)
docker run --rm \
  --volumes-from logistics-dashboard \
  -v $(pwd):/backup \
  alpine tar czf /backup/backup.tar.gz /app/data
```

### Database Integration (Future)

If you add a database:

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: logistics
      POSTGRES_USER: logistics
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - logistics-network

volumes:
  postgres-data:
```

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs

# Check if port is in use
lsof -i :3000

# Remove and recreate
docker-compose down
docker-compose up -d
```

### Health Check Failing

```bash
# Check health status
docker inspect logistics-dashboard | grep Health -A 10

# Test endpoint manually
curl http://localhost:3000/api/dashboard

# Exec into container
docker exec -it logistics-dashboard sh
wget -O- http://localhost:3000/api/dashboard
```

### Out of Disk Space

```bash
# Clean up unused images
docker image prune -a

# Clean up everything (careful!)
docker system prune -a --volumes
```

## 💡 Pro Tips

### 1. Multi-Container Setup

Run multiple instances behind a load balancer:

```yaml
# docker-compose.yml
services:
  logistics-1:
    build: .
    ports:
      - "3001:3000"

  logistics-2:
    build: .
    ports:
      - "3002:3000"

  logistics-3:
    build: .
    ports:
      - "3003:3000"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - logistics-1
      - logistics-2
      - logistics-3
```

### 2. Development Override

Create `docker-compose.override.yml` for development:

```yaml
# docker-compose.override.yml (auto-loaded)
services:
  logistics-dashboard:
    volumes:
      - ./src:/app/src
      - ./dashboard:/app/dashboard
    environment:
      - NODE_ENV=development
    command: npm run dev
```

### 3. CI/CD Integration

```yaml
# .github/workflows/docker.yml
name: Build Docker Image

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build image
        run: docker build -t nt-logistics:${{ github.sha }} .
      - name: Push to registry
        run: |
          echo "${{ secrets.DOCKER_PASSWORD }}" | docker login -u "${{ secrets.DOCKER_USERNAME }}" --password-stdin
          docker push nt-logistics:${{ github.sha }}
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
- [Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/)

---

## ✅ Quick Reference

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Rebuild
docker-compose up -d --build

# Logs
docker-compose logs -f

# Restart
docker-compose restart

# Status
docker-compose ps

# Clean up
docker-compose down -v
docker system prune -a
```

**Dashboard URL**: http://localhost:3000

**API Endpoints**: http://localhost:3000/api/dashboard

---

Built with ❤️ using @ruv.io/nt-logistics
