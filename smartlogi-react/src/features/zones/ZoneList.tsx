import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { zoneService, type Zone } from '../../services/zoneService'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { MapPin, Plus, Search, Edit2, Trash2, Eye, Map } from 'lucide-react'


export default function ZoneList() {
    const navigate = useNavigate()
    const { showNotification } = useNotification()
    const { role } = useAppSelector((state) => state.auth)

    const [zones, setZones] = useState<Zone[]>([])
    const [filteredZones, setFilteredZones] = useState<Zone[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(true)

    // Role check
    const isManager = useCallback(() => {
        if (!role) return false
        if (Array.isArray(role)) {
            return role.some(r => r === 'MANAGER' || r === 'ROLE_MANAGER')
        }
        return role === 'MANAGER' || role === 'ROLE_MANAGER'
    }, [role])

    // Load zones
    const loadZones = useCallback(async () => {
        setLoading(true)
        try {
            const data = await zoneService.getAll()
            setZones(data)
            setFilteredZones(data)
        } catch (error) {
            console.error('Error loading zones:', error)
            showNotification('error', 'Erreur lors du chargement des zones')
        } finally {
            setLoading(false)
        }
    }, [showNotification])

    useEffect(() => {
        loadZones()
    }, [loadZones])

    // Filter zones
    useEffect(() => {
        if (!searchTerm) {
            setFilteredZones(zones)
        } else {
            const filtered = zones.filter(zone =>
                zone.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                zone.codePostal.toLowerCase().includes(searchTerm.toLowerCase())
            )
            setFilteredZones(filtered)
        }
    }, [searchTerm, zones])

    // Delete zone
    const deleteZone = async (zone: Zone) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer la zone "${zone.nom}" ?`)) {
            return
        }

        try {
            await zoneService.delete(zone.id)
            setZones(prev => prev.filter(z => z.id !== zone.id))
            showNotification('success', `Zone "${zone.nom}" supprimée avec succès`)
        } catch (error: any) {
            console.error('Error deleting zone:', error)
            showNotification('error', error.response?.data?.message || 'Erreur lors de la suppression de la zone')
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                            <Map className="h-7 w-7 mr-3 text-indigo-600" />
                            Gestion des Zones
                        </h1>
                        <p className="text-gray-500 mt-1">Gérez les zones de livraison</p>
                    </div>

                    {isManager() && (
                        <Button
                            onClick={() => navigate('/zones/new')}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center"
                        >
                            <Plus className="h-5 w-5 mr-2" />Nouvelle Zone
                        </Button>
                    )}
                </div>

                {/* Search */}
                <Card className="mb-6">
                    <div className="p-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher par nom ou code postal..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>
                    </div>
                </Card>

                {/* Zones Grid */}
                {filteredZones.length === 0 ? (
                    <Card className="p-12 text-center">
                        <MapPin className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">Aucune zone trouvée</h3>
                        <p className="text-gray-500">
                            {searchTerm ? 'Aucune zone ne correspond à votre recherche' : 'Commencez par créer une nouvelle zone'}
                        </p>
                        {isManager() && !searchTerm && (
                            <Button
                                onClick={() => navigate('/zones/new')}
                                className="mt-4 bg-indigo-500 text-white"
                            >
                                <Plus className="h-4 w-4 mr-2" />Créer une zone
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredZones.map((zone) => (
                            <Card key={zone.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                                                <MapPin className="h-6 w-6 text-indigo-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-800 text-lg">{zone.nom}</h3>
                                                <span className="text-sm text-gray-500 flex items-center">
                                                    <MapPin className="h-3 w-3 mr-1" />{zone.codePostal}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {zone.description && (
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{zone.description}</p>
                                    )}

                                    <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                                        <Button
                                            onClick={() => navigate(`/zones/${zone.id}`)}
                                            variant="secondary"
                                            className="flex-1 text-sm"
                                        >
                                            <Eye className="h-4 w-4 mr-1" />Voir
                                        </Button>
                                        {isManager() && (
                                            <>
                                                <Button
                                                    onClick={() => navigate(`/zones/edit/${zone.id}`)}
                                                    variant="secondary"
                                                    className="flex-1 text-sm"
                                                >
                                                    <Edit2 className="h-4 w-4 mr-1" />Modifier
                                                </Button>
                                                <button
                                                    onClick={() => deleteZone(zone)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Stats */}
                <div className="mt-6 text-center text-sm text-gray-500">
                    {filteredZones.length} zone(s) sur {zones.length} au total
                </div>
            </div>
        </div>
    )
}
