# Video Call System Documentation

## Overview

A comprehensive video call system built with Agora.io for the SkillSwap Network application, enabling users to conduct live learning sessions with high-quality audio and video.

## Features Implemented

### ✅ Core Video Features

1. **Real-Time Video & Audio**
   - HD video streaming
   - Crystal-clear audio
   - Automatic quality adjustment based on network

2. **Video Controls**
   - Mute/unmute microphone
   - Turn camera on/off
   - Screen sharing
   - Picture-in-Picture mode
   - Raise hand indicator

3. **Session Management**
   - Token-based authentication
   - Time-window access control (15 min before to 1 hour after)
   - Automatic session completion
   - Duration tracking

4. **User Interface**
   - Full-screen video interface
   - Session information sidebar
   - In-call text chat
   - Connection quality indicator
   - Session timer
   - Participant overlays

5. **First-Time User Experience**
   - Instructions modal
   - Permission guidance
   - Best practices tips

## Architecture

### Backend Components

#### 1. Video Controller (`backend/controllers/videoController.js`)

**Functions:**
- `generateToken` - Creates Agora RTC token for secure access
- `endSession` - Marks session as completed
- `getSessionDetails` - Retrieves session information
- `canJoinSession` - Validates if user can join

**Security:**
- JWT authentication required
- Participant verification
- Time-window validation
- Status checks

#### 2. Video Routes (`backend/routes/videoRoutes.js`)

```
POST /api/v1/video/token/:sessionId        - Generate token
POST /api/v1/video/end/:sessionId          - End session
GET  /api/v1/video/session/:sessionId      - Get session details
GET  /api/v1/video/can-join/:sessionId     - Check join eligibility
```

#### 3. Updated Booking Model

**New Fields:**
- `videoRoomId` - Unique room identifier
- `actualDuration` - Actual call duration
- `recordingUrl` - Recording link (if enabled)
- `status` - Added 'accepted' and 'in-progress' states

### Frontend Components

#### 1. VideoCall Component (`frontend/src/components/video/VideoCall.jsx`)

**Features:**
- Agora RTC SDK integration
- Local and remote video streams
- Audio/video controls
- Screen sharing
- Picture-in-Picture
- Hand raise
- Connection quality monitoring
- Session timer

**Controls:**
- 🎤 Mute/Unmute audio
- 📹 Turn video on/off
- 🖥️ Share screen
- ✋ Raise hand
- 📐 Picture-in-Picture
- ⚙️ Settings
- 📞 Leave call

#### 2. VideoRoom Page (`frontend/src/pages/VideoRoom.jsx`)

**Layout:**
- Full-screen video area
- Session info sidebar (collapsible)
- Text chat panel (collapsible)
- Control bar at bottom
- First-time instructions modal

**Session Info Displays:**
- Skill being taught
- Participants (provider & learner)
- Scheduled duration
- Session notes

## Installation & Setup

### 1. Get Agora Credentials

1. Go to [Agora.io](https://www.agora.io/)
2. Sign up for a free account
3. Create a new project
4. Get your **App ID** and **App Certificate**

### 2. Backend Setup

**Install Dependencies:**
```bash
cd backend
npm install
```

**Update `.env` file:**
```env
AGORA_APP_ID=your_agora_app_id_here
AGORA_APP_CERTIFICATE=your_agora_app_certificate_here
```

### 3. Frontend Setup

**Install Dependencies:**
```bash
cd frontend
npm install
```

**No additional configuration needed** - frontend gets App ID from backend token response.

### 4. Start Servers

```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

## Usage Flow

### 1. Schedule Session
- User books a session through the booking system
- Session status: `pending`

### 2. Accept Session
- Provider accepts the booking
- Session status changes to: `accepted`
- Video room ID is generated

### 3. Join Video Call
- **15 minutes before** scheduled time, "Join Video Call" button appears
- Click button to enter video room
- First-time users see instructions modal
- Browser requests camera/microphone permissions

### 4. In Session
- Video call starts automatically
- Use controls to manage audio/video
- Share screen if needed
- Use chat for text messages
- Raise hand to signal questions

### 5. End Session
- Click "Leave Call" button
- Session marked as `completed`
- Duration recorded
- Redirected to sessions page

## API Endpoints

### Generate Token

```http
POST /api/v1/video/token/:sessionId
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "agora_rtc_token",
    "channelName": "session_id",
    "appId": "agora_app_id",
    "uid": "user_id",
    "expiresAt": "2025-10-26T10:00:00.000Z",
    "session": {
      "id": "session_id",
      "requester": {...},
      "provider": {...},
      "skill": {...},
      "startTime": "2025-10-25T10:00:00.000Z",
      "duration": 60
    }
  }
}
```

### Check Join Eligibility

```http
GET /api/v1/video/can-join/:sessionId
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "canJoin": true,
  "message": "You can join the session now"
}
```

**Or if too early:**
```json
{
  "success": true,
  "canJoin": false,
  "message": "You can join 15 minutes before the session",
  "canJoinAt": "2025-10-25T09:45:00.000Z",
  "minutesUntilJoin": 10
}
```

### End Session

```http
POST /api/v1/video/end/:sessionId
Authorization: Bearer {token}
Content-Type: application/json

{
  "duration": 55,
  "recordingUrl": "https://..."
}
```

## Agora SDK Features Used

### RTC (Real-Time Communication)

**Video Tracks:**
- Camera video
- Screen sharing video

**Audio Tracks:**
- Microphone audio

**Quality Settings:**
- Automatic quality adjustment
- Network quality monitoring
- Adaptive bitrate

### Events Handled

- `user-published` - Remote user starts video/audio
- `user-unpublished` - Remote user stops video/audio
- `user-left` - Remote user leaves channel
- `connection-state-change` - Connection status updates
- `network-quality` - Network quality changes

## Security Features

### 1. Token-Based Authentication
- Agora tokens generated server-side
- 24-hour expiration
- User-specific tokens
- Channel-specific access

### 2. Access Control
- JWT authentication required
- Participant verification
- Time-window restrictions
- Session status validation

### 3. Privacy
- Room-based isolation
- No cross-session access
- Secure token generation

## Advanced Features

### 1. Picture-in-Picture Mode
- Minimize video to small window
- Continue working in other tabs
- Quick return to full screen

### 2. Screen Sharing
- Share entire screen or specific window
- High-quality screen capture
- Easy toggle on/off

### 3. Hand Raise
- Visual indicator for questions
- Non-disruptive signaling
- Visible to all participants

### 4. Connection Quality Indicator
- Real-time network quality monitoring
- Visual feedback (Good/Fair/Poor)
- Color-coded indicators

### 5. Session Timer
- Live duration tracking
- Formatted display (HH:MM:SS)
- Helps manage session time

### 6. In-Call Chat
- Text messaging during call
- Message history
- Timestamps
- Sender identification

## Browser Compatibility

### Supported Browsers

✅ **Desktop:**
- Chrome 58+
- Firefox 56+
- Safari 11+
- Edge 79+

✅ **Mobile:**
- Chrome (Android)
- Safari (iOS 11+)

### Required Permissions

- 📷 Camera access
- 🎤 Microphone access
- 🖥️ Screen sharing (optional)

## Troubleshooting

### Camera/Microphone Not Working

**Problem:** Video or audio not showing

**Solutions:**
1. Check browser permissions
2. Ensure camera/mic not used by another app
3. Try different browser
4. Check device settings

### Poor Video Quality

**Problem:** Blurry or laggy video

**Solutions:**
1. Check internet connection
2. Close other bandwidth-heavy apps
3. Move closer to WiFi router
4. Reduce video quality in settings

### Cannot Join Session

**Problem:** "Unable to join" error

**Solutions:**
1. Check if within time window (15 min before)
2. Verify session is accepted
3. Ensure you're a participant
4. Check internet connection

### Screen Share Not Working

**Problem:** Screen share fails

**Solutions:**
1. Grant screen sharing permission
2. Try different browser
3. Restart browser
4. Check browser version

## Performance Optimization

### Backend
- Token caching (24-hour validity)
- Efficient database queries
- Minimal API calls

### Frontend
- Lazy loading of video component
- Automatic quality adjustment
- Efficient state management
- Cleanup on unmount

## Future Enhancements

### Planned Features

1. **Session Recording**
   - Cloud recording
   - Download recordings
   - Playback interface

2. **Virtual Backgrounds**
   - Background blur
   - Custom backgrounds
   - AI background removal

3. **Whiteboard**
   - Collaborative drawing
   - Screen annotation
   - Shape tools

4. **Breakout Rooms**
   - Split into smaller groups
   - Rejoin main session

5. **Polls & Quizzes**
   - In-session polls
   - Knowledge checks
   - Real-time results

6. **AI Features**
   - Auto-transcription
   - Real-time translation
   - Session summaries

## Cost Considerations

### Agora Pricing

**Free Tier:**
- 10,000 minutes/month free
- Perfect for testing and small deployments

**Paid Plans:**
- Pay-as-you-go after free tier
- ~$0.99 per 1,000 minutes
- Volume discounts available

**Cost Optimization:**
- Set session duration limits
- Monitor usage
- Implement auto-disconnect for inactive users

## Testing

### Test Video Call

1. **Create Test Session:**
```bash
# Use your API or database to create a test booking
```

2. **Open Two Browser Windows:**
- Window 1: Login as provider
- Window 2: Login as requester

3. **Join Video Call:**
- Navigate to `/video/:sessionId` in both windows
- Allow camera/microphone permissions
- Test all controls

4. **Test Features:**
- ✅ Audio mute/unmute
- ✅ Video on/off
- ✅ Screen sharing
- ✅ Hand raise
- ✅ Chat messages
- ✅ Leave call

## Monitoring

### Metrics to Track

1. **Usage:**
   - Total sessions
   - Average duration
   - Peak usage times

2. **Quality:**
   - Connection failures
   - Average quality score
   - User feedback

3. **Performance:**
   - Join time
   - Latency
   - Packet loss

## Support

### Common Issues

**Q: How do I get Agora credentials?**
A: Sign up at agora.io, create a project, and copy App ID and Certificate.

**Q: Can I use a different video provider?**
A: Yes, but you'll need to rewrite the video components. Agora is recommended for reliability.

**Q: Is recording automatic?**
A: No, recording must be explicitly enabled and requires additional setup.

**Q: What's the maximum session duration?**
A: No hard limit, but tokens expire after 24 hours. Sessions typically 15-120 minutes.

**Q: Can more than 2 people join?**
A: Current implementation supports 2 participants. Can be extended for group sessions.

## Resources

- [Agora Documentation](https://docs.agora.io/)
- [Agora React SDK](https://www.npmjs.com/package/agora-rtc-react)
- [Agora Console](https://console.agora.io/)
- [Community Forum](https://stackoverflow.com/questions/tagged/agora.io)

---

**Last Updated:** October 25, 2025  
**Version:** 1.0.0
