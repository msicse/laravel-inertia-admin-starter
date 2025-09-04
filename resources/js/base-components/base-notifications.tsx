import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Info, AlertTriangle } from "lucide-react"

/**
 * Base Notification System
 *
 * A comprehensive notification system that provides:
 * - Toast notifications
 * - Alert banners
 * - Confirmation dialogs
 * - Loading states
 * - Flash message integration
 *
 * @example
 * // Toast notification
 * const { showToast } = useNotifications()
 * showToast("User created successfully", "success")
 *
 * // Alert banner
 * <AlertBanner
 *   type="warning"
 *   title="System Maintenance"
 *   message="Scheduled maintenance window from 2-4 AM"
 *   dismissible
 * />
 */

type NotificationType = "success" | "error" | "warning" | "info"

interface NotificationItem {
  id: string
  type: NotificationType
  title?: string
  message: string
  duration?: number
  dismissible?: boolean
  action?: {
    label: string
    onClick: () => void
  }
}

interface AlertBannerProps {
  type: NotificationType
  title?: string
  message: string
  dismissible?: boolean
  onDismiss?: () => void
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

// Notification Context
interface NotificationContextValue {
  notifications: NotificationItem[]
  showToast: (message: string, type?: NotificationType, options?: Partial<NotificationItem>) => void
  showSuccess: (message: string, options?: Partial<NotificationItem>) => void
  showError: (message: string, options?: Partial<NotificationItem>) => void
  showWarning: (message: string, options?: Partial<NotificationItem>) => void
  showInfo: (message: string, options?: Partial<NotificationItem>) => void
  dismissNotification: (id: string) => void
  clearAll: () => void
}

const NotificationContext = React.createContext<NotificationContextValue | null>(null)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])

  const addNotification = React.useCallback((notification: Omit<NotificationItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newNotification: NotificationItem = {
      id,
      duration: 5000,
      dismissible: true,
      ...notification,
    }

    setNotifications(prev => [...prev, newNotification])

    // Auto dismiss if duration is set
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id))
      }, newNotification.duration)
    }

    return id
  }, [])

  const dismissNotification = React.useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAll = React.useCallback(() => {
    setNotifications([])
  }, [])

  const showToast = React.useCallback((
    message: string,
    type: NotificationType = "info",
    options: Partial<NotificationItem> = {}
  ) => {
    return addNotification({ message, type, ...options })
  }, [addNotification])

  const showSuccess = React.useCallback((message: string, options: Partial<NotificationItem> = {}) => {
    return showToast(message, "success", options)
  }, [showToast])

  const showError = React.useCallback((message: string, options: Partial<NotificationItem> = {}) => {
    return showToast(message, "error", { duration: 7000, ...options })
  }, [showToast])

  const showWarning = React.useCallback((message: string, options: Partial<NotificationItem> = {}) => {
    return showToast(message, "warning", options)
  }, [showToast])

  const showInfo = React.useCallback((message: string, options: Partial<NotificationItem> = {}) => {
    return showToast(message, "info", options)
  }, [showToast])

  const value: NotificationContextValue = {
    notifications,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    dismissNotification,
    clearAll
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = React.useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

// Toast Notification Component
function ToastNotification({ notification, onDismiss }: {
  notification: NotificationItem
  onDismiss: (id: string) => void
}) {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      default:
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getBackgroundColor = (type: NotificationType) => {
    switch (type) {
      case "success":
        return "bg-green-50 border-green-200"
      case "error":
        return "bg-red-50 border-red-200"
      case "warning":
        return "bg-yellow-50 border-yellow-200"
      default:
        return "bg-blue-50 border-blue-200"
    }
  }

  return (
    <Card className={cn(
      "w-full max-w-sm shadow-lg animate-in slide-in-from-right-full",
      getBackgroundColor(notification.type)
    )}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">
            {getIcon(notification.type)}
          </div>
          <div className="flex-1 min-w-0">
            {notification.title && (
              <h4 className="text-sm font-medium text-gray-900 mb-1">
                {notification.title}
              </h4>
            )}
            <p className="text-sm text-gray-700">{notification.message}</p>
            {notification.action && (
              <div className="mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={notification.action.onClick}
                >
                  {notification.action.label}
                </Button>
              </div>
            )}
          </div>
          {notification.dismissible && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDismiss(notification.id)}
              className="flex-shrink-0 h-6 w-6 p-0"
            >
              ×
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Notification Container
function NotificationContainer() {
  const { notifications, dismissNotification } = useNotifications()

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <ToastNotification
          key={notification.id}
          notification={notification}
          onDismiss={dismissNotification}
        />
      ))}
    </div>
  )
}

// Alert Banner Component
export function AlertBanner({
  type,
  title,
  message,
  dismissible = false,
  onDismiss,
  action,
  className
}: AlertBannerProps) {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      default:
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getBannerStyles = (type: NotificationType) => {
    switch (type) {
      case "success":
        return "bg-green-50 border-green-200 text-green-800"
      case "error":
        return "bg-red-50 border-red-200 text-red-800"
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-800"
      default:
        return "bg-blue-50 border-blue-200 text-blue-800"
    }
  }

  return (
    <div className={cn(
      "rounded-md border p-4",
      getBannerStyles(type),
      className
    )}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {getIcon(type)}
        </div>
        <div className="ml-3 flex-1">
          {title && (
            <h3 className="text-sm font-medium mb-1">{title}</h3>
          )}
          <p className="text-sm">{message}</p>
          {action && (
            <div className="mt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={action.onClick}
                className="text-xs"
              >
                {action.label}
              </Button>
            </div>
          )}
        </div>
        {dismissible && onDismiss && (
          <div className="ml-auto pl-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={onDismiss}
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// Loading State Component
interface LoadingStateProps {
  loading: boolean
  children: React.ReactNode
  fallback?: React.ReactNode
  className?: string
}

export function LoadingState({
  loading,
  children,
  fallback,
  className
}: LoadingStateProps) {
  if (loading) {
    return (
      <div className={cn("flex items-center justify-center p-8", className)}>
        {fallback || (
          <div className="text-center space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        )}
      </div>
    )
  }

  return <>{children}</>
}

// Empty State Component
interface EmptyStateProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  icon?: React.ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className
}: EmptyStateProps) {
  return (
    <div className={cn("text-center p-8", className)}>
      {icon && (
        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-muted p-3">
            {icon}
          </div>
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

// Error State Component
interface ErrorStateProps {
  title?: string
  message: string
  retry?: () => void
  className?: string
}

export function ErrorState({
  title = "Something went wrong",
  message,
  retry,
  className
}: ErrorStateProps) {
  return (
    <div className={cn("text-center p-8", className)}>
      <div className="flex justify-center mb-4">
        <div className="rounded-full bg-red-100 p-3">
          <AlertCircle className="h-6 w-6 text-red-600" />
        </div>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{message}</p>
      {retry && (
        <Button onClick={retry} variant="outline">
          Try Again
        </Button>
      )}
    </div>
  )
}
