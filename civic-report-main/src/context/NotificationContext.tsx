import React, { createContext, useContext, useState, useCallback } from 'react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  persistent?: boolean; // stays in bell dropdown
}

interface NotificationContextType {
  notifications: Notification[];
  toasts: Notification[];
  unreadCount: number;
  addNotification: (type: NotificationType, title: string, message: string, persistent?: boolean) => void;
  markAllRead: () => void;
  removeToast: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'demo-1',
      type: 'success',
      title: 'Issue #CIV-1033 Resolved',
      message: 'The broken streetlight on Ward 18 has been fixed.',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
      persistent: true,
    },
    {
      id: 'demo-2',
      type: 'warning',
      title: 'SLA Alert: #CIV-1042',
      message: 'Pothole repair is due in 4 hours. Please act immediately.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: false,
      persistent: true,
    },
    {
      id: 'demo-3',
      type: 'info',
      title: 'New Issue Reported',
      message: 'Water leakage reported in Ward 12 — High Priority.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      read: true,
      persistent: true,
    },
  ]);
  const [toasts, setToasts] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(n => !n.read && n.persistent).length;

  const addNotification = useCallback((type: NotificationType, title: string, message: string, persistent = true) => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}-${Math.random()}`,
      type,
      title,
      message,
      timestamp: new Date(),
      read: false,
      persistent,
    };

    if (persistent) {
      setNotifications(prev => [newNotif, ...prev]);
    }

    // Always show as toast
    const toast = { ...newNotif, id: `toast-${newNotif.id}` };
    setToasts(prev => [toast, ...prev.slice(0, 4)]); // max 5 toasts

    // Auto-dismiss toast after 5s
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications,
      toasts,
      unreadCount,
      addNotification,
      markAllRead,
      removeToast,
      clearAll,
    }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </NotificationContext.Provider>
  );
};

// Toast Container - renders floating toasts
const toastStyles: Record<NotificationType, { bg: string; border: string; icon: string }> = {
  success: { bg: 'bg-[#176B5B] text-white', border: 'border-[#176B5B]', icon: '✅' },
  error: { bg: 'bg-white text-[#1F2A28]', border: 'border-red-300', icon: '❌' },
  warning: { bg: 'bg-white text-[#1F2A28]', border: 'border-[#E07A4E]', icon: '⚠️' },
  info: { bg: 'bg-white text-[#1F2A28]', border: 'border-[#BFD9D2]', icon: 'ℹ️' },
};

const ToastContainer: React.FC<{ toasts: Notification[]; onRemove: (id: string) => void }> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-20 right-4 sm:right-8 z-[9999] flex flex-col gap-3 w-80 font-outfit">
      {toasts.map((toast) => {
        const style = toastStyles[toast.type];
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            className={`toast-enter ${style.bg} ${style.border} border rounded-xl p-4 shadow-lg`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                <span className="text-base flex-shrink-0">{style.icon}</span>
                <div className="min-w-0">
                  <p className={`font-semibold text-sm truncate ${isSuccess ? 'text-white' : 'text-[#1F2A28]'}`}>{toast.title}</p>
                  <p className={`text-xs mt-0.5 line-clamp-2 ${isSuccess ? 'text-white/85' : 'text-[#5C726E]'}`}>{toast.message}</p>
                </div>
              </div>
              <button
                onClick={() => onRemove(toast.id)}
                className={`transition-colors flex-shrink-0 text-lg leading-none cursor-pointer ${isSuccess ? 'text-white/80 hover:text-white' : 'text-[#5C726E] hover:text-[#1F2A28]'}`}
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
