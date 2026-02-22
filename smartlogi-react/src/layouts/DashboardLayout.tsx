import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../store/slices/authSlice'
import { useAppSelector } from '../store/hooks'
import type { AppDispatch } from '../store/store'
import {
    LayoutDashboard,
    Package,
    Truck,
    LogOut,
    ChevronRight,
    Bell,
    Search,
    Menu,
    Settings,
    Map,
    ShoppingBag,
    Inbox
} from 'lucide-react'
import { useState } from 'react'

export default function DashboardLayout() {
    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()
    const location = useLocation()
    const { user } = useAppSelector((state) => state.auth)
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

    const handleLogout = () => {
        dispatch(logout())
        navigate('/login')
    }

    const navItems = [
        { path: '/manager', label: 'Dashboard', icon: LayoutDashboard, roles: ['ROLE_GESTIONNAIRE', 'ROLE_MANAGER'] },
        { path: '/parcels', label: 'Colis', icon: Package, roles: ['ROLE_GESTIONNAIRE', 'ROLE_EXPEDITEUR', 'ROLE_MANAGER'] },
        { path: '/zones', label: 'Zones', icon: Map, roles: ['ROLE_GESTIONNAIRE', 'ROLE_MANAGER'] },
        { path: '/products', label: 'Produits', icon: ShoppingBag, roles: ['ROLE_GESTIONNAIRE', 'ROLE_MANAGER'] },
        { path: '/driver', label: 'Livraisons', icon: Truck, roles: ['ROLE_LIVREUR'] },
        { path: '/client', label: 'Mes Envois', icon: Package, roles: ['ROLE_CLIENT', 'ROLE_EXPEDITEUR'] },
        { path: '/recipient', label: 'Mes Colis', icon: Inbox, roles: ['ROLE_DESTINATAIRE'] },
    ]

    const filteredNavItems = navItems.filter(item => {
        if (!user?.role) return false
        const userRoles = Array.isArray(user.role) ? user.role : [user.role]
        return item.roles.some(role => userRoles.includes(role))
    })

    const isActive = (path: string) => location.pathname === path

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
            {/* Sidebar */}
            <aside
                className={`
                    ${sidebarCollapsed ? 'w-20' : 'w-72'} 
                    flex-shrink-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
                    transition-all duration-300 ease-out
                    flex flex-col
                    shadow-2xl shadow-slate-900/50
                `}
            >
                {/* Logo */}
                <div className="flex h-20 items-center justify-between px-6 border-b border-white/10">
                    {!sidebarCollapsed && (
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                <Package className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white">SmartLogi</h1>
                                <p className="text-xs text-slate-400">Logistics Platform</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
                    {filteredNavItems.map((item) => {
                        const Icon = item.icon
                        const active = isActive(item.path)
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`
                                    flex items-center gap-3 px-4 py-3 rounded-xl
                                    transition-all duration-200 group
                                    ${active
                                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                                    }
                                `}
                            >
                                <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'}`} />
                                {!sidebarCollapsed && (
                                    <>
                                        <span className="font-medium flex-1">{item.label}</span>
                                        {active && <ChevronRight className="h-4 w-4" />}
                                    </>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                {/* User Section */}
                <div className="border-t border-white/10 p-4">
                    {!sidebarCollapsed && (
                        <div className="flex items-center gap-3 mb-4 px-2">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
                                {user?.email?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{user?.email}</p>
                                <p className="text-xs text-slate-400 truncate">
                                    {Array.isArray(user?.role) ? user.role[0] : user?.role}
                                </p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className={`
                            flex items-center gap-3 w-full px-4 py-3 rounded-xl
                            text-slate-400 hover:text-red-400 hover:bg-red-500/10
                            transition-all duration-200
                        `}
                    >
                        <LogOut className="h-5 w-5" />
                        {!sidebarCollapsed && <span className="font-medium">Se déconnecter</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 px-8 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="w-80 pl-12 pr-4 py-2.5 rounded-xl bg-slate-100/80 border border-transparent focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="relative p-2.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                        </button>
                        <button className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors">
                            <Settings className="h-5 w-5" />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto">
                    <div className="animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    )
}
