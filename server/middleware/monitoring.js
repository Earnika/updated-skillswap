import logger from '../utils/logger.js';

/**
 * Request logging middleware
 * Logs all HTTP requests with response time
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log when response finishes
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    
    logger.logRequest(req, res, responseTime);

    // Alert on slow requests
    if (responseTime > 2000) {
      logger.warn({
        message: 'Slow API response',
        method: req.method,
        url: req.originalUrl,
        responseTime: `${responseTime}ms`,
      });
    }
  });

  next();
};

/**
 * Error logging middleware
 * Logs all errors with stack traces
 */
export const errorLogger = (err, req, res, next) => {
  logger.logError(err, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?._id,
    body: req.body,
  });

  next(err);
};

/**
 * Performance monitoring middleware
 * Tracks response times and alerts on slow queries
 */
export const performanceMonitor = (req, res, next) => {
  const startTime = process.hrtime();

  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(startTime);
    const responseTime = seconds * 1000 + nanoseconds / 1000000;

    // Store metrics
    if (global.performanceMetrics) {
      global.performanceMetrics.push({
        route: req.route?.path || req.originalUrl,
        method: req.method,
        responseTime,
        timestamp: new Date(),
      });

      // Keep only last 1000 metrics
      if (global.performanceMetrics.length > 1000) {
        global.performanceMetrics.shift();
      }
    }
  });

  next();
};

/**
 * Memory usage monitor
 * Logs memory usage periodically
 */
export const startMemoryMonitor = () => {
  setInterval(() => {
    const usage = process.memoryUsage();
    const mb = (bytes) => Math.round(bytes / 1024 / 1024);

    logger.debug({
      event: 'MEMORY_USAGE',
      rss: `${mb(usage.rss)}MB`,
      heapTotal: `${mb(usage.heapTotal)}MB`,
      heapUsed: `${mb(usage.heapUsed)}MB`,
      external: `${mb(usage.external)}MB`,
    });

    // Alert on high memory usage (>500MB)
    if (usage.heapUsed > 500 * 1024 * 1024) {
      logger.warn({
        message: 'High memory usage detected',
        heapUsed: `${mb(usage.heapUsed)}MB`,
      });
    }
  }, 60000); // Every minute
};

/**
 * Initialize performance metrics storage
 */
export const initializeMetrics = () => {
  global.performanceMetrics = [];
};

/**
 * Get performance statistics
 */
export const getPerformanceStats = () => {
  if (!global.performanceMetrics || global.performanceMetrics.length === 0) {
    return null;
  }

  const metrics = global.performanceMetrics;
  const responseTimes = metrics.map(m => m.responseTime);

  return {
    count: metrics.length,
    average: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
    min: Math.min(...responseTimes),
    max: Math.max(...responseTimes),
    p95: percentile(responseTimes, 95),
    p99: percentile(responseTimes, 99),
  };
};

/**
 * Calculate percentile
 */
function percentile(arr, p) {
  const sorted = arr.slice().sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[index];
}

export default {
  requestLogger,
  errorLogger,
  performanceMonitor,
  startMemoryMonitor,
  initializeMetrics,
  getPerformanceStats,
};
