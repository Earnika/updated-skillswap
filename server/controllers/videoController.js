import { RtcTokenBuilder, RtcRole } from 'agora-access-token';
import Session from '../models/Session.js';

// Agora credentials from environment variables
const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

/**
 * Check if user can join video call
 * @route GET /api/v1/video/can-join/:sessionId
 */
export const canJoinVideoCall = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(sessionId)
      .populate('teacher', 'name email')
      .populate('learner', 'name email');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is part of the session
    const isTeacher = session.teacher._id.toString() === userId.toString();
    const isLearner = session.learner._id.toString() === userId.toString();

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        canJoin: false,
        message: 'You are not authorized to join this session'
      });
    }

    // Check if session is accepted
    if (session.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        canJoin: false,
        message: 'Session must be accepted before joining video call'
      });
    }

    // Check if session time is within 15 minutes before or after scheduled time
    const now = new Date();
    const scheduledTime = new Date(session.scheduledDate);
    const timeDiff = scheduledTime - now;
    const minutesDiff = timeDiff / (1000 * 60);

    // Allow joining 15 minutes before and up to session duration after scheduled time
    if (minutesDiff > 15) {
      return res.status(400).json({
        success: false,
        canJoin: false,
        message: `Session starts in ${Math.ceil(minutesDiff)} minutes. You can join 15 minutes before the scheduled time.`
      });
    }

    if (minutesDiff < -(session.duration + 15)) {
      return res.status(400).json({
        success: false,
        canJoin: false,
        message: 'This session has ended'
      });
    }

    res.json({
      success: true,
      canJoin: true,
      message: 'You can join the video call'
    });
  } catch (error) {
    console.error('Error checking video call access:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking access'
    });
  }
};

/**
 * Get session details for video room
 * @route GET /api/v1/video/session/:sessionId
 */
export const getSessionDetails = async (req, res) => {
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

    // Check if user is part of the session
    const isTeacher = session.teacher._id.toString() === userId.toString();
    const isLearner = session.learner._id.toString() === userId.toString();

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this session'
      });
    }

    // Format session data for video room
    const sessionData = {
      _id: session._id,
      skill: session.skill,
      scheduledDate: session.scheduledDate,
      duration: session.duration,
      notes: session.notes,
      provider: {
        _id: session.teacher._id,
        name: session.teacher.name,
        email: session.teacher.email,
        avatar: session.teacher.avatar
      },
      requester: {
        _id: session.learner._id,
        name: session.learner.name,
        email: session.learner.email,
        avatar: session.learner.avatar
      }
    };

    res.json({
      success: true,
      data: sessionData
    });
  } catch (error) {
    console.error('Error fetching session details:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching session details'
    });
  }
};

/**
 * Generate Agora RTC token for video call
 * @route POST /api/v1/video/token/:sessionId
 */
export const generateToken = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id;

    if (!APP_ID || !APP_CERTIFICATE) {
      return res.status(500).json({
        success: false,
        message: 'Agora credentials not configured. Please contact administrator.'
      });
    }

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is part of the session
    const isTeacher = session.teacher.toString() === userId.toString();
    const isLearner = session.learner.toString() === userId.toString();

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to join this session'
      });
    }

    // Generate or use existing video room ID
    let videoRoomId = session.videoRoomId;
    if (!videoRoomId) {
      videoRoomId = `session_${sessionId}_${Date.now()}`;
      session.videoRoomId = videoRoomId;
      await session.save();
    }

    // Generate Agora token
    const uid = parseInt(userId.toString().slice(-8), 16); // Convert user ID to integer
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600 * 4; // 4 hours
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      APP_ID,
      APP_CERTIFICATE,
      videoRoomId,
      uid,
      role,
      privilegeExpiredTs
    );

    // Mark video call as started if not already
    if (!session.videoCallStarted) {
      session.videoCallStarted = new Date();
      await session.save();
    }

    res.json({
      success: true,
      data: {
        appId: APP_ID,
        channelName: videoRoomId,
        token: token,
        uid: uid
      }
    });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating token'
    });
  }
};

/**
 * End video call and update session
 * @route POST /api/v1/video/end/:sessionId
 */
export const endVideoCall = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { duration } = req.body; // Duration in minutes
    const userId = req.user._id;

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is part of the session
    const isTeacher = session.teacher.toString() === userId.toString();
    const isLearner = session.learner.toString() === userId.toString();

    if (!isTeacher && !isLearner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to end this session'
      });
    }

    // Update session
    session.videoCallEnded = new Date();
    session.actualDuration = duration || session.duration;
    
    // Mark session as completed if it's not already
    if (session.status === 'accepted') {
      session.status = 'completed';
    }

    await session.save();

    res.json({
      success: true,
      message: 'Video call ended successfully',
      data: {
        sessionId: session._id,
        status: session.status,
        actualDuration: session.actualDuration
      }
    });
  } catch (error) {
    console.error('Error ending video call:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while ending video call'
    });
  }
};

/**
 * Create video room when session is accepted
 * @route POST /api/v1/video/create-room/:sessionId
 */
export const createVideoRoom = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id;

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is the teacher (only teacher can create room when accepting)
    if (session.teacher.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the teacher can create a video room'
      });
    }

    // Generate video room ID
    const videoRoomId = `session_${sessionId}_${Date.now()}`;
    session.videoRoomId = videoRoomId;
    await session.save();

    res.json({
      success: true,
      message: 'Video room created successfully',
      data: {
        videoRoomId: videoRoomId
      }
    });
  } catch (error) {
    console.error('Error creating video room:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating video room'
    });
  }
};
