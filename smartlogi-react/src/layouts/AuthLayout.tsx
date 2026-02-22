import { Outlet } from 'react-router-dom'
import { Package } from 'lucide-react'

export default function AuthLayout() {
    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
                    <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-blue-300 rounded-full blur-3xl"></div>
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-center px-16 text-white">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-2xl">
                            <Package className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold">SmartLogi</h1>
                            <p className="text-blue-200 text-lg">Logistics Platform</p>
                        </div>
                    </div>

                    <h2 className="text-5xl font-bold leading-tight mb-6">
                        Gérez vos livraisons
                        <span className="block text-blue-200">en toute simplicité</span>
                    </h2>

                    <p className="text-xl text-blue-100 max-w-md leading-relaxed">
                        Une plateforme moderne pour suivre, gérer et optimiser
                        toutes vos opérations de logistique.
                    </p>

                    {/* Features */}
                    <div className="mt-12 space-y-4">
                        {[
                            'Suivi en temps réel',
                            'Gestion des livreurs',
                            'Rapports détaillés'
                        ].map((feature, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center">
                                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <span className="text-lg">{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-8 left-16 text-blue-200/50 text-sm">
                    © 2026 SmartLogi. Tous droits réservés.
                </div>
            </div>

            {/* Right Panel - Auth Forms */}
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/30 px-4 py-12">
                <div className="w-full max-w-md animate-slide-up">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}
