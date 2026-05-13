import React, { createContext, useContext, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useAuthStore } from "@/store/auth";
import { ENV } from "@/config/env";
import { notificationKeys } from "@/api/notification";
import type { NotificationResponse, NotificationType } from "@/types/notification";
import { InfoCircle, TickCircle, Warning2, Danger, Setting4 } from "iconsax-react";

interface NotificationContextType {
  // We can add methods to manually send messages or manage state if needed
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef<number>(0);

  useEffect(() => {
    // If no access token, close existing connection
    if (!accessToken) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    const connect = () => {
      const token = useAuthStore.getState().accessToken;
      if (!token) return;

      // Clear any pending reconnect
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      const ws = new WebSocket(ENV.WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttemptRef.current = 0;
        // First-frame auth: browsers cannot send Authorization on the WS upgrade.
        const fresh = useAuthStore.getState().accessToken;
        if (fresh) {
          ws.send(JSON.stringify({ type: "authenticate", token: fresh }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "NEW_NOTIFICATION") {
            const notification: NotificationResponse = data.payload;
            
            // 1. Show the real-time toast
            showNotificationToast(notification);

            // 2. Invalidate TanStack Query cache to refresh lists/dropdowns
            queryClient.setQueryData(notificationKeys.dropdown(), (oldData: any) => {
              if (!oldData) return oldData;
              const newGroups = { ...oldData.groups };
              newGroups.Today = [notification, ...(newGroups.Today || [])];
              // Ensure we don't exceed 7 items total in the dropdown UI manually
              return {
                ...oldData,
                unread_count: (oldData.unread_count || 0) + 1,
                groups: newGroups,
              };
            });
            
            // Invalidate the list queries to ensure the dedicated page is fresh
            queryClient.invalidateQueries({
              predicate: (query) => query.queryKey.includes("notifications") && query.queryKey.includes("list")
            });

            // Targeted Invalidation: Example of domain-specific invalidation
            if (notification.type === "SUCCESS" && notification.title.toLowerCase().includes("training")) {
              queryClient.invalidateQueries({ queryKey: ["training-enrollments"] });
            }
          }
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err);
        }
      };

      ws.onclose = (event) => {
        wsRef.current = null;

        // Reconnect after exponential backoff if we still have a token and it wasn't a policy violation
        const stillAuthed = !!useAuthStore.getState().accessToken;
        if (stillAuthed && event.code !== 1008 && event.code !== 1000) {
          const attempt = reconnectAttemptRef.current;
          const delay = Math.min(1000 * Math.pow(2, attempt), 30000); // Max 30s
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptRef.current += 1;
            connect();
          }, delay);
        }
      };

      ws.onerror = (error) => {
        console.error("Notification WebSocket error:", error);
        ws.close();
      };
    };

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [accessToken, queryClient]);

  const showNotificationToast = (notification: NotificationResponse) => {
    const Icon = getIconForType(notification.type);
    
    toast.custom((t) => (
      <div
        className={`${
          t.visible ? "animate-in fade-in slide-in-from-top-4 duration-300" : "animate-out fade-out slide-out-to-top-4 duration-200"
        } max-w-md w-full bg-card/95 backdrop-blur-xl border border-border/60 text-foreground shadow-2xl rounded-xl pointer-events-auto flex ring-1 ring-black/5`}
      >
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              {Icon}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {notification.title}
              </p>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {notification.message}
              </p>
            </div>
          </div>
        </div>
        <div className="flex border-l border-border/60">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-xl p-4 flex items-center justify-center text-xs font-medium text-primary hover:text-primary/80 focus:outline-none active:scale-95 transition-transform"
          >
            Close
          </button>
        </div>
      </div>
    ), { 
      duration: 5000,
      position: "top-right" 
    });
  };

  return (
    <NotificationContext.Provider value={{}}>
      {children}
    </NotificationContext.Provider>
  );
};

const getIconForType = (type: NotificationType) => {
  switch (type) {
    case "SUCCESS":
      return <TickCircle size="20" color="currentColor" className="text-emerald-500" />;
    case "WARNING":
      return <Warning2 size="20" color="currentColor" className="text-amber-500" />;
    case "ERROR":
      return <Danger size="20" color="currentColor" className="text-destructive" />;
    case "ACTION_REQUIRED":
      return <Setting4 size="20" color="currentColor" className="text-primary" />;
    case "INFO":
    default:
      return <InfoCircle size="20" color="currentColor" className="text-blue-500" />;
  }
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
};
