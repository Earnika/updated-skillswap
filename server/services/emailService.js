import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import { sendEmail } from '../config/email.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load and compile email template
 */
const loadTemplate = (templateName) => {
  try {
    const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
    const templateContent = fs.readFileSync(templatePath, 'utf-8');
    return Handlebars.compile(templateContent);
  } catch (error) {
    logger.logError(error, { context: 'loadTemplate', templateName });
    throw error;
  }
};

/**
 * Load base template
 */
const loadBaseTemplate = () => {
  const basePath = path.join(__dirname, '../templates/emails/base.hbs');
  const baseContent = fs.readFileSync(basePath, 'utf-8');
  return Handlebars.compile(baseContent);
};

/**
 * Render email with base template
 */
const renderEmail = (templateName, data) => {
  const contentTemplate = loadTemplate(templateName);
  const baseTemplate = loadBaseTemplate();
  
  const content = contentTemplate(data);
  
  return baseTemplate({
    ...data,
    content,
    year: new Date().getFullYear(),
    showUnsubscribe: data.showUnsubscribe !== false,
    unsubscribeUrl: data.unsubscribeUrl || `${process.env.CLIENT_URL}/unsubscribe/${data.userId}`,
    preferencesUrl: data.preferencesUrl || `${process.env.CLIENT_URL}/settings/notifications`,
  });
};

/**
 * Generate plain text version from HTML
 */
const htmlToText = (html) => {
  return html
    .replace(/<style[^>]*>.*<\/style>/gm, '')
    .replace(/<script[^>]*>.*<\/script>/gm, '')
    .replace(/<[^>]+>/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Send welcome email
 */
export const sendWelcomeEmail = async (user) => {
  try {
    const html = renderEmail('welcome', {
      userName: user.name,
      profileUrl: `${process.env.CLIENT_URL}/profile`,
      userId: user._id,
      subject: 'Welcome to SkillSwap Network!',
    });

    await sendEmail({
      to: user.email,
      subject: 'Welcome to SkillSwap Network! 🎉',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_WELCOME_SENT', { userId: user._id });
  } catch (error) {
    logger.logError(error, { context: 'sendWelcomeEmail', userId: user._id });
    throw error;
  }
};

/**
 * Send email verification
 */
export const sendVerificationEmail = async (user, token) => {
  try {
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
    
    const html = renderEmail('verification', {
      userName: user.name,
      verificationUrl,
      userId: user._id,
      subject: 'Verify Your Email Address',
      showUnsubscribe: false,
    });

    await sendEmail({
      to: user.email,
      subject: 'Verify Your Email Address 📧',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_VERIFICATION_SENT', { userId: user._id });
  } catch (error) {
    logger.logError(error, { context: 'sendVerificationEmail', userId: user._id });
    throw error;
  }
};

/**
 * Send session request email
 */
export const sendSessionRequestEmail = async (learner, teacher, session) => {
  try {
    const html = renderEmail('session-request', {
      teacherName: teacher.name,
      learnerName: learner.name,
      skillName: session.skill,
      sessionDate: new Date(session.startTime).toLocaleDateString(),
      sessionTime: new Date(session.startTime).toLocaleTimeString(),
      duration: session.duration,
      message: session.message,
      acceptUrl: `${process.env.CLIENT_URL}/sessions/${session._id}/accept`,
      declineUrl: `${process.env.CLIENT_URL}/sessions/${session._id}/decline`,
      userId: teacher._id,
      subject: 'New Session Request',
    });

    await sendEmail({
      to: teacher.email,
      subject: `New Session Request from ${learner.name} 📚`,
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_SESSION_REQUEST_SENT', { 
      sessionId: session._id,
      teacherId: teacher._id,
      learnerId: learner._id,
    });
  } catch (error) {
    logger.logError(error, { context: 'sendSessionRequestEmail', sessionId: session._id });
    throw error;
  }
};

/**
 * Send session accepted email
 */
export const sendSessionAcceptedEmail = async (learner, teacher, session) => {
  try {
    const html = renderEmail('session-accepted', {
      learnerName: learner.name,
      teacherName: teacher.name,
      skillName: session.skill,
      sessionDate: new Date(session.startTime).toLocaleDateString(),
      sessionTime: new Date(session.startTime).toLocaleTimeString(),
      duration: session.duration,
      meetingLink: session.meetingLink,
      sessionUrl: `${process.env.CLIENT_URL}/sessions/${session._id}`,
      userId: learner._id,
      subject: 'Session Confirmed',
    });

    await sendEmail({
      to: learner.email,
      subject: 'Session Confirmed! ✅',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_SESSION_ACCEPTED_SENT', { 
      sessionId: session._id,
      learnerId: learner._id,
    });
  } catch (error) {
    logger.logError(error, { context: 'sendSessionAcceptedEmail', sessionId: session._id });
    throw error;
  }
};

/**
 * Send session reminder email
 */
export const sendSessionReminderEmail = async (user, session, partner, role, hoursUntil) => {
  try {
    const timeUntil = hoursUntil === 24 ? 'in 24 hours' : 'in 1 hour';
    
    const html = renderEmail('session-reminder', {
      userName: user.name,
      partnerName: partner.name,
      roleLabel: role === 'teacher' ? 'Learning from' : 'Teaching to',
      skillName: session.skill,
      sessionDate: new Date(session.startTime).toLocaleDateString(),
      sessionTime: new Date(session.startTime).toLocaleTimeString(),
      duration: session.duration,
      meetingLink: session.meetingLink,
      sessionUrl: `${process.env.CLIENT_URL}/sessions/${session._id}`,
      timeUntil,
      userId: user._id,
      subject: 'Session Reminder',
    });

    await sendEmail({
      to: user.email,
      subject: `Session Reminder: ${timeUntil} ⏰`,
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_SESSION_REMINDER_SENT', { 
      sessionId: session._id,
      userId: user._id,
      hoursUntil,
    });
  } catch (error) {
    logger.logError(error, { context: 'sendSessionReminderEmail', sessionId: session._id });
    throw error;
  }
};

/**
 * Send review request email
 */
export const sendReviewRequestEmail = async (user, partner, session) => {
  try {
    const html = renderEmail('review-request', {
      userName: user.name,
      partnerName: partner.name,
      skillName: session.skill,
      sessionDate: new Date(session.completedAt).toLocaleDateString(),
      duration: session.duration,
      reviewUrl: `${process.env.CLIENT_URL}/sessions/${session._id}/review`,
      userId: user._id,
      subject: 'Review Your Session',
    });

    await sendEmail({
      to: user.email,
      subject: 'How Was Your Session? ⭐',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_REVIEW_REQUEST_SENT', { 
      sessionId: session._id,
      userId: user._id,
    });
  } catch (error) {
    logger.logError(error, { context: 'sendReviewRequestEmail', sessionId: session._id });
    throw error;
  }
};

/**
 * Send new match email
 */
export const sendNewMatchEmail = async (user, match, matchedUser) => {
  try {
    const html = renderEmail('new-match', {
      userName: user.name,
      matchName: matchedUser.name,
      matchBio: matchedUser.bio,
      canTeach: matchedUser.skills.teaching.join(', '),
      wantsToLearn: matchedUser.skills.learning.join(', '),
      matchScore: match.score,
      location: matchedUser.location,
      matchUrl: `${process.env.CLIENT_URL}/matches/${match._id}`,
      reasons: match.reasons || [],
      userId: user._id,
      subject: 'New Match Found',
    });

    await sendEmail({
      to: user.email,
      subject: 'New Match Found! 🎯',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_NEW_MATCH_SENT', { 
      matchId: match._id,
      userId: user._id,
    });
  } catch (error) {
    logger.logError(error, { context: 'sendNewMatchEmail', matchId: match._id });
    throw error;
  }
};

/**
 * Send weekly digest email
 */
export const sendWeeklyDigest = async (user, stats) => {
  try {
    const html = renderEmail('weekly-digest', {
      userName: user.name,
      sessionsCompleted: stats.sessionsCompleted || 0,
      creditsEarned: stats.creditsEarned || 0,
      newMatches: stats.newMatches || 0,
      reviewsReceived: stats.reviewsReceived || 0,
      upcomingSessions: stats.upcomingSessions || [],
      dashboardUrl: `${process.env.CLIENT_URL}/dashboard`,
      userId: user._id,
      subject: 'Your Weekly Summary',
    });

    await sendEmail({
      to: user.email,
      subject: 'Your Weekly SkillSwap Summary 📊',
      html,
      text: htmlToText(html),
    });

    logger.logBusinessEvent('EMAIL_WEEKLY_DIGEST_SENT', { userId: user._id });
  } catch (error) {
    logger.logError(error, { context: 'sendWeeklyDigest', userId: user._id });
    throw error;
  }
};

export default {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendSessionRequestEmail,
  sendSessionAcceptedEmail,
  sendSessionReminderEmail,
  sendReviewRequestEmail,
  sendNewMatchEmail,
  sendWeeklyDigest,
};
