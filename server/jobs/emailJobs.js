import cron from 'node-cron';
import User from '../models/User.js';
import Session from '../models/Session.js';
import EmailPreference from '../models/EmailPreference.js';
import { queueSessionReminderEmail, queueWeeklyDigest } from '../queues/emailQueue.js';
import logger from '../utils/logger.js';

/**
 * Send session reminders (24 hours before)
 * Runs every hour
 */
export const scheduleSessionReminders24h = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      logger.info('Running 24-hour session reminder job');
      
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);
      
      // Find sessions starting in 24-25 hours
      const sessions = await Session.find({
        status: 'scheduled',
        startTime: { $gte: in24Hours, $lt: in25Hours },
        reminderSent24h: { $ne: true },
      })
        .populate('teacher learner', 'name email')
        .lean();
      
      logger.info(`Found ${sessions.length} sessions for 24h reminders`);
      
      for (const session of sessions) {
        // Check email preferences for teacher
        const teacherPrefs = await EmailPreference.getOrCreate(session.teacher._id);
        if (teacherPrefs.isEnabled('sessionReminders')) {
          await queueSessionReminderEmail(
            session.teacher,
            session,
            session.learner,
            'teacher',
            24
          );
        }
        
        // Check email preferences for learner
        const learnerPrefs = await EmailPreference.getOrCreate(session.learner._id);
        if (learnerPrefs.isEnabled('sessionReminders')) {
          await queueSessionReminderEmail(
            session.learner,
            session,
            session.teacher,
            'learner',
            24
          );
        }
        
        // Mark reminder as sent
        await Session.findByIdAndUpdate(session._id, {
          reminderSent24h: true,
        });
      }
      
      logger.info('24-hour session reminder job completed');
    } catch (error) {
      logger.logError(error, { context: 'scheduleSessionReminders24h' });
    }
  });
};

/**
 * Send session reminders (1 hour before)
 * Runs every 15 minutes
 */
export const scheduleSessionReminders1h = () => {
  cron.schedule('*/15 * * * *', async () => {
    try {
      logger.info('Running 1-hour session reminder job');
      
      const now = new Date();
      const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
      const in75Minutes = new Date(now.getTime() + 75 * 60 * 1000);
      
      // Find sessions starting in 1-1.25 hours
      const sessions = await Session.find({
        status: 'scheduled',
        startTime: { $gte: in1Hour, $lt: in75Minutes },
        reminderSent1h: { $ne: true },
      })
        .populate('teacher learner', 'name email')
        .lean();
      
      logger.info(`Found ${sessions.length} sessions for 1h reminders`);
      
      for (const session of sessions) {
        // Check email preferences for teacher
        const teacherPrefs = await EmailPreference.getOrCreate(session.teacher._id);
        if (teacherPrefs.isEnabled('sessionReminders')) {
          await queueSessionReminderEmail(
            session.teacher,
            session,
            session.learner,
            'teacher',
            1
          );
        }
        
        // Check email preferences for learner
        const learnerPrefs = await EmailPreference.getOrCreate(session.learner._id);
        if (learnerPrefs.isEnabled('sessionReminders')) {
          await queueSessionReminderEmail(
            session.learner,
            session,
            session.teacher,
            'learner',
            1
          );
        }
        
        // Mark reminder as sent
        await Session.findByIdAndUpdate(session._id, {
          reminderSent1h: true,
        });
      }
      
      logger.info('1-hour session reminder job completed');
    } catch (error) {
      logger.logError(error, { context: 'scheduleSessionReminders1h' });
    }
  });
};

/**
 * Send weekly digest emails
 * Runs every Monday at 9 AM
 */
export const scheduleWeeklyDigest = () => {
  cron.schedule('0 9 * * 1', async () => {
    try {
      logger.info('Running weekly digest job');
      
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      // Get all active users
      const users = await User.find({
        isActive: true,
        emailVerified: true,
      }).select('_id name email').lean();
      
      logger.info(`Sending weekly digest to ${users.length} users`);
      
      for (const user of users) {
        // Check email preferences
        const prefs = await EmailPreference.getOrCreate(user._id);
        if (!prefs.isEnabled('weeklyDigest')) {
          continue;
        }
        
        // Get user stats for the week
        const sessionsCompleted = await Session.countDocuments({
          $or: [
            { teacher: user._id },
            { learner: user._id },
          ],
          status: 'completed',
          completedAt: { $gte: oneWeekAgo },
        });
        
        const creditsEarned = await Session.aggregate([
          {
            $match: {
              teacher: user._id,
              status: 'completed',
              completedAt: { $gte: oneWeekAgo },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$credits' },
            },
          },
        ]);
        
        // Get upcoming sessions
        const upcomingSessions = await Session.find({
          $or: [
            { teacher: user._id },
            { learner: user._id },
          ],
          status: 'scheduled',
          startTime: { $gte: new Date() },
        })
          .populate('teacher learner', 'name')
          .limit(5)
          .lean();
        
        const stats = {
          sessionsCompleted,
          creditsEarned: creditsEarned[0]?.total || 0,
          newMatches: 0, // Calculate from Match model
          reviewsReceived: 0, // Calculate from Review model
          upcomingSessions: upcomingSessions.map(s => ({
            skill: s.skill,
            partner: s.teacher._id.equals(user._id) ? s.learner.name : s.teacher.name,
            date: new Date(s.startTime).toLocaleDateString(),
            time: new Date(s.startTime).toLocaleTimeString(),
          })),
        };
        
        // Only send if there's activity
        if (sessionsCompleted > 0 || upcomingSessions.length > 0) {
          await queueWeeklyDigest(user, stats);
        }
      }
      
      logger.info('Weekly digest job completed');
    } catch (error) {
      logger.logError(error, { context: 'scheduleWeeklyDigest' });
    }
  });
};

/**
 * Initialize all email jobs
 */
export const initializeEmailJobs = () => {
  logger.info('Initializing email jobs...');
  
  scheduleSessionReminders24h();
  scheduleSessionReminders1h();
  scheduleWeeklyDigest();
  
  logger.info('Email jobs initialized successfully');
};

export default {
  scheduleSessionReminders24h,
  scheduleSessionReminders1h,
  scheduleWeeklyDigest,
  initializeEmailJobs,
};
