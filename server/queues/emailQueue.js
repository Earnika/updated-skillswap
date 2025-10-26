import Queue from 'bull';
import emailService from '../services/emailService.js';
import logger from '../utils/logger.js';

/**
 * Create email queue
 * Requires Redis to be running
 */
const emailQueue = new Queue('email', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

/**
 * Process email jobs
 */
emailQueue.process(async (job) => {
  const { type, data } = job.data;
  
  logger.info({
    event: 'EMAIL_QUEUE_PROCESSING',
    type,
    jobId: job.id,
  });

  try {
    switch (type) {
      case 'welcome':
        await emailService.sendWelcomeEmail(data.user);
        break;
        
      case 'verification':
        await emailService.sendVerificationEmail(data.user, data.token);
        break;
        
      case 'session-request':
        await emailService.sendSessionRequestEmail(
          data.learner,
          data.teacher,
          data.session
        );
        break;
        
      case 'session-accepted':
        await emailService.sendSessionAcceptedEmail(
          data.learner,
          data.teacher,
          data.session
        );
        break;
        
      case 'session-reminder':
        await emailService.sendSessionReminderEmail(
          data.user,
          data.session,
          data.partner,
          data.role,
          data.hoursUntil
        );
        break;
        
      case 'review-request':
        await emailService.sendReviewRequestEmail(
          data.user,
          data.partner,
          data.session
        );
        break;
        
      case 'new-match':
        await emailService.sendNewMatchEmail(
          data.user,
          data.match,
          data.matchedUser
        );
        break;
        
      case 'weekly-digest':
        await emailService.sendWeeklyDigest(data.user, data.stats);
        break;
        
      default:
        throw new Error(`Unknown email type: ${type}`);
    }
    
    logger.info({
      event: 'EMAIL_QUEUE_SUCCESS',
      type,
      jobId: job.id,
    });
    
    return { success: true };
  } catch (error) {
    logger.logError(error, {
      context: 'emailQueue.process',
      type,
      jobId: job.id,
    });
    throw error;
  }
});

/**
 * Queue event handlers
 */
emailQueue.on('completed', (job, result) => {
  logger.info({
    event: 'EMAIL_QUEUE_COMPLETED',
    jobId: job.id,
    type: job.data.type,
  });
});

emailQueue.on('failed', (job, error) => {
  logger.error({
    event: 'EMAIL_QUEUE_FAILED',
    jobId: job.id,
    type: job.data.type,
    error: error.message,
    attempts: job.attemptsMade,
  });
});

emailQueue.on('stalled', (job) => {
  logger.warn({
    event: 'EMAIL_QUEUE_STALLED',
    jobId: job.id,
    type: job.data.type,
  });
});

/**
 * Add email to queue
 */
export const queueEmail = async (type, data, options = {}) => {
  try {
    const job = await emailQueue.add(
      { type, data },
      {
        priority: options.priority || 5,
        delay: options.delay || 0,
        ...options,
      }
    );
    
    logger.info({
      event: 'EMAIL_QUEUED',
      type,
      jobId: job.id,
    });
    
    return job;
  } catch (error) {
    logger.logError(error, { context: 'queueEmail', type });
    throw error;
  }
};

/**
 * Helper functions for queueing specific email types
 */
export const queueWelcomeEmail = (user) => {
  return queueEmail('welcome', { user }, { priority: 1 });
};

export const queueVerificationEmail = (user, token) => {
  return queueEmail('verification', { user, token }, { priority: 1 });
};

export const queueSessionRequestEmail = (learner, teacher, session) => {
  return queueEmail('session-request', { learner, teacher, session }, { priority: 2 });
};

export const queueSessionAcceptedEmail = (learner, teacher, session) => {
  return queueEmail('session-accepted', { learner, teacher, session }, { priority: 2 });
};

export const queueSessionReminderEmail = (user, session, partner, role, hoursUntil) => {
  return queueEmail('session-reminder', { user, session, partner, role, hoursUntil }, { priority: 3 });
};

export const queueReviewRequestEmail = (user, partner, session) => {
  return queueEmail('review-request', { user, partner, session }, { priority: 4 });
};

export const queueNewMatchEmail = (user, match, matchedUser) => {
  return queueEmail('new-match', { user, match, matchedUser }, { priority: 5 });
};

export const queueWeeklyDigest = (user, stats) => {
  return queueEmail('weekly-digest', { user, stats }, { priority: 10 });
};

/**
 * Get queue statistics
 */
export const getQueueStats = async () => {
  try {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      emailQueue.getWaitingCount(),
      emailQueue.getActiveCount(),
      emailQueue.getCompletedCount(),
      emailQueue.getFailedCount(),
      emailQueue.getDelayedCount(),
    ]);
    
    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed,
    };
  } catch (error) {
    logger.logError(error, { context: 'getQueueStats' });
    throw error;
  }
};

/**
 * Clean completed jobs
 */
export const cleanQueue = async (grace = 24 * 60 * 60 * 1000) => {
  try {
    await emailQueue.clean(grace, 'completed');
    await emailQueue.clean(grace, 'failed');
    logger.info('Email queue cleaned');
  } catch (error) {
    logger.logError(error, { context: 'cleanQueue' });
    throw error;
  }
};

export default emailQueue;
