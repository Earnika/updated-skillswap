import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Send, 
  Paperclip, 
  Smile, 
  ArrowLeft, 
  Circle,
  Check,
  CheckCheck 
} from 'lucide-react';
import { sanitizeHtml } from '../utils/sanitize';

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { 
    sendMessage, 
    joinConversation, 
    sendTypingIndicator,
    markConversationAsRead,
    isUserOnline,
    typingUsers,
    messages: socketMessages,
    setMessages: setSocketMessages,
  } = useSocket();
  
  const { user } = useAuth();

  // Fetch conversations
  useEffect(() => {
    fetchConversations();
  }, []);

  // Listen for new messages
  useEffect(() => {
    if (socketMessages.length > 0) {
      const lastMessage = socketMessages[socketMessages.length - 1];
      
      // Update conversation list
      fetchConversations();
      
      // Update messages if in active conversation
      if (selectedConversation && 
          (lastMessage.sender === selectedConversation.otherUser._id || 
           lastMessage.receiver === selectedConversation.otherUser._id)) {
        setMessages((prev) => [...prev, lastMessage]);
        scrollToBottom();
        
        // Mark as read if conversation is open
        markConversationAsRead(selectedConversation.otherUser._id);
      }
    }
  }, [socketMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/v1/messages/conversations');
      setConversations(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const response = await axios.get(`/api/v1/messages/${otherUserId}`);
      setMessages(response.data.data);
      setSocketMessages(response.data.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setShowMobileChat(true);
    fetchMessages(conversation.otherUser._id);
    joinConversation(conversation.otherUser._id);
    markConversationAsRead(conversation.otherUser._id);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !selectedConversation) return;

    setSending(true);
    
    try {
      sendMessage(selectedConversation.otherUser._id, newMessage);
      setNewMessage('');
      
      // Stop typing indicator
      sendTypingIndicator(selectedConversation.otherUser._id, false);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!selectedConversation) return;

    // Send typing indicator
    sendTypingIndicator(selectedConversation.otherUser._id, true);

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      sendTypingIndicator(selectedConversation.otherUser._id, false);
    }, 2000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ height: 'calc(100vh - 120px)' }}>
        <div className="flex h-full">
          {/* Conversation List */}
          <div className={`w-full md:w-1/3 border-r border-gray-200 ${showMobileChat ? 'hidden md:block' : 'block'}`}>
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Messages</h2>
            </div>

            <div className="overflow-y-auto" style={{ height: 'calc(100% - 73px)' }}>
              {conversations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>No conversations yet</p>
                  <p className="text-sm mt-2">Start chatting with other users!</p>
                </div>
              ) : (
                conversations.map((conversation) => (
                  <div
                    key={conversation.conversationId}
                    onClick={() => handleSelectConversation(conversation)}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition ${
                      selectedConversation?.conversationId === conversation.conversationId
                        ? 'bg-blue-50'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={conversation.otherUser.avatar || 'https://via.placeholder.com/40'}
                          alt={conversation.otherUser.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        {isUserOnline(conversation.otherUser._id) && (
                          <Circle className="w-3 h-3 fill-green-500 text-green-500 absolute bottom-0 right-0" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {conversation.otherUser.name}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {formatTime(conversation.lastMessage.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-1">
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.lastMessage.isSentByMe && (
                              <span className="mr-1">
                                {conversation.lastMessage.isRead ? (
                                  <CheckCheck className="w-4 h-4 inline text-blue-500" />
                                ) : (
                                  <Check className="w-4 h-4 inline text-gray-400" />
                                )}
                              </span>
                            )}
                            {conversation.lastMessage.message}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-1 ml-2">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`flex-1 flex flex-col ${!showMobileChat ? 'hidden md:flex' : 'flex'}`}>
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 flex items-center gap-3">
                  <button
                    onClick={() => setShowMobileChat(false)}
                    className="md:hidden text-gray-600 hover:text-gray-900"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>

                  <img
                    src={selectedConversation.otherUser.avatar || 'https://via.placeholder.com/40'}
                    alt={selectedConversation.otherUser.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {selectedConversation.otherUser.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {isUserOnline(selectedConversation.otherUser._id) ? (
                        <span className="text-green-500">● Online</span>
                      ) : (
                        'Offline'
                      )}
                      {typingUsers[selectedConversation.otherUser._id] && (
                        <span className="ml-2 text-blue-500">typing...</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message, index) => {
                    const isMyMessage = message.sender === user._id || message.sender._id === user._id;
                    const showDate = index === 0 || 
                      formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt);

                    return (
                      <div key={message._id || index}>
                        {showDate && (
                          <div className="text-center text-xs text-gray-500 my-4">
                            {formatDate(message.createdAt)}
                          </div>
                        )}

                        <div className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md ${isMyMessage ? 'order-2' : 'order-1'}`}>
                            <div
                              className={`rounded-lg px-4 py-2 ${
                                isMyMessage
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-100 text-gray-900'
                              }`}
                              dangerouslySetInnerHTML={{ __html: sanitizeHtml(message.message) }}
                            />
                            <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                              <span>{formatTime(message.createdAt)}</span>
                              {isMyMessage && (
                                message.isRead ? (
                                  <CheckCheck className="w-4 h-4 text-blue-500" />
                                ) : (
                                  <Check className="w-4 h-4 text-gray-400" />
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <Paperclip className="w-5 h-5" />
                    </button>
                    
                    <input
                      type="text"
                      value={newMessage}
                      onChange={handleTyping}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={sending}
                    />

                    <button
                      type="button"
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <Smile className="w-5 h-5" />
                    </button>

                    <button
                      type="submit"
                      disabled={!newMessage.trim() || sending}
                      className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p className="text-xl mb-2">Select a conversation</p>
                  <p className="text-sm">Choose a conversation from the list to start chatting</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
