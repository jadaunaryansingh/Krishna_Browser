# KrugerX Browser API Configuration Guide

This document provides a comprehensive overview of the API configuration for the KrugerX Browser application.

## 🏗️ Architecture Overview

The KrugerX Browser uses a **full-stack architecture** with:
- **Frontend**: React SPA with TypeScript
- **Backend**: Express.js server with TypeScript
- **Development**: Single-port setup (port 8080) with Vite + Express integration
- **Production**: Separate client and server builds

## 🔧 Configuration Files

### Core Configuration Files

1. **`server/index.ts`** - Main server setup and route registration
2. **`vite.config.ts`** - Development server configuration
3. **`vite.config.server.ts`** - Production server build configuration
4. **`shared/api.ts`** - Shared TypeScript interfaces
5. **`server/middleware/security.ts`** - Security middleware configuration

### Environment Configuration

The application uses environment variables for configuration. Key variables:

```bash
# Required
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
PORT=8080

# Optional
DB_HOST=localhost
DB_PORT=5432
DB_NAME=krugerx
GOOGLE_SEARCH_API_KEY=your-google-api-key
BING_SEARCH_API_KEY=your-bing-api-key
```

## 🚀 API Endpoints

### Health Check Endpoints
```
GET /health          - General health check
GET /health/ready    - Readiness probe
GET /health/live     - Liveness probe
```

### Public API Endpoints
```
GET  /api/ping                    - API ping test
GET  /api/demo                    - Demo endpoint
GET  /api/search                  - General search
GET  /api/search/suggestions      - Search suggestions
GET  /api/search/duckduckgo       - DuckDuckGo search
POST /api/proxy/:url(*)           - Proxy requests
```

### Authentication Endpoints
```
POST /api/auth/signup             - User registration
POST /api/auth/signin             - User login
GET  /api/auth/profile            - Get user profile (authenticated)
PUT  /api/auth/profile            - Update user profile (authenticated)
```

### Protected Endpoints (Require Authentication)
```
GET    /api/bookmarks             - Get user bookmarks
POST   /api/bookmarks             - Create bookmark
PUT    /api/bookmarks/:id         - Update bookmark
DELETE /api/bookmarks/:id         - Delete bookmark
GET    /api/settings              - Get user settings
PUT    /api/settings              - Update user settings
GET    /api/analytics             - Get user analytics
```

## 🔒 Security Configuration

### Security Middleware Stack

1. **Helmet.js** - Security headers
2. **CORS** - Cross-origin resource sharing
3. **Rate Limiting** - Request throttling
4. **JWT Authentication** - Token-based auth
5. **Input Validation** - Zod schemas

### Rate Limiting Configuration

```typescript
// Different rate limits for different endpoint types
const generalLimiter = new RateLimiterMemory({
  points: 100,    // 100 requests
  duration: 60,   // per 60 seconds
});

const authLimiter = new RateLimiterMemory({
  points: 5,      // 5 requests
  duration: 60,   // per 60 seconds
});

const searchLimiter = new RateLimiterMemory({
  points: 50,     // 50 requests
  duration: 60,   // per 60 seconds
});
```

### CORS Configuration

```typescript
export const corsOptions = {
  origin: (origin, callback) => {
    // Allow all origins for development
    callback(null, true);
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD', 'PATCH'],
  allowedHeaders: [
    'Origin', 'X-Requested-With', 'Content-Type', 'Accept',
    'Authorization', 'Cache-Control', 'Pragma', 'Expires',
    'Last-Modified', 'If-Modified-Since', 'If-None-Match',
    'ETag', 'Vary', 'User-Agent', 'Referer', 'Accept-Encoding',
    'Accept-Language', 'Cookie', 'Set-Cookie'
  ],
};
```

## 🔄 Development vs Production

### Development Mode
- **Port**: 8080 (single port for client + server)
- **Hot Reload**: Both client and server
- **Error Handling**: Detailed error messages
- **Logging**: Verbose logging

### Production Mode
- **Client**: Built to `dist/spa/`
- **Server**: Built to `dist/server/`
- **Port**: 8080 (configurable via PORT env var)
- **Error Handling**: Generic error messages
- **Logging**: Production logging

## 🧪 Testing API Configuration

### Manual Testing

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Test health endpoints**:
   ```bash
   curl http://localhost:8080/health
   curl http://localhost:8080/api/ping
   ```

3. **Test search endpoints**:
   ```bash
   curl "http://localhost:8080/api/search/duckduckgo?q=test"
   curl "http://localhost:8080/api/search/suggestions?q=test"
   ```

### Automated Testing

Run the API configuration test script:

```bash
npm run test:api
```

This will test all endpoints and provide a comprehensive report.

## 🐛 Common Issues and Solutions

### Issue 1: Port Already in Use
**Error**: `EADDRINUSE: address already in use :::8080`

**Solution**:
```bash
# Kill process using port 8080
lsof -ti:8080 | xargs kill -9

# Or use a different port
PORT=3000 npm run dev
```

### Issue 2: CORS Errors
**Error**: `Access to fetch at 'http://localhost:8080/api/...' from origin 'http://localhost:3000' has been blocked by CORS policy`

**Solution**: Ensure both client and server are running on the same port (8080)

### Issue 3: JWT Secret Not Set
**Error**: `JWT_SECRET is not defined`

**Solution**: Set the JWT_SECRET environment variable:
```bash
export JWT_SECRET=your-secret-key
```

### Issue 4: API Endpoints Not Found
**Error**: `404 Not Found`

**Solution**: Check that the server is running and routes are properly registered in `server/index.ts`

## 📊 Monitoring and Health Checks

### Health Check Response Format

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "development",
  "services": {
    "database": "connected",
    "cache": "connected",
    "external_apis": "available"
  },
  "performance": {
    "memory_usage": 45,
    "cpu_usage": 15,
    "response_time": 12
  }
}
```

### Performance Monitoring

The application includes built-in performance monitoring:
- Memory usage tracking
- CPU usage monitoring
- Response time measurement
- API usage statistics

## 🔧 Configuration Best Practices

1. **Environment Variables**: Always use environment variables for sensitive configuration
2. **Security Headers**: Keep Helmet.js configuration up to date
3. **Rate Limiting**: Adjust rate limits based on your application needs
4. **CORS**: Configure CORS properly for production environments
5. **Error Handling**: Use proper error handling without information leakage
6. **Logging**: Use appropriate log levels for different environments

## 🚀 Deployment Configuration

### Netlify Deployment

The application includes Netlify configuration:

```toml
[build]
  command = "npm run build:client"
  functions = "netlify/functions"
  publish = "dist/spa"

[[redirects]]
  force = true
  from = "/api/*"
  status = 200
  to = "/.netlify/functions/api/:splat"
```

### Production Build

```bash
# Build both client and server
npm run build

# Start production server
npm start
```

## 📝 API Documentation

For detailed API documentation, see the individual route files in `server/routes/` and the shared types in `shared/api.ts`.

## 🔍 Troubleshooting

If you encounter issues:

1. **Check the logs**: Look for error messages in the console
2. **Verify configuration**: Ensure all environment variables are set
3. **Test endpoints**: Use the test script to verify API functionality
4. **Check ports**: Ensure no port conflicts
5. **Review security**: Verify CORS and authentication configuration

For additional help, check the error logs and run the API test script to identify specific issues.
