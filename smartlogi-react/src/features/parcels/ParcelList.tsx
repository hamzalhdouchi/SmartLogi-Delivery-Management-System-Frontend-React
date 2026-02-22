import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { parcelService, type Parcel } from '../../services/parcelService' // Fixed import
import { useNotification } from '../../context/NotificationContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Package, Search, Eye, Edit, Trash, Plus, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'

export default function ParcelList() {
    const [parcels, setParcels] = useState<Parcel[]>([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [parcelToDelete, setParcelToDelete] = useState<Parcel | null>(null)

    const { showNotification } = useNotification()

    useEffect(() => {
        loadParcels(page)
    }, [page])

    const loadParcels = async (currentPage: number) => {
        setLoading(true)
        try {
            const response = await parcelService.getAllParcels(currentPage, 10)
            if (response.content) {
                setParcels(response.content)
                setTotalPages(response.totalPages)
            } else if (Array.isArray(response)) {
                setParcels(response)
                setTotalPages(1)
            }
        } catch (error) {
            console.error('Failed to load parcels', error)
            showNotification('error', 'Failed to load parcels')
        } finally {
            setLoading(false)
        }
    }

    // Filtered parcels logic (client side for now if API doesn't support search param)
    const filteredParcels = parcels.filter(p =>
        p.numeroSuivi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.destinataireNom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.recipientName?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleDelete = async () => {
        if (!parcelToDelete) return
        try {
            // await parcelService.delete(parcelToDelete.id) // Need to add delete to service
            // Mock delete for now as service needs update
            // showNotification('success', 'Parcel deleted successfully')
            setParcelToDelete(null)
            loadParcels(page)
        } catch (error) {
            showNotification('error', 'Failed to delete parcel')
        }
    }

    const getStatusBadgeClass = (status: string) => {
        const classes: Record<string, string> = {
            CREE: 'bg-blue-100 text-blue-700',
            EN_ATTENTE: 'bg-yellow-100 text-yellow-700',
            EN_COURS: 'bg-indigo-100 text-indigo-700',
            EN_TRANSIT: 'bg-purple-100 text-purple-700',
            LIVRE: 'bg-green-100 text-green-700',
            ANNULE: 'bg-red-100 text-red-700',
            RETOURNE: 'bg-gray-100 text-gray-700',
        }
        return classes[status] || 'bg-gray-100 text-gray-600'
    }

    return (
        <div className="p-6">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Gestion des Colis</h1>
                    <p className="mt-1 text-gray-500">Liste de tous les colis enregistrés</p>
                </div>
                <Link to="/parcels/new">
                    <Button variant="primary" className="flex items-center">
                        <Plus className="mr-2 h-4 w-4" />
                        Nouveau Colis
                    </Button>
                </Link>
            </div>

            <Card className="shadow-lg overflow-hidden border-none">
                <div className="flex border-b p-4 gap-4">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher un colis..."
                            className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                    </div>
                ) : filteredParcels.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-500">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                                    <tr>
                                        <th className="px-6 py-3">N° Suivi</th>
                                        <th className="px-6 py-3">Expéditeur</th>
                                        <th className="px-6 py-3">Destinataire</th>
                                        <th className="px-6 py-3">Statut</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredParcels.map((parcel) => (
                                        <tr key={parcel.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 font-semibold text-blue-600">
                                                {parcel.numeroSuivi || parcel.trackingNumber}
                                            </td>
                                            <td className="px-6 py-4">
                                                {/* Mocking sender for now as interface didn't have it explicitly yet */}
                                                -
                                            </td>
                                            <td className="px-6 py-4">
                                                {parcel.destinataireNom || parcel.recipientName || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={clsx('rounded-full px-2.5 py-0.5 text-xs font-medium', getStatusBadgeClass(parcel.statut || parcel.status || ''))}>
                                                    {parcel.statut || parcel.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {(parcel.dateCreation || parcel.createdAt) ? new Date(parcel.dateCreation || parcel.createdAt || '').toLocaleDateString() : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center space-x-2">
                                                    <Link to={`/parcels/${parcel.id}`}>
                                                        <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50 p-2">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link to={`/parcels/${parcel.id}/edit`}>
                                                        <Button variant="ghost" size="sm" className="text-amber-600 hover:bg-amber-50 p-2">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:bg-red-50 p-2"
                                                        onClick={() => setParcelToDelete(parcel)}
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
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-3">
                                <span className="text-sm text-gray-500">
                                    Page {page + 1} sur {totalPages}
                                </span>
                                <div className="flex space-x-2">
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
                    </>
                ) : (
                    <div className="p-12 text-center text-gray-500">
                        <Package className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                        <p>Aucun colis trouvé</p>
                        {searchTerm && <Button variant="ghost" onClick={() => setSearchTerm('')} className="mt-2 text-blue-600">Effacer la recherche</Button>}
                    </div>
                )}
            </Card>

            {/* Delete Confirmation Modal */}
            {parcelToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <Card className="w-full max-w-md p-6">
                        <div className="text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                                <AlertTriangle className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="mb-2 text-lg font-bold text-gray-900">Confirmer la suppression</h3>
                            <p className="mb-6 text-gray-500">
                                Êtes-vous sûr de vouloir supprimer le colis {parcelToDelete.numeroSuivi} ?
                            </p>
                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    className="flex-1"
                                    onClick={() => setParcelToDelete(null)}
                                >
                                    Annuler
                                </Button>
                                <Button
                                    variant="danger"
                                    className="flex-1"
                                    onClick={handleDelete}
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
