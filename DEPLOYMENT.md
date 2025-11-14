# Deployment Guide

This guide covers deploying the Digital Picture Frame to various platforms.

## Prerequisites

- Production Google Cloud OAuth credentials
- Appropriate hosting platform accounts
- Domain name (recommended for production)

## Local Development Deployment

### Using startup scripts

**Linux/macOS:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
start.bat
```

## Docker Deployment

### Backend Dockerfile

Create `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

ENV FLASK_APP=app.py
ENV FLASK_ENV=production

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

### Frontend Dockerfile

Create `frontend/Dockerfile`:

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
    volumes:
      - ./backend/credentials.json:/app/credentials.json
      - ./backend/token.json:/app/token.json
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./certs:/etc/nginx/certs
    depends_on:
      - frontend
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

## Cloud Platform Deployment

### Heroku Deployment

**Backend:**

1. Create `Procfile` in backend:
```
web: gunicorn app:app
```

2. Add `Buildpack`:
```bash
heroku buildpacks:add heroku/python
```

3. Set environment variables:
```bash
heroku config:set FLASK_ENV=production
```

4. Deploy:
```bash
git push heroku main
```

**Frontend:**

1. Install Heroku CLI
2. Create app and build:
```bash
npm run build
npm install -g serve
```

3. Deploy to Netlify:
```bash
npm run build
netlify deploy --prod --dir=dist
```

### AWS Deployment

**EC2 Backend:**

1. Launch Ubuntu EC2 instance
2. SSH into instance
3. Clone repository
4. Install dependencies:
```bash
sudo apt update
sudo apt install python3-pip python3-venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install gunicorn
```

5. Run application:
```bash
gunicorn --bind 0.0.0.0:5000 app:app
```

**S3 + CloudFront Frontend:**

1. Build frontend:
```bash
npm run build
```

2. Upload to S3:
```bash
aws s3 sync dist/ s3://your-bucket-name/
```

3. Create CloudFront distribution for CDN

### Google Cloud Platform (GCP)

**Cloud Run Backend:**

1. Create `cloudbuild.yaml`:
```yaml
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'gcr.io/$PROJECT_ID/$_SERVICE_NAME'
      - './backend'

  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/$_SERVICE_NAME'

  - name: 'gcr.io/cloud-builders/run'
    args:
      - 'deploy'
      - '$_SERVICE_NAME'
      - '--image'
      - 'gcr.io/$PROJECT_ID/$_SERVICE_NAME'
      - '--platform'
      - 'managed'
      - '--region'
      - 'us-central1'
```

2. Deploy:
```bash
gcloud builds submit
```

**Firebase Hosting Frontend:**

1. Initialize Firebase:
```bash
firebase init hosting
```

2. Build and deploy:
```bash
npm run build
firebase deploy
```

### DigitalOcean App Platform

1. Connect GitHub repository
2. Configure:
   - Backend service (gunicorn)
   - Frontend service (static)
3. Set environment variables
4. Deploy

## Production Configuration

### Environment Variables

Backend `.env`:
```
FLASK_ENV=production
FLASK_DEBUG=False
CORS_ORIGINS=https://yourdomain.com
MAX_UPLOAD_SIZE=50000000
```

### CORS Configuration

Update `backend/app.py`:
```python
CORS(app, resources={
    r"/api/*": {
        "origins": ["https://yourdomain.com"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

### SSL/TLS

Use Nginx reverse proxy:
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location /api {
        proxy_pass http://backend:5000;
    }

    location / {
        proxy_pass http://frontend:3000;
    }
}
```

Get free SSL certificates:
```bash
certbot certonly --standalone -d yourdomain.com
```

## Database Setup (Optional)

For multi-user support, add database:

```python
# requirements.txt
Flask-SQLAlchemy==3.0.0
psycopg2-binary==2.9.0
```

```python
# app.py
from flask_sqlalchemy import SQLAlchemy

app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True)
    tokens = db.Column(db.JSON)
```

## Monitoring & Logging

### Application Logging

```python
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    file_handler = RotatingFileHandler('app.log', maxBytes=10000000, backupCount=10)
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
```

### Error Tracking (Sentry)

```bash
pip install sentry-sdk
```

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FlaskIntegration()]
)
```

### Performance Monitoring

- **New Relic**: Monitor application performance
- **Google Analytics**: Track user behavior
- **Datadog**: Infrastructure monitoring

## Security Hardening

### Backend Security

1. **Update Dependencies**:
```bash
pip list --outdated
pip install --upgrade package-name
```

2. **Rate Limiting**:
```bash
pip install Flask-Limiter
```

3. **Input Validation**:
```python
from flask import request
from werkzeug.security import safe_str_cmp

# Validate all inputs
@app.before_request
def validate_input():
    if request.method == 'POST':
        if not request.is_json:
            abort(400)
```

4. **HTTPS Only**:
```python
@app.after_request
def set_security_headers(response):
    response.headers['Strict-Transport-Security'] = 'max-age=31536000'
    return response
```

### Frontend Security

1. **CSP Headers** (via Nginx):
```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'";
```

2. **Update Dependencies**:
```bash
npm audit fix
npm update
```

3. **Environment Variables**:
```
.env.production
(Keep credentials out of code)
```

## Backup & Recovery

### Credential Backups

1. Keep OAuth credentials in secure vault
2. Enable Google Drive backup
3. Document recovery procedures

### Database Backups (if used)

```bash
# PostgreSQL backup
pg_dump database_name > backup.sql

# Restore
psql database_name < backup.sql
```

## Scaling Considerations

### Horizontal Scaling

1. Multiple backend instances behind load balancer
2. Redis for session management
3. Database connection pooling

### Vertical Scaling

1. Increase server resources (RAM, CPU)
2. Optimize database queries
3. Implement caching

## Maintenance

### Regular Tasks

- [ ] Update dependencies (monthly)
- [ ] Review logs (weekly)
- [ ] Test backup restoration (quarterly)
- [ ] Security audit (quarterly)
- [ ] Update SSL certificates (before expiry)

### Monitoring Checklist

- [ ] Application health (uptime monitoring)
- [ ] API response times
- [ ] Error rates
- [ ] Database performance
- [ ] Storage usage

## Rollback Procedure

1. Keep previous versions tagged
2. Use blue-green deployment
3. Have rollback script ready
4. Test disaster recovery monthly

## Support

For deployment issues:
1. Check application logs
2. Review error tracking service
3. Check cloud provider status
4. Review security configurations

See README.md for general support.
