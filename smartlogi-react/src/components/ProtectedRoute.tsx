import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

interface ProtectedRouteProps {
    children: ReactNode
    allowedRoles?: string[]
}

// Helper to get the home route for a given role
function getHomeRouteForRole(role: string | undefined): string {
    if (!role) return '/login'

    const normalizedRole = role.toUpperCase()

    if (normalizedRole.includes('GESTIONNAIRE') || normalizedRole.includes('ADMIN')) {
        return '/manager'
    }
    if (normalizedRole.includes('LIVREUR') || normalizedRole.includes('DRIVER')) {
        return '/driver'
    }
    if (normalizedRole.includes('CLIENT') || normalizedRole.includes('EXPEDITEUR') || normalizedRole.includes('SENDER')) {
        return '/client'
    }
    if (normalizedRole.includes('DESTINATAIRE') || normalizedRole.includes('RECIPIENT')) {
        return '/dashboard/recipient'
    }

    // Default to manager for any authenticated user without a specific role
    return '/manager'
}

// Helper to check if a user has any of the allowed roles
function hasAnyRole(userRole: string | string[] | undefined | null, allowedRoles: string[]): boolean {
    if (!userRole) return false

    const roles = Array.isArray(userRole) ? userRole : [userRole]

    return roles.some(role => {
        const normalizedRole = role.toUpperCase()
        return allowedRoles.some(allowedRole => {
            const normalizedAllowed = allowedRole.toUpperCase()
            return normalizedRole.includes(normalizedAllowed.replace('ROLE_', '')) ||
                normalizedRole === normalizedAllowed
        })
    })
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { isAuthenticated, user, loading } = useAppSelector((state) => state.auth)
    const location = useLocation()

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    // If no specific roles required, allow access
    if (!allowedRoles || allowedRoles.length === 0) {
        return <>{children}</>
    }

    // Check if user has required role
    if (hasAnyRole(user?.role, allowedRoles)) {
        return <>{children}</>
    }

    // User doesn't have required role - redirect to their appropriate dashboard
    const actualRole = Array.isArray(user?.role) ? user?.role[0] : user?.role
    const targetRoute = getHomeRouteForRole(actualRole)

    // Prevent infinite redirect by checking if we're already on the target route
    if (location.pathname === targetRoute) {
        // User is already on their home route but doesn't have access - show them the content anyway
        // This prevents loops when there's a role mismatch
        return <>{children}</>
    }

    return <Navigate to={targetRoute} replace />
}
