# Performance Optimization Setup Guide

## Quick Start

Follow these steps to install and configure all performance optimizations.

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

This will install the new performance packages:
- `compression@^1.7.4` - Gzip compression middleware
- `express-rate-limit@^7.1.5` - Rate limiting middleware
- `redis@^4.6.12` - Redis client for caching (optional)

### 2. Configure Environment Variables

Update your `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=production

# Optional - Redis Caching
# Uncomment and configure if you want to use Redis caching
# REDIS_URL=redis://localhost:6379
```

### 3. Install Redis (Optional)

Redis caching is optional but recommended for production.

#### Windows
```bash
# Using Chocolatey
choco install redis-64

# Or download from: https://github.com/microsoftarchive/redis/releases
```

#### Linux/Mac
```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# Mac
brew install redis

# Start Redis
redis-server
```

#### Cloud Redis (Recommended for Production)
- **Redis Cloud:** https://redis.com/redis-enterprise-cloud/
- **AWS ElastiCache:** https://aws.amazon.com/elasticache/
- **Azure Cache:** https://azure.microsoft.com/en-us/services/cache/

### 4. Verify Backend Setup

```bash
# Start the server
npm run dev

# You should see:
# ✅ MongoDB Connected Successfully
# ✅ Redis Connected Successfully (if configured)
# 🚀 Server running on port 5000
```

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

This will install:
- `rollup-plugin-visualizer@^5.12.0` - Bundle size analyzer
- `vite-plugin-compression@^0.5.1` - Build compression

### 2. Development Mode

```bash
npm run dev
```

Features available in development:
- Hot module replacement
- Fast refresh
- Source maps
- No compression

### 3. Production Build

```bash
# Standard production build
npm run build

# Build with bundle analysis
npm run build:analyze
```

The build will:
- Minify all code
- Remove console.logs
- Split code into optimized chunks
- Generate gzip and brotli compressed files
- Create bundle visualization (analyze mode)

### 4. Preview Production Build

```bash
npm run preview
```

Test the production build locally before deployment.

## Verification Checklist

### Backend Verification

- [ ] Server starts without errors
- [ ] MongoDB connection successful
- [ ] Redis connection successful (if configured)
- [ ] Rate limiting active (test with multiple requests)
- [ ] Gzip compression enabled (check response headers)
- [ ] Pagination working on list endpoints

**Test Rate Limiting:**
```bash
# Send 101 requests quickly (should get rate limited)
for i in {1..101}; do curl http://localhost:5000/api/skills; done
```

**Test Compression:**
```bash
# Check for Content-Encoding: gzip header
curl -H "Accept-Encoding: gzip" -I http://localhost:5000/api/skills
```

### Frontend Verification

- [ ] Development server runs on port 3000
- [ ] Production build completes successfully
- [ ] Bundle size < 500KB (gzipped)
- [ ] Service worker registered in production
- [ ] Lazy loading working (check Network tab)
- [ ] Code splitting visible in build output

**Check Bundle Size:**
```bash
npm run build

# Look for output like:
# dist/assets/index-abc123.js    150.23 kB │ gzip: 48.12 kB
# dist/assets/react-vendor-xyz.js  120.45 kB │ gzip: 38.67 kB
```

## Performance Testing

### 1. Backend Performance Test

```bash
# Install Apache Bench (if not installed)
# Windows: Download from Apache website
# Linux: sudo apt-get install apache2-utils
# Mac: Pre-installed

# Test API endpoint
ab -n 1000 -c 10 http://localhost:5000/api/skills

# Expected results:
# - Requests per second: > 100
# - Time per request: < 100ms
# - Failed requests: 0
```

### 2. Frontend Performance Test

#### Using Lighthouse
1. Build production version: `npm run build`
2. Preview: `npm run preview`
3. Open Chrome DevTools
4. Go to Lighthouse tab
5. Run audit

**Target Scores:**
- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 95+

#### Using Bundle Analyzer
```bash
npm run build:analyze
```

This opens an interactive visualization showing:
- Size of each module
- Duplicate dependencies
- Large dependencies to optimize

### 3. Load Testing (Optional)

For more comprehensive testing, use tools like:

```bash
# Install k6
# https://k6.io/docs/getting-started/installation/

# Create load test script (load-test.js)
# Run test
k6 run load-test.js
```

## Monitoring in Production

### 1. Backend Monitoring

Monitor these metrics:
- Response times
- Error rates
- Cache hit rates (if using Redis)
- Rate limit triggers
- Database query times

### 2. Frontend Monitoring

Monitor these metrics:
- Page load times
- Core Web Vitals (LCP, FID, CLS)
- Bundle sizes
- Service worker cache hits
- JavaScript errors

### 3. Recommended Tools

**Free Options:**
- Google Analytics (user behavior)
- Google Search Console (SEO, Core Web Vitals)
- Sentry (error tracking - free tier)

**Paid Options:**
- New Relic (APM)
- Datadog (infrastructure)
- LogRocket (session replay)

## Troubleshooting

### Backend Issues

**Problem:** Redis connection fails
```
Solution: Application continues without caching
- Check Redis is running: redis-cli ping
- Verify REDIS_URL in .env
- Check firewall settings
```

**Problem:** Rate limiting too strict
```
Solution: Adjust limits in server.js
- Increase max requests
- Increase time window
- Whitelist specific IPs
```

**Problem:** Slow database queries
```
Solution: Check indexes are created
- Run: db.collection.getIndexes()
- Ensure indexes match model definitions
- Monitor slow queries in MongoDB
```

### Frontend Issues

**Problem:** Bundle size too large
```
Solution: Analyze and optimize
- Run: npm run build:analyze
- Look for large dependencies
- Consider lazy loading heavy components
- Check for duplicate dependencies
```

**Problem:** Service worker not updating
```
Solution: Clear and re-register
- Unregister in DevTools > Application > Service Workers
- Hard refresh (Ctrl+Shift+R)
- Clear cache
```

**Problem:** Images not lazy loading
```
Solution: Check browser support
- Verify IntersectionObserver support
- Check console for errors
- Test with different browsers
```

## Deployment Considerations

### Backend Deployment

**Environment Variables:**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=production_mongodb_uri
JWT_SECRET=strong_production_secret
REDIS_URL=production_redis_url
```

**Recommended Settings:**
- Enable HTTPS
- Set up CORS properly
- Use environment-specific configs
- Enable logging
- Set up health checks

### Frontend Deployment

**Build Command:**
```bash
npm run build
```

**Deploy the `dist` folder to:**
- Netlify
- Vercel
- AWS S3 + CloudFront
- Azure Static Web Apps
- GitHub Pages

**Important:**
- Ensure service worker is served with correct MIME type
- Set up proper caching headers
- Enable HTTPS
- Configure SPA routing

## Performance Optimization Checklist

### Before Deployment

- [ ] Run `npm run build:analyze` and review bundle
- [ ] Run Lighthouse audit (score 90+)
- [ ] Test all lazy-loaded routes
- [ ] Verify service worker registration
- [ ] Test offline functionality
- [ ] Check image lazy loading
- [ ] Verify API pagination
- [ ] Test rate limiting
- [ ] Check Redis caching (if enabled)
- [ ] Review database indexes
- [ ] Test on slow 3G network
- [ ] Test on mobile devices

### After Deployment

- [ ] Monitor Core Web Vitals
- [ ] Check error rates
- [ ] Monitor bundle sizes
- [ ] Review cache hit rates
- [ ] Check API response times
- [ ] Monitor database performance
- [ ] Review user feedback
- [ ] Set up alerts for issues

## Next Steps

1. **Test locally** - Verify all optimizations work
2. **Measure baseline** - Run Lighthouse before deployment
3. **Deploy to staging** - Test in production-like environment
4. **Load test** - Verify performance under load
5. **Deploy to production** - Roll out gradually
6. **Monitor** - Track metrics and user feedback
7. **Iterate** - Continue optimizing based on data

## Support

For issues or questions:
1. Check the main README.md
2. Review PERFORMANCE_OPTIMIZATIONS.md
3. Check browser console for errors
4. Review server logs
5. Test with different configurations

## Additional Resources

- [Vite Performance Guide](https://vitejs.dev/guide/performance.html)
- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [Web.dev Performance](https://web.dev/performance/)
- [MongoDB Indexing Best Practices](https://www.mongodb.com/docs/manual/indexes/)
- [Redis Caching Strategies](https://redis.io/docs/manual/patterns/)

---

**Last Updated:** October 2025
**Version:** 1.0.0
