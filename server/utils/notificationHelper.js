const { createNotification } = require('../controllers/notificationController');

// Helper function to send session request notification
const notifySessionRequest = async (teacherId, studentName, skill) => {
  await createNotification({
    user: teacherId,
    type: 'session_request',
    title: 'New Session Request',
    message: `${studentName} has requested a session for ${skill}`,
    link: '/sessions'
  });
};

// Helper function to send session accepted notification
const notifySessionAccepted = async (studentId, teacherName, skill, sessionId) => {
  await createNotification({
    user: studentId,
    type: 'session_accepted',
    title: 'Session Request Accepted',
    message: `${teacherName} has accepted your session request for ${skill}`,
    link: `/sessions`,
    relatedSession: sessionId
  });
};

// Helper function to send session declined notification
const notifySessionDeclined = async (studentId, teacherName, skill, reason) => {
  await createNotification({
    user: studentId,
    type: 'session_declined',
    title: 'Session Request Declined',
    message: `${teacherName} has declined your session request for ${skill}${reason ? `: ${reason}` : ''}`,
    link: '/sessions'
  });
};

// Helper function to send session cancelled notification
const notifySessionCancelled = async (userId, partnerName, skill, reason) => {
  await createNotification({
    user: userId,
    type: 'session_cancelled',
    title: 'Session Cancelled',
    message: `${partnerName} has cancelled the session for ${skill}${reason ? `: ${reason}` : ''}`,
    link: '/sessions'
  });
};

// Helper function to send session reminder
const notifySessionReminder = async (userId, partnerName, skill, sessionId) => {
  await createNotification({
    user: userId,
    type: 'session_reminder',
    title: 'Session Starting Soon',
    message: `Your session with ${partnerName} for ${skill} starts in 15 minutes`,
    link: '/sessions',
    relatedSession: sessionId
  });
};

// Helper function to send review received notification
const notifyReviewReceived = async (userId, reviewerName, rating) => {
  await createNotification({
    user: userId,
    type: 'review_received',
    title: 'New Review Received',
    message: `${reviewerName} left you a ${rating}-star review`,
    link: '/profile'
  });
};

// Helper function to send match found notification
const notifyMatchFound = async (userId, matchName, matchScore, matchId) => {
  await createNotification({
    user: userId,
    type: 'match_found',
    title: 'New Match Found',
    message: `You have a ${matchScore}% match with ${matchName}`,
    link: `/profile/${matchId}`
  });
};

module.exports = {
  notifySessionRequest,
  notifySessionAccepted,
  notifySessionDeclined,
  notifySessionCancelled,
  notifySessionReminder,
  notifyReviewReceived,
  notifyMatchFound
};
