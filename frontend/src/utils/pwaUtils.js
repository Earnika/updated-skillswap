/**
 * PWA Utility Functions
 * Handles service worker registration, offline detection, and app installation
 */

// Register service worker
export const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      console.log('✅ Service Worker registered:', registration.scope);

      // Check for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker available
            showUpdateNotification();
          }
        });
      });

      return registration;
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
      return null;
    }
  }
  
  console.warn('⚠️ Service Workers not supported');
  return null;
};

// Show update notification
const showUpdateNotification = () => {
  const event = new CustomEvent('sw-update-available');
  window.dispatchEvent(event);
};

// Update service worker
export const updateServiceWorker = async () => {
  const registration = await navigator.serviceWorker.getRegistration();
  
  if (registration && registration.waiting) {
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
  }
};

// Check if app is installed
export const isAppInstalled = () => {
  return window.matchMedia('(display-mode: standalone)').matches ||
         window.navigator.standalone === true;
};

// Check if app is installable
export const canInstallApp = () => {
  return 'BeforeInstallPromptEvent' in window;
};

// Install app prompt
let deferredPrompt = null;

export const setupInstallPrompt = (callback) => {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    if (callback) {
      callback(true);
    }
  });

  window.addEventListener('appinstalled', () => {
    console.log('✅ App installed successfully');
    deferredPrompt = null;
    
    if (callback) {
      callback(false);
    }
  });
};

export const showInstallPrompt = async () => {
  if (!deferredPrompt) {
    return false;
  }

  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  console.log(`User ${outcome === 'accepted' ? 'accepted' : 'dismissed'} the install prompt`);
  
  deferredPrompt = null;
  return outcome === 'accepted';
};

// Offline detection
export const isOnline = () => {
  return navigator.onLine;
};

export const setupOfflineDetection = (onlineCallback, offlineCallback) => {
  window.addEventListener('online', () => {
    console.log('✅ Back online');
    if (onlineCallback) onlineCallback();
  });

  window.addEventListener('offline', () => {
    console.log('⚠️ Gone offline');
    if (offlineCallback) offlineCallback();
  });

  // Initial check
  if (!navigator.onLine && offlineCallback) {
    offlineCallback();
  }
};

// IndexedDB for offline storage
export const openOfflineDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SkillSwapOffline', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Create stores if they don't exist
      if (!db.objectStoreNames.contains('offlineActions')) {
        db.createObjectStore('offlineActions', { keyPath: 'id', autoIncrement: true });
      }

      if (!db.objectStoreNames.contains('cachedData')) {
        db.createObjectStore('cachedData', { keyPath: 'key' });
      }
    };
  });
};

// Save data to IndexedDB
export const saveToOfflineDB = async (storeName, data) => {
  try {
    const db = await openOfflineDB();
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    await store.put(data);
    return true;
  } catch (error) {
    console.error('Error saving to offline DB:', error);
    return false;
  }
};

// Get data from IndexedDB
export const getFromOfflineDB = async (storeName, key) => {
  try {
    const db = await openOfflineDB();
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting from offline DB:', error);
    return null;
  }
};

// Queue offline action
export const queueOfflineAction = async (action) => {
  try {
    const db = await openOfflineDB();
    const transaction = db.transaction(['offlineActions'], 'readwrite');
    const store = transaction.objectStore('offlineActions');
    
    await store.add({
      ...action,
      timestamp: Date.now()
    });

    // Register background sync if available
    if ('sync' in navigator.serviceWorker.registration) {
      await navigator.serviceWorker.ready;
      await navigator.serviceWorker.registration.sync.register('sync-offline-actions');
    }

    return true;
  } catch (error) {
    console.error('Error queuing offline action:', error);
    return false;
  }
};

// Request notification permission
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// Subscribe to push notifications
export const subscribeToPushNotifications = async () => {
  try {
    const registration = await navigator.serviceWorker.ready;
    
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        process.env.REACT_APP_VAPID_PUBLIC_KEY || ''
      )
    });

    return subscription;
  } catch (error) {
    console.error('Error subscribing to push notifications:', error);
    return null;
  }
};

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

// Vibrate device (haptic feedback)
export const vibrate = (pattern = [200]) => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};

// Check if device is mobile
export const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Get device type
export const getDeviceType = () => {
  const ua = navigator.userAgent;
  
  if (/tablet|ipad|playbook|silk/i.test(ua)) {
    return 'tablet';
  }
  
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'mobile';
  }
  
  return 'desktop';
};

// Check network speed
export const getNetworkSpeed = () => {
  if ('connection' in navigator) {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return {
      effectiveType: connection.effectiveType, // '4g', '3g', '2g', 'slow-2g'
      downlink: connection.downlink, // Mbps
      rtt: connection.rtt, // Round-trip time in ms
      saveData: connection.saveData // Data saver mode
    };
  }
  
  return null;
};

// Preload critical resources
export const preloadCriticalResources = (resources) => {
  resources.forEach(resource => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = resource.url;
    link.as = resource.type; // 'script', 'style', 'image', 'font'
    
    if (resource.type === 'font') {
      link.crossOrigin = 'anonymous';
    }
    
    document.head.appendChild(link);
  });
};

export default {
  registerServiceWorker,
  updateServiceWorker,
  isAppInstalled,
  canInstallApp,
  setupInstallPrompt,
  showInstallPrompt,
  isOnline,
  setupOfflineDetection,
  openOfflineDB,
  saveToOfflineDB,
  getFromOfflineDB,
  queueOfflineAction,
  requestNotificationPermission,
  subscribeToPushNotifications,
  vibrate,
  isMobileDevice,
  getDeviceType,
  getNetworkSpeed,
  preloadCriticalResources
};
