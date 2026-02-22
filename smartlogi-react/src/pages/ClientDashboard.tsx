import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { parcelService, type Parcel } from '../services/parcelService'
import { useNotification } from '../context/NotificationContext'
import { useAppSelector } from '../store/hooks'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import {
    Package,
    Plus,
    Search,
    Eye,
    Edit,
    XCircle,
    Clock,
    TrendingUp,
    Truck
} from 'lucide-react'
import clsx from 'clsx'

export default function ClientDashboard() {
    const [parcels, setParcels] = useState<Parcel[]>([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const { showNotification } = useNotification()
    const navigate = useNavigate()
    const { user } = useAppSelector((state) => state.auth)

    const loadMyParcels = useCallback(async () => {
        if (!user?.id) return

        setLoading(true)
        try {
            const data = await parcelService.getMyParcels(String(user.id))
            let loadedParcels: Parcel[] = []
            if (Array.isArray(data)) {
                loadedParcels = data
            } else if (data && (data as any).content) {
                loadedParcels = (data as any).content
            } else if (data && (data as any).data) {
                loadedParcels = (data as any).data
            }
            setParcels(loadedParcels)
        } catch (error) {
            console.error('Failed to load parcels', error)
            showNotification('error', 'Impossible de charger vos colis')
        } finally {
            setLoading(false)
        }
    }, [user?.id, showNotification])

    useEffect(() => {
        loadMyParcels()
    }, [loadMyParcels])

    const handleCancelParcel = async (id: string | number) => {
        if (!confirm('Êtes-vous sûr de vouloir annuler ce colis ?')) return

        try {
            await parcelService.updateStatus(id, 'ANNULE')
            showNotification('success', 'Colis annulé avec succès')
            setParcels(parcels.map(p => String(p.id) === String(id) ? { ...p, statut: 'ANNULE', status: 'ANNULE' } : p))
        } catch (error) {
            showNotification('error', 'Erreur lors de l\'annulation')
        }
    }

    const filteredParcels = parcels.filter(p =>
        (p.numeroSuivi || p.trackingNumber)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.destinataireNom || p.recipientName)?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getStatusBadgeClass = (status: string) => {
        const classes: Record<string, string> = {
            CREE: 'bg-blue-100 text-blue-700 border-blue-200',
            EN_ATTENTE: 'bg-amber-100 text-amber-700 border-amber-200',
            EN_COURS: 'bg-indigo-100 text-indigo-700 border-indigo-200',
            EN_TRANSIT: 'bg-purple-100 text-purple-700 border-purple-200',
            LIVRE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            ANNULE: 'bg-red-100 text-red-700 border-red-200',
            RETOURNE: 'bg-slate-100 text-slate-700 border-slate-200',
        }
        return classes[status] || 'bg-slate-100 text-slate-600 border-slate-200'
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'LIVRE': return <Package className="h-4 w-4" />
            case 'EN_COURS': case 'EN_TRANSIT': return <Truck className="h-4 w-4" />
            default: return <Clock className="h-4 w-4" />
        }
    }


    const stats = {
        total: parcels.length,
        enCours: parcels.filter(p => ['EN_COURS', 'EN_TRANSIT'].includes(p.statut || p.status || '')).length,
        livres: parcels.filter(p => (p.statut || p.status) === 'LIVRE').length,
    }

    return (
        <div className="min-h-screen p-8 space-y-8">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Package className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Mon Espace Client</h1>
                        <p className="text-slate-500 mt-0.5">Suivez et gérez vos expéditions</p>
                    </div>
                </div>
                <Link to="/parcels/new">
                    <Button glow className="shadow-lg">
                        <Plus className="h-4 w-4 mr-2" />
                        Nouvel Envoi
                    </Button>
                </Link>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                    { label: 'Total Colis', value: stats.total, icon: Package, color: 'from-slate-500 to-slate-600' },
                    { label: 'En cours', value: stats.enCours, icon: Truck, color: 'from-blue-500 to-indigo-600' },
                    { label: 'Livrés', value: stats.livres, icon: TrendingUp, color: 'from-emerald-500 to-teal-600' },
                ].map((stat, index) => {
                    const Icon = stat.icon
                    return (
                        <Card key={index} hover className="p-6 relative overflow-hidden">
                            <div className="flex items-start justify-between">
                                <div className="relative z-10">
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                                </div>
                                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                                    <Icon className="h-6 w-6 text-white" />
                                </div>
                            </div>
                            <div className={`absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-gradient-to-br ${stat.color} opacity-10`}></div>
                        </Card>
                    )
                })}
            </div>


            <Card className="overflow-hidden">

                <div className="flex items-center gap-4 p-5 border-b border-slate-100">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Rechercher un colis..."
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50 border border-transparent focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16">
                        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                    </div>
                ) : filteredParcels.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Colis</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Destinataire</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Ville</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Priorité</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Statut</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Livreur</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Prix</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Date</th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredParcels.map((parcel) => {
                                    const status = parcel.statut || parcel.status || ''
                                    const priority = parcel.priorite || 'NORMALE'
                                    return (
                                        <tr key={parcel.id} className="hover:bg-blue-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                                                        {parcel.numeroSuivi || parcel.trackingNumber}
                                                    </span>
                                                    {parcel.poids && (
                                                        <span className="ml-2 text-xs text-slate-400">{parcel.poids} kg</span>
                                                    )}
                                                    {parcel.description && (
                                                        <p className="text-xs text-slate-500 mt-1 max-w-[200px] truncate">{parcel.description}</p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center">
                                                        <Package className="h-4 w-4 text-slate-500" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-900">{parcel.destinataireNom || parcel.recipientName || '-'}</p>
                                                        <p className="text-xs text-slate-500 max-w-[150px] truncate">
                                                            {parcel.destinataireTelephone || parcel.destinataireEmail || '-'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-slate-700 font-medium">{parcel.villeDestination || '-'}</p>
                                                {parcel.zoneNom && (
                                                    <p className="text-xs text-slate-400">Zone: {parcel.zoneNom}</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={clsx(
                                                    'inline-flex px-2.5 py-1 rounded-full text-xs font-bold',
                                                    priority === 'URGENTE' && 'bg-red-100 text-red-700',
                                                    priority === 'HAUTE' && 'bg-orange-100 text-orange-700',
                                                    priority === 'NORMALE' && 'bg-blue-100 text-blue-700',
                                                    priority === 'BASSE' && 'bg-slate-100 text-slate-600'
                                                )}>
                                                    {priority}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={clsx(
                                                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border',
                                                    getStatusBadgeClass(status)
                                                )}>
                                                    {getStatusIcon(status)}
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {parcel.livreurNom ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-7 w-7 rounded-full bg-green-100 flex items-center justify-center">
                                                            <Truck className="h-3.5 w-3.5 text-green-600" />
                                                        </div>
                                                        <span className="text-sm text-slate-700">{parcel.livreurNom}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">Non assigné</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-semibold text-emerald-600">
                                                    {parcel.prix ? `${parcel.prix.toFixed(2)} MAD` : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {(parcel.dateCreation || parcel.createdAt)
                                                        ? new Date(parcel.dateCreation || parcel.createdAt || '').toLocaleDateString()
                                                        : '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-blue-600 hover:bg-blue-50"
                                                        onClick={() => navigate(`/parcels/${parcel.id}`)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-amber-600 hover:bg-amber-50"
                                                        onClick={() => navigate(`/parcels/${parcel.id}/edit`)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    {status !== 'ANNULE' && status !== 'LIVRE' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-red-600 hover:bg-red-50"
                                                            onClick={() => handleCancelParcel(parcel.id)}
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 text-center">
                        <div className="max-w-sm mx-auto">
                            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-6">
                                <Package className="h-10 w-10 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">Aucun colis</h3>
                            <p className="text-slate-500 mb-6">Vous n'avez pas encore de colis enregistrés.</p>
                            <Link to="/parcels/new">
                                <Button glow>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Créer votre premier envoi
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    )
}
