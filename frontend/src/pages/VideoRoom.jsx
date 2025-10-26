import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import VideoCall from '../components/video/VideoCall';
import { 
  MessageSquare, 
  X, 
  Send, 
  Info,
  Clock,
  User,
  BookOpen,
  AlertCircle 
} from 'lucide-react';

const VideoRoom = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [videoConfig, setVideoConfig] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    // Check if first time user
    const hasSeenInstructions = localStorage.getItem('videoCallInstructionsSeen');
    if (!hasSeenInstructions) {
      setShowInstructions(true);
    }

    initializeVideoCall();
  }, [sessionId]);

  const initializeVideoCall = async () => {
    try {
      setLoading(true);

      // Check if user can join
      const canJoinResponse = await axios.get(`/api/v1/video/can-join/${sessionId}`);
      
      if (!canJoinResponse.data.canJoin) {
        setError(canJoinResponse.data.message);
        setLoading(false);
        return;
      }

      // Get session details
      const sessionResponse = await axios.get(`/api/v1/video/session/${sessionId}`);
      setSessionInfo(sessionResponse.data.data);

      // Generate token
      const tokenResponse = await axios.post(`/api/v1/video/token/${sessionId}`);
      setVideoConfig(tokenResponse.data.data);

      setLoading(false);
    } catch (error) {
      console.error('Error initializing video call:', error);
      setError(error.response?.data?.message || 'Failed to join video call');
      setLoading(false);
    }
  };

  const handleLeaveCall = async (duration) => {
    try {
      // End session
      await axios.post(`/api/v1/video/end/${sessionId}`, {
        duration: Math.floor(duration / 60), // Convert seconds to minutes
      });

      // Navigate to sessions page
      navigate('/sessions', { 
        state: { message: 'Session completed successfully!' } 
      });
    } catch (error) {
      console.error('Error ending session:', error);
      navigate('/sessions');
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message = {
      id: Date.now(),
      sender: user.name,
      text: newMessage,
      timestamp: new Date(),
    };

    setChatMessages([...chatMessages, message]);
    setNewMessage('');

    // TODO: Send message via Socket.io to other participants
  };

  const handleCloseInstructions = () => {
    setShowInstructions(false);
    localStorage.setItem('videoCallInstructionsSeen', 'true');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-white text-lg">Joining video call...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="bg-gray-800 rounded-lg p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Unable to Join</h2>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={() => navigate('/sessions')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Back to Sessions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-900">
      {/* Video Call Component */}
      {videoConfig && (
        <VideoCall
          appId={videoConfig.appId}
          channelName={videoConfig.channelName}
          token={videoConfig.token}
          uid={videoConfig.uid}
          onLeave={handleLeaveCall}
          sessionInfo={sessionInfo}
        />
      )}

      {/* Session Info Sidebar */}
      {showInfo && sessionInfo && (
        <div className="absolute top-0 left-0 w-80 h-full bg-gray-800 bg-opacity-95 shadow-lg z-30 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Session Info</h2>
              <button
                onClick={() => setShowInfo(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Skill */}
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-400 mb-2">
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm">Skill</span>
                </div>
                <div className="text-white font-semibold">
                  {sessionInfo.skill?.title || 'N/A'}
                </div>
                <div className="text-gray-400 text-sm mt-1">
                  {sessionInfo.skill?.category || ''}
                </div>
              </div>

              {/* Participants */}
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-400 mb-2">
                  <User className="w-4 h-4" />
                  <span className="text-sm">Participants</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={sessionInfo.provider?.avatar || 'https://via.placeholder.com/40'}
                      alt={sessionInfo.provider?.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <div className="text-white text-sm font-medium">
                        {sessionInfo.provider?.name}
                      </div>
                      <div className="text-gray-400 text-xs">Provider</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={sessionInfo.requester?.avatar || 'https://via.placeholder.com/40'}
                      alt={sessionInfo.requester?.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <div className="text-white text-sm font-medium">
                        {sessionInfo.requester?.name}
                      </div>
                      <div className="text-gray-400 text-xs">Learner</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Duration */}
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-400 mb-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Scheduled Duration</span>
                </div>
                <div className="text-white font-semibold">
                  {sessionInfo.duration} minutes
                </div>
              </div>

              {/* Notes */}
              {sessionInfo.notes && (
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Info className="w-4 h-4" />
                    <span className="text-sm">Notes</span>
                  </div>
                  <div className="text-white text-sm">
                    {sessionInfo.notes}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toggle Info Button */}
      {!showInfo && (
        <button
          onClick={() => setShowInfo(true)}
          className="absolute top-4 left-4 z-20 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg hover:bg-gray-700 transition"
          title="Show Session Info"
        >
          <Info className="w-6 h-6" />
        </button>
      )}

      {/* Chat Panel */}
      {showChat && (
        <div className="absolute top-0 right-0 w-80 h-full bg-gray-800 bg-opacity-95 shadow-lg z-30 flex flex-col">
          <div className="p-4 border-b border-gray-700 flex items-center justify-between">
            <h3 className="text-white font-semibold">Chat</h3>
            <button
              onClick={() => setShowChat(false)}
              className="text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.length === 0 ? (
              <div className="text-center text-gray-400 mt-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No messages yet</p>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${
                    msg.sender === user.name ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-block px-3 py-2 rounded-lg ${
                      msg.sender === user.name
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-white'
                    }`}
                  >
                    <div className="text-xs opacity-75 mb-1">{msg.sender}</div>
                    <div className="text-sm">{msg.text}</div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toggle Chat Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="absolute bottom-24 left-4 z-20 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg hover:bg-gray-700 transition"
          title="Open Chat"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}

      {/* First-Time Instructions Modal */}
      {showInstructions && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full p-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              Welcome to Your Video Session! 🎥
            </h2>
            
            <div className="space-y-4 text-gray-300">
              <div>
                <h3 className="font-semibold text-white mb-2">Controls:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><strong>Microphone:</strong> Click to mute/unmute your audio</li>
                  <li><strong>Camera:</strong> Click to turn your video on/off</li>
                  <li><strong>Screen Share:</strong> Share your screen with the other participant</li>
                  <li><strong>Raise Hand:</strong> Signal that you have a question</li>
                  <li><strong>Picture-in-Picture:</strong> Minimize the video to a small window</li>
                  <li><strong>Leave Call:</strong> End the session (red phone button)</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-white mb-2">Tips for a Great Session:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Use headphones to prevent echo</li>
                  <li>Ensure good lighting so others can see you clearly</li>
                  <li>Find a quiet space with minimal background noise</li>
                  <li>Test your camera and microphone before the session</li>
                  <li>Use the chat feature for sharing links or notes</li>
                </ul>
              </div>

              <div className="bg-yellow-900 bg-opacity-50 border border-yellow-600 rounded p-3 text-sm">
                <strong>Note:</strong> Your browser may ask for camera and microphone permissions. 
                Please allow them to join the video call.
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleCloseInstructions}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Got it, Start Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoRoom;
