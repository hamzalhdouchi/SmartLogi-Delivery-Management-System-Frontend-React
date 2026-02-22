import { useState, useEffect } from 'react'
import { parcelService, type Parcel } from '../services/parcelService'
import { useNotification } from '../context/NotificationContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import {
    Truck,
    Package,
    MapPin,
    CheckCircle,
    Clock,
    Navigation,
    RefreshCw
} from 'lucide-react'
import clsx from 'clsx'

export default function DriverDashboard() {
    const [parcels, setParcels] = useState<Parcel[]>([])
    const [loading, setLoading] = useState(false)
    const [filterStatus, setFilterStatus] = useState<string>('')
    const { showNotification } = useNotification()

    useEffect(() => {
        loadAssignedParcels()
    }, [])

    const loadAssignedParcels = async () => {
        setLoading(true)
        try {
            const data = await parcelService.getParcelsByLivreur()
            setParcels(Array.isArray(data) ? data : data.content || [])
        } catch (error) {
            console.error('Failed to load assigned parcels', error)
            showNotification('error', 'Impossible de charger vos affectations')
        } finally {
            setLoading(false)
        }
    }

    const handleStatusUpdate = async (id: number | string, newStatus: string) => {
        try {
            await parcelService.updateStatus(id, newStatus)
            showNotification('success', `Statut mis à jour : ${newStatus}`)
            loadAssignedParcels()
        } catch (error) {
            showNotification('error', 'Erreur lors de la mise à jour')
        }
    }

    const filteredParcels = filterStatus
        ? parcels.filter(p => (p.statut || p.status) === filterStatus)
        : parcels

    const statusOptions = [
        { value: '', label: 'Tous', icon: Package },
        { value: 'EN_ATTENTE', label: 'En attente', icon: Clock },
        { value: 'EN_COURS', label: 'En cours', icon: Navigation },
        { value: 'LIVRE', label: 'Livrés', icon: CheckCircle },
    ]

    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'LIVRE': return {
                badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
                card: 'border-l-emerald-500'
            }
            case 'EN_COURS': return {
                badge: 'bg-blue-100 text-blue-700 border-blue-200',
                card: 'border-l-blue-500'
            }
            case 'EN_ATTENTE': return {
                badge: 'bg-amber-100 text-amber-700 border-amber-200',
                card: 'border-l-amber-500'
            }
            default: return {
                badge: 'bg-slate-100 text-slate-700 border-slate-200',
                card: 'border-l-slate-400'
            }
        }
    }


    const stats = {
        total: parcels.length,
        enAttente: parcels.filter(p => (p.statut || p.status) === 'EN_ATTENTE').length,
        enCours: parcels.filter(p => (p.statut || p.status) === 'EN_COURS').length,
        livres: parcels.filter(p => (p.statut || p.status) === 'LIVRE').length,
    }

    return (
        <div className="min-h-screen p-8 space-y-8">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <Truck className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Espace Livreur</h1>
                        <p className="text-slate-500 mt-0.5">Gérez vos livraisons assignées</p>
                    </div>
                </div>
                <Button variant="secondary" onClick={loadAssignedParcels} disabled={loading}>
                    <RefreshCw className={clsx("h-4 w-4 mr-2", loading && "animate-spin")} />
                    Actualiser
                </Button>
            </div>


            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total', value: stats.total, color: 'from-slate-500 to-slate-600' },
                    { label: 'En attente', value: stats.enAttente, color: 'from-amber-500 to-orange-600' },
                    { label: 'En cours', value: stats.enCours, color: 'from-blue-500 to-indigo-600' },
                    { label: 'Livrés', value: stats.livres, color: 'from-emerald-500 to-teal-600' },
                ].map((stat, index) => (
                    <Card key={index} className="p-4 relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                        </div>
                        <div className={`absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-gradient-to-br ${stat.color} opacity-10`}></div>
                    </Card>
                ))}
            </div>


            <div className="flex gap-2 overflow-x-auto pb-2">
                {statusOptions.map(option => {
                    const Icon = option.icon
                    const isActive = filterStatus === option.value
                    return (
                        <Button
                            key={option.value}
                            variant={isActive ? 'primary' : 'ghost'}
                            onClick={() => setFilterStatus(option.value)}
                            size="sm"
                            className={clsx(!isActive && 'text-slate-600')}
                        >
                            <Icon className="h-4 w-4 mr-1.5" />
                            {option.label}
                        </Button>
                    )
                })}
            </div>


            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
                </div>
            ) : filteredParcels.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredParcels.map(parcel => {
                        const status = parcel.statut || parcel.status || ''
                        const styles = getStatusStyles(status)
                        return (
                            <Card
                                key={parcel.id}
                                className={clsx(
                                    'p-0 overflow-hidden border-l-4 hover:shadow-xl transition-all duration-300',
                                    styles.card
                                )}
                            >
                                <div className="p-5 space-y-4">

                                    <div className="flex items-start justify-between">
                                        <div>
                                            <span className="font-mono text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600">
                                                #{parcel.numeroSuivi || parcel.trackingNumber}
                                            </span>
                                        </div>
                                        <span className={clsx(
                                            'px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5',
                                            styles.badge
                                        )}>
                                            <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                            {status}
                                        </span>
                                    </div>


                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                                                <Package className="h-5 w-5 text-indigo-600" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {parcel.destinataireNom || parcel.recipientName}
                                                </p>
                                                <p className="text-sm text-slate-500">{parcel.destinataireTelephone || '-'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg p-3">
                                            <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                                            <p className="line-clamp-2">{parcel.destinataireAdresse || parcel.deliveryAddress || 'Adresse non renseignée'}</p>
                                        </div>

                                        {(parcel.dateCreation || parcel.createdAt) && (
                                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                                <Clock className="h-4 w-4" />
                                                <span>{new Date(parcel.dateCreation || parcel.createdAt || '').toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>


                                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        {status !== 'EN_COURS' && status !== 'LIVRE' && (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => handleStatusUpdate(parcel.id, 'EN_COURS')}
                                                className="w-full"
                                            >
                                                <Navigation className="h-3.5 w-3.5 mr-1.5" />
                                                En cours
                                            </Button>
                                        )}
                                        {status !== 'LIVRE' && (
                                            <Button
                                                size="sm"
                                                className={clsx(
                                                    "w-full",
                                                    status === 'EN_COURS' && "col-span-2"
                                                )}
                                                onClick={() => handleStatusUpdate(parcel.id, 'LIVRE')}
                                            >
                                                <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                                                Marquer Livré
                                            </Button>
                                        )}
                                        {status === 'LIVRE' && (
                                            <div className="col-span-2 flex items-center justify-center gap-2 text-emerald-600 font-semibold">
                                                <CheckCircle className="h-5 w-5" />
                                                Livraison terminée
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <Card className="p-16 text-center">
                    <div className="max-w-sm mx-auto">
                        <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-6">
                            <Truck className="h-10 w-10 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">Aucune livraison</h3>
                        <p className="text-slate-500">Vous n'avez aucune livraison assignée pour le moment.</p>
                    </div>
                </Card>
            )}
        </div>
    )
}
