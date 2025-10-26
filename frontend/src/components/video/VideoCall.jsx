import { useState, useEffect, useRef } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  PhoneOff,
  Settings,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Hand,
} from 'lucide-react';

const VideoCall = ({ 
  appId, 
  channelName, 
  token, 
  uid, 
  onLeave,
  sessionInfo 
}) => {
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState({});
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isPictureInPicture, setIsPictureInPicture] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState('good');
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRefs = useRef({});
  const clientRef = useRef(null);
  const screenTrackRef = useRef(null);
  const sessionStartTimeRef = useRef(Date.now());

  // Initialize Agora client
  useEffect(() => {
    const initAgora = async () => {
      try {
        // Create Agora client
        const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
        clientRef.current = client;

        // Set up event listeners
        client.on('user-published', handleUserPublished);
        client.on('user-unpublished', handleUserUnpublished);
        client.on('user-left', handleUserLeft);
        client.on('connection-state-change', handleConnectionStateChange);
        client.on('network-quality', handleNetworkQuality);

        // Join channel
        await client.join(appId, channelName, token, uid);
        console.log('✅ Joined channel successfully');

        // Create and publish local tracks
        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        
        setLocalAudioTrack(audioTrack);
        setLocalVideoTrack(videoTrack);

        // Play local video
        if (localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }

        // Publish tracks
        await client.publish([audioTrack, videoTrack]);
        console.log('✅ Published local tracks');

      } catch (error) {
        console.error('Error initializing Agora:', error);
        alert('Failed to join video call. Please check your camera and microphone permissions.');
      }
    };

    initAgora();

    // Cleanup on unmount
    return () => {
      leaveChannel();
    };
  }, [appId, channelName, token, uid]);

  // Session timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionDuration(Math.floor((Date.now() - sessionStartTimeRef.current) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handle remote user published
  const handleUserPublished = async (user, mediaType) => {
    await clientRef.current.subscribe(user, mediaType);
    console.log('✅ Subscribed to remote user:', user.uid);

    if (mediaType === 'video') {
      setRemoteUsers((prev) => ({
        ...prev,
        [user.uid]: { ...prev[user.uid], videoTrack: user.videoTrack },
      }));
    }

    if (mediaType === 'audio') {
      user.audioTrack.play();
      setRemoteUsers((prev) => ({
        ...prev,
        [user.uid]: { ...prev[user.uid], audioTrack: user.audioTrack },
      }));
    }
  };

  // Handle remote user unpublished
  const handleUserUnpublished = (user, mediaType) => {
    if (mediaType === 'video') {
      setRemoteUsers((prev) => {
        const updated = { ...prev };
        if (updated[user.uid]) {
          updated[user.uid].videoTrack = null;
        }
        return updated;
      });
    }
  };

  // Handle remote user left
  const handleUserLeft = (user) => {
    setRemoteUsers((prev) => {
      const updated = { ...prev };
      delete updated[user.uid];
      return updated;
    });
  };

  // Handle connection state change
  const handleConnectionStateChange = (curState, prevState) => {
    console.log(`Connection state changed: ${prevState} -> ${curState}`);
  };

  // Handle network quality
  const handleNetworkQuality = (stats) => {
    const quality = stats.uplinkNetworkQuality;
    if (quality <= 2) {
      setConnectionQuality('good');
    } else if (quality <= 4) {
      setConnectionQuality('fair');
    } else {
      setConnectionQuality('poor');
    }
  };

  // Toggle audio
  const toggleAudio = async () => {
    if (localAudioTrack) {
      await localAudioTrack.setEnabled(!isAudioMuted);
      setIsAudioMuted(!isAudioMuted);
    }
  };

  // Toggle video
  const toggleVideo = async () => {
    if (localVideoTrack) {
      await localVideoTrack.setEnabled(!isVideoMuted);
      setIsVideoMuted(!isVideoMuted);
    }
  };

  // Toggle screen share
  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        // Start screen sharing
        const screenTrack = await AgoraRTC.createScreenVideoTrack();
        screenTrackRef.current = screenTrack;

        // Unpublish camera and publish screen
        if (localVideoTrack) {
          await clientRef.current.unpublish([localVideoTrack]);
        }
        await clientRef.current.publish([screenTrack]);

        // Play screen in local video
        if (localVideoRef.current) {
          screenTrack.play(localVideoRef.current);
        }

        setIsScreenSharing(true);
      } else {
        // Stop screen sharing
        if (screenTrackRef.current) {
          screenTrackRef.current.close();
          await clientRef.current.unpublish([screenTrackRef.current]);
        }

        // Publish camera again
        if (localVideoTrack) {
          await clientRef.current.publish([localVideoTrack]);
          if (localVideoRef.current) {
            localVideoTrack.play(localVideoRef.current);
          }
        }

        setIsScreenSharing(false);
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
      alert('Failed to share screen. Please try again.');
    }
  };

  // Toggle picture-in-picture
  const togglePictureInPicture = async () => {
    try {
      if (!isPictureInPicture && localVideoRef.current?.querySelector('video')) {
        const video = localVideoRef.current.querySelector('video');
        await video.requestPictureInPicture();
        setIsPictureInPicture(true);
      } else if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPictureInPicture(false);
      }
    } catch (error) {
      console.error('Error toggling PiP:', error);
    }
  };

  // Toggle hand raise
  const toggleHandRaise = () => {
    setIsHandRaised(!isHandRaised);
    // TODO: Send hand raise event via Socket.io to other participants
  };

  // Leave channel
  const leaveChannel = async () => {
    try {
      // Stop local tracks
      if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack.close();
      }
      if (localVideoTrack) {
        localVideoTrack.stop();
        localVideoTrack.close();
      }
      if (screenTrackRef.current) {
        screenTrackRef.current.close();
      }

      // Leave channel
      if (clientRef.current) {
        await clientRef.current.leave();
      }

      console.log('✅ Left channel successfully');
    } catch (error) {
      console.error('Error leaving channel:', error);
    }
  };

  // Handle leave call
  const handleLeaveCall = async () => {
    await leaveChannel();
    if (onLeave) {
      onLeave(sessionDuration);
    }
  };

  // Format duration
  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Render remote video
  useEffect(() => {
    Object.keys(remoteUsers).forEach((userId) => {
      const user = remoteUsers[userId];
      if (user.videoTrack && remoteVideoRefs.current[userId]) {
        user.videoTrack.play(remoteVideoRefs.current[userId]);
      }
    });
  }, [remoteUsers]);

  return (
    <div className="relative w-full h-full bg-gray-900">
      {/* Connection Quality Indicator */}
      <div className="absolute top-4 left-4 z-20">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
          connectionQuality === 'good' ? 'bg-green-500' :
          connectionQuality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
        } text-white text-sm`}>
          <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
          {connectionQuality === 'good' ? 'Good Connection' :
           connectionQuality === 'fair' ? 'Fair Connection' : 'Poor Connection'}
        </div>
      </div>

      {/* Session Timer */}
      <div className="absolute top-4 right-4 z-20 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg">
        <div className="text-sm">Session Duration</div>
        <div className="text-2xl font-bold">{formatDuration(sessionDuration)}</div>
      </div>

      {/* Hand Raised Indicator */}
      {isHandRaised && (
        <div className="absolute top-20 right-4 z-20 bg-yellow-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 animate-bounce">
          <Hand className="w-5 h-5" />
          <span>Hand Raised</span>
        </div>
      )}

      {/* Remote Video (Main) */}
      <div className="w-full h-full flex items-center justify-center">
        {Object.keys(remoteUsers).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full p-4">
            {Object.keys(remoteUsers).map((userId) => (
              <div
                key={userId}
                ref={(el) => (remoteVideoRefs.current[userId] = el)}
                className="relative bg-gray-800 rounded-lg overflow-hidden"
              >
                <div className="absolute bottom-4 left-4 z-10 bg-black bg-opacity-50 text-white px-3 py-1 rounded">
                  {sessionInfo?.provider?.name || sessionInfo?.requester?.name || 'Participant'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-white text-center">
            <div className="text-xl mb-2">Waiting for other participant...</div>
            <div className="text-sm text-gray-400">They will appear here when they join</div>
          </div>
        )}
      </div>

      {/* Local Video (Picture-in-Picture) */}
      <div className="absolute bottom-24 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden shadow-lg z-10">
        <div
          ref={localVideoRef}
          className="w-full h-full"
        />
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
          You {isScreenSharing && '(Screen)'}
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gray-900 bg-opacity-95 p-4">
        <div className="flex items-center justify-center gap-4">
          {/* Mute Audio */}
          <button
            onClick={toggleAudio}
            className={`p-4 rounded-full transition ${
              isAudioMuted
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-700 hover:bg-gray-600'
            } text-white`}
            title={isAudioMuted ? 'Unmute' : 'Mute'}
          >
            {isAudioMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Toggle Video */}
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full transition ${
              isVideoMuted
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-700 hover:bg-gray-600'
            } text-white`}
            title={isVideoMuted ? 'Turn On Video' : 'Turn Off Video'}
          >
            {isVideoMuted ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>

          {/* Screen Share */}
          <button
            onClick={toggleScreenShare}
            className={`p-4 rounded-full transition ${
              isScreenSharing
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-700 hover:bg-gray-600'
            } text-white`}
            title={isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
          >
            {isScreenSharing ? <MonitorOff className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
          </button>

          {/* Raise Hand */}
          <button
            onClick={toggleHandRaise}
            className={`p-4 rounded-full transition ${
              isHandRaised
                ? 'bg-yellow-600 hover:bg-yellow-700'
                : 'bg-gray-700 hover:bg-gray-600'
            } text-white`}
            title={isHandRaised ? 'Lower Hand' : 'Raise Hand'}
          >
            <Hand className="w-6 h-6" />
          </button>

          {/* Picture-in-Picture */}
          <button
            onClick={togglePictureInPicture}
            className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition"
            title="Picture-in-Picture"
          >
            {isPictureInPicture ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
          </button>

          {/* Settings */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition"
            title="Settings"
          >
            <Settings className="w-6 h-6" />
          </button>

          {/* Leave Call */}
          <button
            onClick={handleLeaveCall}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition"
            title="Leave Call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute bottom-24 right-4 bg-gray-800 rounded-lg shadow-lg p-4 w-64 z-20">
          <h3 className="text-white font-semibold mb-3">Settings</h3>
          <div className="space-y-2">
            <div className="text-white text-sm">
              <div className="mb-1">Connection Quality:</div>
              <div className={`font-semibold ${
                connectionQuality === 'good' ? 'text-green-400' :
                connectionQuality === 'fair' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {connectionQuality.toUpperCase()}
              </div>
            </div>
            <div className="text-white text-sm">
              <div className="mb-1">Participants:</div>
              <div className="font-semibold">{Object.keys(remoteUsers).length + 1}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCall;
