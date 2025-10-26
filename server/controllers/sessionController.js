import Session from '../models/Session.js';
import User from '../models/User.js';
import { generateMeetingLink } from '../utils/meetingLinkGenerator.js';
import {
  sendSessionRequestEmail,
  sendSessionAcceptedEmail,
  sendSessionDeclinedEmail,
  sendSessionCancelledEmail,
  sendSessionCompletedEmail
} from '../utils/emailService.js';

/**
 * @desc    Create a session request (learner requests from teacher)
 * @route   POST /api/sessions/request
 * @access  Private
 */
export const createSessionRequest = async (req, res) => {
  try {
    const { teacherId, skill, scheduledDate, duration, notes, creditsUsed = 1 } = req.body;
    const learnerId = req.user._id;

    // Validate learner and teacher are different
    if (learnerId.toString() === teacherId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot create a session with yourself'
      });
    }

    // Get learner and teacher
    const learner = await User.findById(learnerId);
    const teacher = await User.findById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check if learner has enough credits
    if (learner.skillCredits < creditsUsed) {
      return res.status(400).json({
        success: false,
        message: `Insufficient credits. You have ${learner.skillCredits} credits, but need ${creditsUsed}`,
        currentCredits: learner.skillCredits,
        required: creditsUsed
      });
    }

    // Check if teacher offers the requested skill
    const teacherOffersSkill = teacher.skillsOffered.some(
      offered => offered.name.toLowerCase() === skill.toLowerCase()
    );

    if (!teacherOffersSkill) {
      return res.status(400).json({
        success: false,
        message: `Teacher does not offer the skill: ${skill}`
      });
    }

    // Check for scheduling conflicts (teacher's existing sessions)
    const requestedDate = new Date(scheduledDate);
    const requestedEndTime = new Date(requestedDate.getTime() + duration * 60000);

    const conflictingSessions = await Session.find({
      teacher: teacherId,
      status: { $in: ['pending', 'accepted'] },
      scheduledDate: {
        $gte: new Date(requestedDate.getTime() - 240 * 60000), // 4 hours before
        $lte: new Date(requestedDate.getTime() + 240 * 60000)  // 4 hours after
      }
    });

    for (const existingSession of conflictingSessions) {
      const existingStart = new Date(existingSession.scheduledDate);
      const existingEnd = new Date(existingStart.getTime() + existingSession.duration * 60000);

      // Check for overlap
      if (
        (requestedDate >= existingStart && requestedDate < existingEnd) ||
        (requestedEndTime > existingStart && requestedEndTime <= existingEnd) ||
        (requestedDate <= existingStart && requestedEndTime >= existingEnd)
      ) {
        return res.status(409).json({
          success: false,
          message: 'Teacher has a conflicting session at this time',
          conflictingSession: {
            scheduledDate: existingSession.scheduledDate,
            duration: existingSession.duration
          }
        });
      }
    }

    // Create session
    const session = await Session.create({
      teacher: teacherId,
      learner: learnerId,
      skill,
      scheduledDate,
      duration,
      notes,
      creditsUsed,
      status: 'pending'
    });

    // Send notification to teacher
    await sendSessionRequestEmail(teacher, learner, session);

    // Populate user details
    await session.populate('teacher', 'name email avatar');
    await session.populate('learner', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Session request created successfully',
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Create session request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating session request',
      error: error.message
    });
  }
};

/**
 * @desc    Accept a session request (teacher accepts)
 * @route   PUT /api/sessions/:sessionId/accept
 * @access  Private
 */
export const acceptSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const teacherId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email avatar')
      .populate('learner', 'name email avatar skillCredits');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify current user is the teacher
    if (!session.teacher._id.equals(teacherId)) {
      return res.status(403).json({
        success: false,
        message: 'Only the teacher can accept this session'
      });
    }

    // Check if session is in pending status
    if (session.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept session with status: ${session.status}`
      });
    }

    // Verify learner still has enough credits
    const learner = await User.findById(session.learner._id);
    if (learner.skillCredits < session.creditsUsed) {
      return res.status(400).json({
        success: false,
        message: 'Learner no longer has enough credits'
      });
    }

    // Deduct credits from learner
    learner.skillCredits -= session.creditsUsed;
    await learner.save();

    // Generate meeting link
    const meetingLink = generateMeetingLink(session);

    // Generate video room ID for Agora
    const videoRoomId = `session_${sessionId}_${Date.now()}`;

    // Update session
    session.status = 'accepted';
    session.meetingLink = meetingLink;
    session.videoRoomId = videoRoomId;
    await session.save();

    // Send notification to learner
    await sendSessionAcceptedEmail(learner, session.teacher, session);

    res.status(200).json({
      success: true,
      message: 'Session accepted successfully',
      data: {
        session,
        learnerCreditsRemaining: learner.skillCredits
      }
    });
  } catch (error) {
    console.error('Accept session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error accepting session',
      error: error.message
    });
  }
};

/**
 * @desc    Decline a session request (teacher declines)
 * @route   PUT /api/sessions/:sessionId/decline
 * @access  Private
 */
export const declineSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { reason } = req.body;
    const teacherId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email avatar')
      .populate('learner', 'name email avatar');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify current user is the teacher
    if (!session.teacher._id.equals(teacherId)) {
      return res.status(403).json({
        success: false,
        message: 'Only the teacher can decline this session'
      });
    }

    // Check if session is in pending status
    if (session.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot decline session with status: ${session.status}`
      });
    }

    // Update session
    session.status = 'cancelled';
    if (reason) {
      session.notes = `Declined by teacher. Reason: ${reason}`;
    }
    await session.save();

    // Send notification to learner
    await sendSessionDeclinedEmail(session.learner, session.teacher, session, reason);

    res.status(200).json({
      success: true,
      message: 'Session declined successfully',
      data: {
        session
      }
    });
  } catch (error) {
    console.error('Decline session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error declining session',
      error: error.message
    });
  }
};

/**
 * @desc    Cancel a session (either party can cancel)
 * @route   PUT /api/sessions/:sessionId/cancel
 * @access  Private
 */
export const cancelSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { reason } = req.body;
    const userId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email avatar')
      .populate('learner', 'name email avatar skillCredits');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify current user is part of this session
    const isTeacher = session.teacher._id.equals(userId);
    const isLearner = session.learner._id.equals(userId);

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this session'
      });
    }

    // Check if session can be cancelled
    if (session.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Session is already cancelled'
      });
    }

    if (session.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed session'
      });
    }

    // Check if cancellation is more than 24 hours before session
    const hoursUntilSession = (new Date(session.scheduledDate) - new Date()) / (1000 * 60 * 60);
    const shouldRefund = hoursUntilSession > 24 && session.status === 'accepted';

    // Refund credits if applicable
    if (shouldRefund) {
      const learner = await User.findById(session.learner._id);
      learner.skillCredits += session.creditsUsed;
      await learner.save();
    }

    // Update session
    session.status = 'cancelled';
    const cancelledBy = isTeacher ? session.teacher : session.learner;
    session.notes = `${session.notes ? session.notes + '\n' : ''}Cancelled by ${cancelledBy.name}. ${reason ? `Reason: ${reason}` : ''}`;
    await session.save();

    // Send notifications
    const recipient = isTeacher ? session.learner : session.teacher;
    await sendSessionCancelledEmail(recipient, session, cancelledBy, reason);

    res.status(200).json({
      success: true,
      message: 'Session cancelled successfully',
      data: {
        session,
        creditsRefunded: shouldRefund ? session.creditsUsed : 0,
        refundReason: shouldRefund ? 'Cancelled more than 24 hours in advance' : 'No refund (less than 24 hours notice)'
      }
    });
  } catch (error) {
    console.error('Cancel session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling session',
      error: error.message
    });
  }
};

/**
 * @desc    Mark session as completed
 * @route   PUT /api/sessions/:sessionId/complete
 * @access  Private
 */
export const completeSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email avatar')
      .populate('learner', 'name email avatar');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify current user is part of this session
    const isTeacher = session.teacher._id.equals(userId);
    const isLearner = session.learner._id.equals(userId);

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to complete this session'
      });
    }

    // Check if session is accepted
    if (session.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: `Cannot complete session with status: ${session.status}`
      });
    }

    // Check if session date has passed
    if (new Date(session.scheduledDate) > new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot complete a session that hasn\'t occurred yet'
      });
    }

    // Update session
    session.status = 'completed';
    await session.save();

    // Award credit to teacher
    const teacher = await User.findById(session.teacher._id);
    teacher.skillCredits += session.creditsUsed;
    await teacher.save();

    // Send notifications
    await sendSessionCompletedEmail(session.learner, session);
    await sendSessionCompletedEmail(session.teacher, session);

    res.status(200).json({
      success: true,
      message: 'Session marked as completed',
      data: {
        session,
        teacherCreditsEarned: session.creditsUsed
      }
    });
  } catch (error) {
    console.error('Complete session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing session',
      error: error.message
    });
  }
};

/**
 * @desc    Get all sessions for current user with filters
 * @route   GET /api/sessions/my-sessions
 * @access  Private
 */
export const getUserSessions = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, startDate, endDate, type = 'all' } = req.query;

    // Build query
    const query = {
      $or: [
        { teacher: userId },
        { learner: userId }
      ]
    };

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.scheduledDate = {};
      if (startDate) {
        query.scheduledDate.$gte = new Date(startDate);
      }
      if (endDate) {
        query.scheduledDate.$lte = new Date(endDate);
      }
    }

    // Filter by type (upcoming/past)
    if (type === 'upcoming') {
      query.scheduledDate = { $gte: new Date() };
      query.status = { $in: ['pending', 'accepted'] };
    } else if (type === 'past') {
      query.scheduledDate = { $lt: new Date() };
    }

    const sessions = await Session.find(query)
      .populate('teacher', 'name email avatar rating')
      .populate('learner', 'name email avatar rating')
      .sort({ scheduledDate: -1 });

    // Categorize sessions
    const categorized = {
      upcoming: [],
      past: [],
      pending: []
    };

    sessions.forEach(session => {
      if (session.status === 'pending') {
        categorized.pending.push(session);
      } else if (new Date(session.scheduledDate) >= new Date() && session.status === 'accepted') {
        categorized.upcoming.push(session);
      } else {
        categorized.past.push(session);
      }
    });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: {
        sessions,
        categorized
      }
    });
  } catch (error) {
    console.error('Get user sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching sessions',
      error: error.message
    });
  }
};

/**
 * @desc    Get specific session details
 * @route   GET /api/sessions/:sessionId
 * @access  Private
 */
export const getSessionDetails = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email avatar bio location rating totalReviews skillsOffered')
      .populate('learner', 'name email avatar bio location rating totalReviews');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify current user is part of this session
    const isTeacher = session.teacher._id.equals(userId);
    const isLearner = session.learner._id.equals(userId);

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this session'
      });
    }

    // Add helper flags
    const sessionData = session.toObject();
    sessionData.isTeacher = isTeacher;
    sessionData.isLearner = isLearner;
    sessionData.canCancel = session.canBeCancelled();
    sessionData.isUpcoming = session.isUpcoming();

    res.status(200).json({
      success: true,
      data: {
        session: sessionData
      }
    });
  } catch (error) {
    console.error('Get session details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching session details',
      error: error.message
    });
  }
};
