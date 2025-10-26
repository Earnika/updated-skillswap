import { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { setupOfflineDetection, isOnline } from '../utils/pwaUtils';

const OfflineBanner = () => {
  const [offline, setOffline] = useState(!isOnline());
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    setupOfflineDetection(
      // Online callback
      () => {
        setOffline(false);
        setShowReconnected(true);
        
        // Hide reconnected message after 3 seconds
        setTimeout(() => {
          setShowReconnected(false);
        }, 3000);
      },
      // Offline callback
      () => {
        setOffline(true);
        setShowReconnected(false);
      }
    );
  }, []);

  if (!offline && !showReconnected) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 animate-slide-down">
      {offline ? (
        <div className="bg-yellow-500 text-white px-4 py-3 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <WifiOff className="w-5 h-5" />
            <span className="font-medium">
              You're offline. Some features may be limited.
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-green-500 text-white px-4 py-3 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <Wifi className="w-5 h-5" />
            <span className="font-medium">
              Back online! All features restored.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfflineBanner;
