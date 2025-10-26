# Video Call Functionality - Setup Guide

## Overview
This guide explains how to set up and use the video call functionality for learning sessions using Agora.io.

## Features Implemented

### ✅ Backend Features
- **Video Controller** (`/server/controllers/videoController.js`)
  - Token generation for Agora RTC
  - Session access validation (15-minute window before session)
  - Video room creation and management
  - Session completion tracking
  
- **Video Routes** (`/server/routes/video.js`)
  - `GET /api/v1/video/can-join/:sessionId` - Check if user can join
  - `GET /api/v1/video/session/:sessionId` - Get session details
  - `POST /api/v1/video/token/:sessionId` - Generate Agora token
  - `POST /api/v1/video/end/:sessionId` - End video call
  - `POST /api/v1/video/create-room/:sessionId` - Create video room

- **Session Model Updates**
  - `videoRoomId` - Unique identifier for Agora channel
  - `videoCallStarted` - Timestamp when call started
  - `videoCallEnded` - Timestamp when call ended
  - `actualDuration` - Actual duration of the call in minutes

### ✅ Frontend Features
- **VideoCall Component** (`/frontend/src/components/video/VideoCall.jsx`)
  - Real-time video/audio streaming
  - Mute/unmute audio
  - Turn on/off video
  - Screen sharing
  - Picture-in-picture mode
  - Raise hand feature
  - Connection quality indicator
  - Session timer
  
- **VideoRoom Page** (`/frontend/src/pages/VideoRoom.jsx`)
  - Full-screen video interface
  - Session information sidebar
  - Chat panel for text messaging
  - First-time user instructions modal
  - Automatic session completion on call end

- **SessionCard Integration**
  - "Join Video Call" button (enabled 15 minutes before session)
  - Time countdown until join is available
  - Automatic navigation to video room

## Installation & Setup

### Step 1: Install Backend Dependencies

```bash
cd server
npm install agora-access-token
```

### Step 2: Get Agora Credentials

1. **Create Agora Account**
   - Go to https://www.agora.io/
   - Sign up for a free account
   - Create a new project

2. **Get App ID and Certificate**
   - In your Agora Console, go to "Projects"
   - Click on your project
   - Copy the **App ID**
   - Enable **App Certificate** and copy it

### Step 3: Configure Environment Variables

Add the following to your `/server/.env` file:

```env
# Agora.io Credentials for Video Calls
AGORA_APP_ID=your_agora_app_id_here
AGORA_APP_CERTIFICATE=your_agora_app_certificate_here
```

Replace `your_agora_app_id_here` and `your_agora_app_certificate_here` with your actual credentials from Agora Console.

### Step 4: Frontend Dependencies (Already Installed)

The frontend already has the required dependencies:
- `agora-rtc-react@^2.2.0`
- `agora-rtc-sdk-ng@^4.19.0`

If you need to reinstall:
```bash
cd frontend
npm install agora-rtc-react agora-rtc-sdk-ng
```

### Step 5: Restart Server

```bash
cd server
npm run dev
```

## How It Works

### 1. Session Creation & Acceptance
- When a learner requests a session, it's created with `status: 'pending'`
- When the teacher accepts, a `videoRoomId` is automatically generated
- Credits are deducted from the learner's account

### 2. Joining Video Call
- Users can join **15 minutes before** the scheduled time
- Users can join **up to the session duration** after scheduled time
- The "Join Video Call" button appears on the session card when available

### 3. Video Call Flow
```
1. User clicks "Join Video Call" → Navigate to /video-room/:sessionId
2. Backend validates access → Check time window and user authorization
3. Generate Agora token → Create unique token for the session
4. Initialize Agora client → Connect to video channel
5. Start video/audio streams → Begin the session
6. End call → Mark session as completed, save actual duration
```

### 4. Session Completion
- When a user leaves the call, the session is automatically marked as `completed`
- The actual duration is recorded
- Users are redirected back to the sessions page

## API Endpoints

### Check Join Eligibility
```http
GET /api/v1/video/can-join/:sessionId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "canJoin": true,
  "message": "You can join the video call"
}
```

### Get Session Details
```http
GET /api/v1/video/session/:sessionId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "skill": "JavaScript",
    "duration": 60,
    "provider": { ... },
    "requester": { ... }
  }
}
```

### Generate Video Token
```http
POST /api/v1/video/token/:sessionId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "appId": "...",
    "channelName": "session_...",
    "token": "...",
    "uid": 12345
  }
}
```

### End Video Call
```http
POST /api/v1/video/end/:sessionId
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "duration": 45
}

Response:
{
  "success": true,
  "message": "Video call ended successfully",
  "data": {
    "sessionId": "...",
    "status": "completed",
    "actualDuration": 45
  }
}
```

## Video Call Controls

### During a Call
- **Microphone** - Click to mute/unmute audio
- **Camera** - Click to turn video on/off
- **Screen Share** - Share your screen with the other participant
- **Raise Hand** - Signal that you have a question
- **Picture-in-Picture** - Minimize video to small window
- **Settings** - View connection quality and participant count
- **Leave Call** - End the session (red phone button)

### Sidebars
- **Session Info** (Left) - View skill, participants, duration, and notes
- **Chat** (Right) - Send text messages during the call

## Troubleshooting

### Video Call Not Starting
1. **Check Agora Credentials**
   - Ensure `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE` are set in `.env`
   - Verify credentials are correct in Agora Console

2. **Check Browser Permissions**
   - Allow camera and microphone access when prompted
   - Check browser settings if permissions were denied

3. **Check Time Window**
   - Ensure you're within 15 minutes of the scheduled time
   - Check that the session status is `accepted`

### Connection Quality Issues
- Check your internet connection
- Close other bandwidth-heavy applications
- Try disabling video and using audio only
- Use wired connection instead of WiFi if possible

### No Video/Audio from Other Participant
- Ask them to check their camera/microphone permissions
- Verify they've enabled their camera/microphone in the call
- Check if they're experiencing connection issues

## Security Considerations

1. **Token Expiration**: Agora tokens expire after 4 hours
2. **Access Control**: Only session participants can join
3. **Time Window**: Calls can only be joined within the allowed time window
4. **User Validation**: Backend validates user authorization for each request

## Alternative Solutions (Not Implemented)

If you prefer a different video solution, you can consider:

### Daily.co
- Simpler implementation
- Install: `npm install @daily-co/daily-js`
- Get API key from https://www.daily.co/

### Zoom API
- More complex but familiar UX
- Requires Zoom SDK integration
- Get credentials from https://marketplace.zoom.us/

## Testing

### Test Video Call Locally
1. Create two user accounts
2. One user creates a skill and makes it available
3. Other user requests a session
4. First user accepts the session
5. Wait until 15 minutes before scheduled time (or modify time window for testing)
6. Both users click "Join Video Call"
7. Test all controls (mute, video, screen share, etc.)

### Test Time Window
- Try joining more than 15 minutes before → Should be disabled
- Try joining within 15 minutes → Should work
- Try joining after session duration → Should show error

## Support

For issues with:
- **Agora Integration**: Check [Agora Documentation](https://docs.agora.io/)
- **Backend Issues**: Review server logs and API responses
- **Frontend Issues**: Check browser console for errors

## Future Enhancements

Potential features to add:
- [ ] Session recording (with user consent)
- [ ] Background blur/replacement
- [ ] Virtual whiteboard
- [ ] File sharing during call
- [ ] Call quality analytics
- [ ] Automatic session reminders
- [ ] Post-session feedback

---

**Note**: Make sure to keep your Agora credentials secure and never commit them to version control!
