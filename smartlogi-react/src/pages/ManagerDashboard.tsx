import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { clientService, type ClientExpediteur } from '../services/clientService'
import { parcelService } from '../services/parcelService'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import {
    Users,
    Package,
    Search,
    Trash,
    Edit,
    Eye,
    ChevronLeft,
    ChevronRight,
    AlertTriangle,
    Plus,
    TrendingUp,
    Clock,
    CheckCircle,
    Truck
} from 'lucide-react'
import clsx from 'clsx'

export default function ManagerDashboard() {
    const [activeTab, setActiveTab] = useState<'clients' | 'parcels'>('clients')
    const [clients, setClients] = useState<ClientExpediteur[]>([])
    const [parcels, setParcels] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [clientToDelete, setClientToDelete] = useState<ClientExpediteur | null>(null)

    useEffect(() => {
        if (activeTab === 'clients') {
            loadClients()
        } else {
            loadParcels()
        }
    }, [activeTab, page])

    const loadClients = async () => {
        setLoading(true)
        try {
            const response = await clientService.getClients(page, 10, searchTerm)

            const data = response.data || response
            if (data.content) {
                setClients(data.content)
                setTotalPages(data.totalPages || 1)
            } else if (Array.isArray(data)) {
                setClients(data)
                setTotalPages(1)
            } else if (Array.isArray(response)) {
                setClients(response)
                setTotalPages(1)
            }
        } catch (error) {
            console.error('Failed to load clients', error)
        } finally {
            setLoading(false)
        }
    }

    const loadParcels = async () => {
        setLoading(true)
        try {
            const response = await parcelService.getAllParcels(page, 10)

            const data = response.data || response
            if (data.content) {
                setParcels(data.content)
                setTotalPages(data.totalPages || 1)
            } else if (Array.isArray(data)) {
                setParcels(data)
                setTotalPages(1)
            } else if (Array.isArray(response)) {
                setParcels(response)
                setTotalPages(1)
            }
        } catch (error) {
            console.error('Failed to load parcels', error)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteClient = async () => {
        if (!clientToDelete) return
        try {
            await clientService.deleteClient(clientToDelete.id)
            setClientToDelete(null)
            loadClients()
        } catch (error) {
            console.error('Failed to delete client', error)
        }
    }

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


    const stats = [
        { label: 'Total Clients', value: '1,234', icon: Users, color: 'from-blue-500 to-indigo-600', change: '+12%' },
        { label: 'Colis en cours', value: '89', icon: Package, color: 'from-amber-500 to-orange-600', change: '+5%' },
        { label: 'Livraisons', value: '456', icon: CheckCircle, color: 'from-emerald-500 to-teal-600', change: '+8%' },
        { label: 'Livreurs actifs', value: '23', icon: Truck, color: 'from-purple-500 to-pink-600', change: '+2' },
    ]

    return (
        <div className="p-8 space-y-8">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard Manager</h1>
                    <p className="text-slate-500 mt-1">Vue d'ensemble de votre activité</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/parcels/new">
                        <Button glow className="shadow-lg">
                            <Plus className="h-4 w-4 mr-2" />
                            Nouveau Colis
                        </Button>
                    </Link>
                </div>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon
                    return (
                        <Card key={index} hover className="p-6 relative overflow-hidden group">
                            <div className="flex items-start justify-between">
                                <div className="relative z-10">
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                                    <p className="text-sm text-emerald-600 font-medium mt-2 flex items-center gap-1">
                                        <TrendingUp className="h-3 w-3" />
                                        {stat.change}
                                    </p>
                                </div>
                                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform`}>
                                    <Icon className="h-7 w-7 text-white" />
                                </div>
                            </div>
                            <div className={`absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-gradient-to-br ${stat.color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
                        </Card>
                    )
                })}
            </div>


            <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl w-fit">
                <button
                    onClick={() => { setActiveTab('clients'); setPage(0); }}
                    className={clsx(
                        'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200',
                        activeTab === 'clients'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                    )}
                >
                    <Users className="h-4 w-4" />
                    Clients
                </button>
                <button
                    onClick={() => { setActiveTab('parcels'); setPage(0); }}
                    className={clsx(
                        'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200',
                        activeTab === 'parcels'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                    )}
                >
                    <Package className="h-4 w-4" />
                    Colis Récents
                </button>
            </div>


            <Card className="overflow-hidden">

                <div className="flex items-center gap-4 p-5 border-b border-slate-100">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder={activeTab === 'clients' ? 'Rechercher un client...' : 'Rechercher un colis...'}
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
                ) : activeTab === 'clients' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Client</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Email</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Téléphone</th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {clients.map((client) => (
                                    <tr key={client.id} className="hover:bg-blue-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                                    {client.nom?.[0]?.toUpperCase() || 'C'}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-slate-900">{client.nom} {client.prenom}</p>
                                                    <p className="text-sm text-slate-500">{client.adresse}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{client.email}</td>
                                        <td className="px-6 py-4 text-slate-600">{client.telephone || '-'}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-1">
                                                <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="sm" className="text-amber-600 hover:bg-amber-50">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-600 hover:bg-red-50"
                                                    onClick={() => setClientToDelete(client)}
                                                >
                                                    <Trash className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">N° Suivi</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Destinataire</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Statut</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Date</th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {parcels.map((parcel) => (
                                    <tr key={parcel.id} className="hover:bg-blue-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                                                {parcel.numeroSuivi || parcel.trackingNumber}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-slate-900">{parcel.destinataireNom || parcel.recipientName || '-'}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border',
                                                getStatusBadgeClass(parcel.statut || parcel.status || '')
                                            )}>
                                                <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                                {parcel.statut || parcel.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="h-3.5 w-3.5" />
                                                {(parcel.dateCreation || parcel.createdAt)
                                                    ? new Date(parcel.dateCreation || parcel.createdAt).toLocaleDateString()
                                                    : '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-1">
                                                <Link to={`/parcels/${parcel.id}`}>
                                                    <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Link to={`/parcels/${parcel.id}/edit`}>
                                                    <Button variant="ghost" size="sm" className="text-amber-600 hover:bg-amber-50">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}


                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                        <span className="text-sm text-slate-500">
                            Page <span className="font-semibold text-slate-700">{page + 1}</span> sur <span className="font-semibold text-slate-700">{totalPages}</span>
                        </span>
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={page === 0}
                                onClick={() => setPage(page - 1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={page >= totalPages - 1}
                                onClick={() => setPage(page + 1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </Card>


            {clientToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md p-8 animate-slide-up">
                        <div className="text-center">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-red-100 to-red-200">
                                <AlertTriangle className="h-8 w-8 text-red-600" />
                            </div>
                            <h3 className="mb-2 text-xl font-bold text-slate-900">Confirmer la suppression</h3>
                            <p className="mb-8 text-slate-500">
                                Êtes-vous sûr de vouloir supprimer <span className="font-semibold text-slate-700">{clientToDelete.nom} {clientToDelete.prenom}</span> ?
                                Cette action est irréversible.
                            </p>
                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    className="flex-1"
                                    onClick={() => setClientToDelete(null)}
                                >
                                    Annuler
                                </Button>
                                <Button
                                    variant="danger"
                                    size="lg"
                                    className="flex-1"
                                    onClick={handleDeleteClient}
                                >
                                    Supprimer
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    )
}
