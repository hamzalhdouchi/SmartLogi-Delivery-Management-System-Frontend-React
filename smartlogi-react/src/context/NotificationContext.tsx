import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import clsx from 'clsx'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

interface Notification {
    id: string
    type: NotificationType
    message: string
}

interface NotificationContextType {
    notifications: Notification[]
    showNotification: (type: NotificationType, message: string) => void
    removeNotification: (id: string) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([])

    const removeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, [])

    const showNotification = useCallback((type: NotificationType, message: string) => {
        const id = Math.random().toString(36).substring(7)
        setNotifications((prev) => [...prev, { id, type, message }])
        setTimeout(() => {
            removeNotification(id)
        }, 5000)
    }, [removeNotification])

    const getNotificationStyles = (type: NotificationType) => {
        switch (type) {
            case 'success':
                return {
                    container: 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 shadow-emerald-100',
                    icon: 'text-emerald-500',
                    text: 'text-emerald-800'
                }
            case 'error':
                return {
                    container: 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200 shadow-red-100',
                    icon: 'text-red-500',
                    text: 'text-red-800'
                }
            case 'warning':
                return {
                    container: 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 shadow-amber-100',
                    icon: 'text-amber-500',
                    text: 'text-amber-800'
                }
            case 'info':
                return {
                    container: 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-blue-100',
                    icon: 'text-blue-500',
                    text: 'text-blue-800'
                }
        }
    }

    const getIcon = (type: NotificationType) => {
        const iconClass = "h-5 w-5"
        switch (type) {
            case 'success': return <CheckCircle className={iconClass} />
            case 'error': return <AlertCircle className={iconClass} />
            case 'warning': return <AlertTriangle className={iconClass} />
            case 'info': return <Info className={iconClass} />
        }
    }

    return (
        <NotificationContext.Provider value={{ notifications, showNotification, removeNotification }}>
            {children}
            <div className="fixed top-24 right-6 z-50 w-full max-w-sm space-y-3">
                {notifications.map((notification, index) => {
                    const styles = getNotificationStyles(notification.type)
                    return (
                        <div
                            key={notification.id}
                            className={clsx(
                                'flex items-start gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-sm',
                                'animate-in slide-in-from-right-5 fade-in duration-300',
                                styles.container
                            )}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className={clsx('flex-shrink-0 mt-0.5', styles.icon)}>
                                {getIcon(notification.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className={clsx('text-sm font-medium', styles.text)}>
                                    {notification.message}
                                </p>
                            </div>
                            <button
                                type="button"
                                className={clsx(
                                    'flex-shrink-0 p-1 rounded-lg transition-colors hover:bg-white/50',
                                    styles.text
                                )}
                                onClick={() => removeNotification(notification.id)}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )
                })}
            </div>
        </NotificationContext.Provider>
    )
}

export function useNotification() {
    const context = useContext(NotificationContext)
    if (context === undefined) {
        throw new Error('useNotification must be used within a NotificationProvider')
    }
    return context
}
