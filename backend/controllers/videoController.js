const { RtcTokenBuilder, RtcRole } = require('agora-token');
const Booking = require('../models/Booking');

/**
 * @desc    Generate Agora RTC token for video session
 * @route   POST /api/v1/video/token/:sessionId
 * @access  Private
 */
exports.generateToken = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id.toString();

    // Get Agora credentials from environment
    const appId = process.env.AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
      return res.status(500).json({
        success: false,
        message: 'Agora credentials not configured. Please contact administrator.',
      });
    }

    // Verify session exists and user is participant
    const session = await Booking.findById(sessionId)
      .populate('requester', 'name')
      .populate('provider', 'name');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Check if user is part of this session
    const isParticipant =
      session.requester._id.toString() === userId ||
      session.provider._id.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to join this session',
      });
    }

    // Check session status
    if (session.status !== 'accepted' && session.status !== 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'Session must be accepted before joining video call',
      });
    }

    // Check if session time is within allowed window (15 minutes before to 1 hour after)
    const now = new Date();
    const sessionStart = new Date(session.startTime);
    const fifteenMinutesBefore = new Date(sessionStart.getTime() - 15 * 60 * 1000);
    const oneHourAfter = new Date(sessionStart.getTime() + 60 * 60 * 1000);

    if (now < fifteenMinutesBefore) {
      return res.status(400).json({
        success: false,
        message: 'You can join the session 15 minutes before the scheduled time',
        canJoinAt: fifteenMinutesBefore,
      });
    }

    if (now > oneHourAfter) {
      return res.status(400).json({
        success: false,
        message: 'This session has ended',
      });
    }

    // Generate channel name (use session ID)
    const channelName = sessionId;

    // Generate unique user account (use MongoDB user ID)
    const account = userId;

    // Token expiration time (24 hours from now)
    const expirationTimeInSeconds = Math.floor(Date.now() / 1000) + 24 * 3600;

    // Build token with publisher role (can send and receive)
    const token = RtcTokenBuilder.buildTokenWithAccount(
      appId,
      appCertificate,
      channelName,
      account,
      RtcRole.PUBLISHER,
      expirationTimeInSeconds
    );

    // Update session status to in-progress if not already
    if (session.status === 'accepted') {
      session.status = 'in-progress';
      await session.save();
    }

    res.status(200).json({
      success: true,
      data: {
        token,
        channelName,
        appId,
        uid: account,
        expiresAt: new Date(expirationTimeInSeconds * 1000),
        session: {
          id: session._id,
          requester: session.requester,
          provider: session.provider,
          skill: session.skill,
          startTime: session.startTime,
          duration: session.duration,
        },
      },
    });
  } catch (error) {
    console.error('Error generating video token:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    End video session and mark as completed
 * @route   POST /api/v1/video/end/:sessionId
 * @access  Private
 */
exports.endSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id.toString();
    const { duration, recordingUrl } = req.body;

    const session = await Booking.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Check if user is part of this session
    const isParticipant =
      session.requester.toString() === userId ||
      session.provider.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to end this session',
      });
    }

    // Update session
    session.status = 'completed';
    session.actualDuration = duration || session.duration;
    
    if (recordingUrl) {
      session.recordingUrl = recordingUrl;
    }

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Session ended successfully',
      data: session,
    });
  } catch (error) {
    console.error('Error ending session:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get session details for video room
 * @route   GET /api/v1/video/session/:sessionId
 * @access  Private
 */
exports.getSessionDetails = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id.toString();

    const session = await Booking.findById(sessionId)
      .populate('requester', 'name avatar email')
      .populate('provider', 'name avatar email')
      .populate('skill', 'title category');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Check if user is part of this session
    const isParticipant =
      session.requester._id.toString() === userId ||
      session.provider._id.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this session',
      });
    }

    res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error('Error getting session details:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Check if user can join session
 * @route   GET /api/v1/video/can-join/:sessionId
 * @access  Private
 */
exports.canJoinSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user._id.toString();

    const session = await Booking.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Check if user is part of this session
    const isParticipant =
      session.requester.toString() === userId ||
      session.provider.toString() === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        canJoin: false,
        message: 'You are not authorized to join this session',
      });
    }

    // Check session status
    if (session.status !== 'accepted' && session.status !== 'in-progress') {
      return res.status(200).json({
        success: true,
        canJoin: false,
        message: 'Session must be accepted before joining',
      });
    }

    // Check time window
    const now = new Date();
    const sessionStart = new Date(session.startTime);
    const fifteenMinutesBefore = new Date(sessionStart.getTime() - 15 * 60 * 1000);
    const oneHourAfter = new Date(sessionStart.getTime() + 60 * 60 * 1000);

    if (now < fifteenMinutesBefore) {
      return res.status(200).json({
        success: true,
        canJoin: false,
        message: 'You can join 15 minutes before the session',
        canJoinAt: fifteenMinutesBefore,
        minutesUntilJoin: Math.ceil((fifteenMinutesBefore - now) / 60000),
      });
    }

    if (now > oneHourAfter) {
      return res.status(200).json({
        success: true,
        canJoin: false,
        message: 'This session has ended',
      });
    }

    res.status(200).json({
      success: true,
      canJoin: true,
      message: 'You can join the session now',
    });
  } catch (error) {
    console.error('Error checking join status:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
