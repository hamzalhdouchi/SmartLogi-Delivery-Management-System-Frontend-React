import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loginUser, loginRecipient, clearError } from '../store/slices/authSlice'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { authService } from '../services/authService'
import { Mail, Lock, User, ArrowRight, Package } from 'lucide-react'


function getHomeRouteForRole(role: string | undefined): string {
    if (!role) return '/manager'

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

    return '/manager'
}

export default function Login() {
    const [loginMode, setLoginMode] = useState<'user' | 'recipient'>('user')
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
    })
    const [validationErrors, setValidationErrors] = useState<any>({})
    const hasRedirected = useRef(false)

    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { loading, error, isAuthenticated, user } = useAppSelector((state) => state.auth)

    useEffect(() => {

        if (isAuthenticated && user && !hasRedirected.current) {
            hasRedirected.current = true
            const userRole = Array.isArray(user.role) ? user.role[0] : user.role
            const targetRoute = getHomeRouteForRole(userRole)


            const from = (location.state as any)?.from?.pathname
            if (from && from !== '/login' && from !== '/') {
                navigate(from, { replace: true })
            } else {
                navigate(targetRoute, { replace: true })
            }
        }
    }, [isAuthenticated, user, navigate, location.state])


    useEffect(() => {
        if (!isAuthenticated) {
            hasRedirected.current = false
        }
    }, [isAuthenticated])

    const validate = () => {
        const errors: any = {}
        if (loginMode === 'user') {
            if (!formData.username) errors.username = 'Ce champ est requis'
            if (!formData.password) errors.password = 'Ce champ est requis'
            else if (formData.password.length < 6) errors.password = 'Minimum 6 caractères'
        } else {
            if (!formData.email) errors.email = 'Ce champ est requis'
            else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Email invalide'
        }
        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        dispatch(clearError())
        if (!validate()) return


        hasRedirected.current = false

        if (loginMode === 'user') {
            dispatch(loginUser({ username: formData.username, password: formData.password }))
        } else {
            dispatch(loginRecipient(formData.email))
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
        if (validationErrors[e.target.id]) {
            setValidationErrors({ ...validationErrors, [e.target.id]: null })
        }
    }

    return (
        <div className="w-full">

            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Package className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900">SmartLogi</h1>
            </div>

            <Card variant="glass" className="p-8 backdrop-blur-xl">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Bienvenue
                    </h2>
                    <p className="text-slate-500 mt-2">
                        Connectez-vous pour accéder à votre espace
                    </p>
                </div>


                <div className="flex bg-slate-100 rounded-xl p-1 mb-8">
                    <button
                        onClick={() => setLoginMode('user')}
                        className={`
                            flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200
                            ${loginMode === 'user'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                            }
                        `}
                    >
                        <User className="h-4 w-4 inline-block mr-2" />
                        Utilisateur
                    </button>
                    <button
                        onClick={() => setLoginMode('recipient')}
                        className={`
                            flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200
                            ${loginMode === 'recipient'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                            }
                        `}
                    >
                        <Package className="h-4 w-4 inline-block mr-2" />
                        Destinataire
                    </button>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 border border-red-100 p-4 flex items-start gap-3">
                        <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-red-600 text-xs">!</span>
                        </div>
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {loginMode === 'user' ? (
                        <>
                            <Input
                                id="username"
                                label="Email ou nom d'utilisateur"
                                type="email"
                                placeholder="votre@email.com"
                                autoComplete="username"
                                value={formData.username}
                                onChange={handleInputChange}
                                error={validationErrors.username}
                                icon={<Mail className="h-5 w-5" />}
                            />
                            <Input
                                id="password"
                                label="Mot de passe"
                                type="password"
                                placeholder="••••••••"
                                autoComplete="current-password"
                                value={formData.password}
                                onChange={handleInputChange}
                                error={validationErrors.password}
                                icon={<Lock className="h-5 w-5" />}
                            />
                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                                    <span className="text-slate-600">Se souvenir de moi</span>
                                </label>
                                <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
                                    Mot de passe oublié ?
                                </a>
                            </div>
                        </>
                    ) : (
                        <Input
                            id="email"
                            label="Votre email"
                            type="email"
                            placeholder="votre@email.com"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            error={validationErrors.email}
                            helperText="Entrez l'email utilisé lors de l'envoi du colis"
                            icon={<Mail className="h-5 w-5" />}
                        />
                    )}

                    <Button type="submit" className="w-full" size="lg" isLoading={loading} glow>
                        {loginMode === 'user' ? 'Se connecter' : 'Suivre mon colis'}
                        <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                </form>

                {loginMode === 'user' && (
                    <>
                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="bg-white px-4 text-slate-500">Ou continuer avec</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Button
                                variant="outline"
                                onClick={() => authService.loginWithGoogle()}
                                className="gap-2"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Google
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => authService.loginWithGitHub()}
                                className="gap-2"
                            >
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                                </svg>
                                GitHub
                            </Button>
                        </div>
                    </>
                )}

                <p className="text-center text-slate-500 text-sm mt-8">
                    Pas encore de compte ?{' '}
                    <Link to="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
                        Créer un compte
                    </Link>
                </p>
            </Card>
        </div>
    )
}
