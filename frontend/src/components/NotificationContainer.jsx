import { useState, useEffect, createContext, useContext } from 'react';
import NotificationToast from './NotificationToast';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { ...notification, id }]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const notify = {
    success: (message, title = 'Success') => {
      addNotification({ type: 'success', title, message });
    },
    error: (message, title = 'Error') => {
      addNotification({ type: 'error', title, message });
    },
    warning: (message, title = 'Warning') => {
      addNotification({ type: 'warning', title, message });
    },
    info: (message, title = 'Info') => {
      addNotification({ type: 'info', title, message });
    },
    reminder: (message, title = 'Reminder') => {
      addNotification({ type: 'reminder', title, message });
    },
    custom: (notification) => {
      addNotification(notification);
    }
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <div className="fixed top-4 right-4 z-50 max-w-md">
        {notifications.map(notification => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
