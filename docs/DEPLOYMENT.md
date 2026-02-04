# BEFA Press - Deployment Guide

## Prerequisites

- Docker & Docker Compose installed
- Port 80, 443, 3306, 9090 available
- At least 2GB RAM

## Quick Start

### 1. Configure Environment

```bash
cp .env.example .env
# Edit .env with your values (database passwords, JWT secret, email config)
```

### 2. Build and Run

```bash
# Build all containers
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 3. Access Application

- **Frontend**: http://localhost
- **Backend API**: http://localhost:9090/api/v1
- **Swagger UI**: http://localhost:9090/api/v1/swagger-ui.html

## Production Deployment

### Environment Variables

| Variable              | Description                  | Required |
| --------------------- | ---------------------------- | -------- |
| `MYSQL_ROOT_PASSWORD` | MySQL root password          | Yes      |
| `MYSQL_PASSWORD`      | Application DB user password | Yes      |
| `JWT_SECRET`          | JWT signing key (256-bit)    | Yes      |
| `MAIL_HOST`           | SMTP server host             | No       |
| `MAIL_USERNAME`       | SMTP username                | No       |
| `MAIL_PASSWORD`       | SMTP password                | No       |

### SSL/HTTPS Setup

For production, add SSL certificates:

```nginx
# In frontend/nginx.conf, add:
server {
    listen 443 ssl;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    # ... rest of config
}
```

### Scaling

```bash
# Scale backend instances
docker-compose up -d --scale backend=3
```

## Docker Commands

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v

# Rebuild specific service
docker-compose build backend

# View logs for specific service
docker-compose logs -f backend

# Execute command in container
docker-compose exec backend sh
```

## Health Checks

All services have health checks configured:

```bash
# Check health status
docker-compose ps
docker inspect --format='{{.State.Health.Status}}' befa-backend
```

## Backup

```bash
# Backup MySQL
docker-compose exec mysql mysqldump -u befauser -p befapress > backup.sql

# Restore
docker-compose exec -T mysql mysql -u befauser -p befapress < backup.sql
```

## Troubleshooting

### Backend won't start

- Check MySQL is healthy: `docker-compose logs mysql`
- Verify JDBC connection string in environment

### Frontend can't reach API

- Verify backend is healthy: `curl http://localhost:9090/api/v1/news`
- Check nginx proxy configuration

### Database connection issues

- Ensure MySQL container is running
- Check credentials in `.env` file
