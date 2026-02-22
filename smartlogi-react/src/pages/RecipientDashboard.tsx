import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { parcelService, type Parcel } from '../services/parcelService'
import { useAppSelector } from '../store/hooks'
import { Card } from '../components/ui/Card'
import { Package, Clock, CheckCircle, Truck, AlertCircle, MapPin, User } from 'lucide-react'

export default function RecipientDashboard() {
    const { user } = useAppSelector((state) => state.auth)
    const [parcels, setParcels] = useState<Parcel[]>([])
    const [loading, setLoading] = useState(true)


    const loadParcels = useCallback(async () => {
        if (!user?.id) return

        setLoading(true)
        try {
            const data = await parcelService.getParcelsByDestinataire(String(user.id))
            setParcels(data)
        } catch (error) {
            console.error('Error loading parcels:', error)
        } finally {
            setLoading(false)
        }
    }, [user?.id])

    useEffect(() => {
        loadParcels()
    }, [loadParcels])


    const getStatusBadgeClass = (status: string): string => {
        const classes: Record<string, string> = {
            'CREE': 'bg-blue-100 text-blue-700 border-blue-200',
            'EN_ATTENTE': 'bg-amber-100 text-amber-700 border-amber-200',
            'EN_COURS': 'bg-indigo-100 text-indigo-700 border-indigo-200',
            'EN_TRANSIT': 'bg-purple-100 text-purple-700 border-purple-200',
            'LIVRE': 'bg-emerald-100 text-emerald-700 border-emerald-200',
            'ANNULE': 'bg-red-100 text-red-700 border-red-200',
            'RETOURNE': 'bg-slate-100 text-slate-700 border-slate-200',
        }
        return classes[status] || 'bg-slate-100 text-slate-600 border-slate-200'
    }

    const getStatusLabel = (status: string): string => {
        const labels: Record<string, string> = {
            'CREE': 'Créé',
            'EN_ATTENTE': 'En attente',
            'EN_COURS': 'En cours',
            'EN_TRANSIT': 'En transit',
            'LIVRE': 'Livré',
            'ANNULE': 'Annulé',
            'RETOURNE': 'Retourné'
        }
        return labels[status] || status
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'LIVRE': return <CheckCircle className="h-5 w-5" />
            case 'EN_TRANSIT': return <Truck className="h-5 w-5" />
            case 'ANNULE': return <AlertCircle className="h-5 w-5" />
            default: return <Clock className="h-5 w-5" />
        }
    }


    const stats = {
        total: parcels.length,
        enCours: parcels.filter(p => ['EN_COURS', 'EN_TRANSIT', 'EN_ATTENTE'].includes(p.statut)).length,
        livres: parcels.filter(p => p.statut === 'LIVRE').length,
        enAttente: parcels.filter(p => p.statut === 'EN_ATTENTE' || p.statut === 'CREE').length
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
            <div className="max-w-7xl mx-auto px-4 py-8">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Mes Colis à Recevoir</h1>
                    <p className="text-slate-500 mt-1">
                        Bienvenue, <span className="font-medium text-slate-700">{user?.email}</span>
                    </p>
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="p-6 relative overflow-hidden group hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total Colis</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                                <Package className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 relative overflow-hidden group hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">En Transit</p>
                                <p className="text-3xl font-bold text-purple-600 mt-1">{stats.enCours}</p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                                <Truck className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 relative overflow-hidden group hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">Livrés</p>
                                <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.livres}</p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                                <CheckCircle className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 relative overflow-hidden group hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">En Attente</p>
                                <p className="text-3xl font-bold text-amber-600 mt-1">{stats.enAttente}</p>
                            </div>
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                                <Clock className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </Card>
                </div>


                <Card className="overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                        <h2 className="text-lg font-semibold text-slate-800 flex items-center">
                            <Package className="h-5 w-5 mr-2 text-indigo-500" />
                            Mes Colis ({parcels.length})
                        </h2>
                    </div>

                    {parcels.length === 0 ? (
                        <div className="p-12 text-center">
                            <Package className="h-16 w-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-700 mb-2">Aucun colis à recevoir</h3>
                            <p className="text-slate-500">Vous n'avez pas encore de colis en attente de livraison.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {parcels.map((parcel) => (
                                <Link
                                    key={parcel.id}
                                    to={`/parcels/${parcel.id}`}
                                    className="flex items-center justify-between p-6 hover:bg-blue-50/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                            <Package className="h-6 w-6 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded inline-block">
                                                {parcel.numeroSuivi || parcel.trackingNumber}
                                            </p>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <User className="h-3.5 w-3.5" />
                                                    {parcel.clientExpediteurNom || 'Expéditeur'}
                                                </span>
                                                {parcel.villeDestination && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3.5 w-3.5" />
                                                        {parcel.villeDestination}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="text-right text-sm text-slate-500">
                                            <p>{parcel.dateCreation ? new Date(parcel.dateCreation).toLocaleDateString() : '-'}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(parcel.statut)}`}>
                                            {getStatusIcon(parcel.statut)}
                                            {getStatusLabel(parcel.statut)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    )
}
