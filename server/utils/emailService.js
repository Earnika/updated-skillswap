/**
 * Email notification service
 * Configure nodemailer for sending session-related emails
 */

// Note: Install nodemailer with: npm install nodemailer
// For now, this is a mock implementation. In production, configure with real SMTP settings.

/**
 * Send session request notification to teacher
 */
export const sendSessionRequestEmail = async (teacher, learner, session) => {
  console.log(`📧 Email: Session request from ${learner.name} to ${teacher.name}`);
  console.log(`   Skill: ${session.skill}`);
  console.log(`   Date: ${session.scheduledDate}`);
  
  // TODO: Implement with nodemailer
  // const transporter = nodemailer.createTransport({ ... });
  // await transporter.sendMail({ ... });
  
  return { sent: true, mock: true };
};

/**
 * Send session acceptance notification to learner
 */
export const sendSessionAcceptedEmail = async (learner, teacher, session) => {
  console.log(`📧 Email: Session accepted by ${teacher.name} for ${learner.name}`);
  console.log(`   Meeting Link: ${session.meetingLink}`);
  
  return { sent: true, mock: true };
};

/**
 * Send session decline notification to learner
 */
export const sendSessionDeclinedEmail = async (learner, teacher, session, reason) => {
  console.log(`📧 Email: Session declined by ${teacher.name}`);
  console.log(`   Reason: ${reason || 'Not specified'}`);
  
  return { sent: true, mock: true };
};

/**
 * Send session cancellation notification
 */
export const sendSessionCancelledEmail = async (recipient, session, cancelledBy, reason) => {
  console.log(`📧 Email: Session cancelled by ${cancelledBy.name}`);
  console.log(`   Reason: ${reason || 'Not specified'}`);
  
  return { sent: true, mock: true };
};

/**
 * Send session reminder (24 hours before)
 */
export const sendSessionReminderEmail = async (user, session) => {
  console.log(`📧 Email: Session reminder for ${user.name}`);
  console.log(`   Tomorrow at ${session.scheduledDate}`);
  
  return { sent: true, mock: true };
};

/**
 * Send session completion notification
 */
export const sendSessionCompletedEmail = async (user, session) => {
  console.log(`📧 Email: Session completed for ${user.name}`);
  console.log(`   Please leave a review!`);
  
  return { sent: true, mock: true };
};
