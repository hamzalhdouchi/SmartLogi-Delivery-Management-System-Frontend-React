import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { zoneService, type ZoneDetailed } from '../../services/zoneService'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ArrowLeft, MapPin, Edit2, User, Package } from 'lucide-react'

export default function ZoneDetail() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { showNotification } = useNotification()
    const { role } = useAppSelector((state) => state.auth)

    const [zone, setZone] = useState<ZoneDetailed | null>(null)
    const [loading, setLoading] = useState(true)

    // Role check
    const isManager = useCallback(() => {
        if (!role) return false
        if (Array.isArray(role)) {
            return role.some(r => r === 'MANAGER' || r === 'ROLE_MANAGER')
        }
        return role === 'MANAGER' || role === 'ROLE_MANAGER'
    }, [role])

    // Load zone
    useEffect(() => {
        if (id) {
            loadZone(id)
        } else {
            navigate('/zones')
        }
    }, [id, navigate])

    const loadZone = async (zoneId: string) => {
        setLoading(true)
        try {
            const data = await zoneService.getByIdWithDetails(zoneId)
            setZone(data)
        } catch (error) {
            console.error('Error loading zone:', error)
            showNotification('error', 'Zone non trouvée')
            navigate('/zones')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    if (!zone) {
        return <div className="p-12 text-center text-gray-500">Zone non trouvée</div>
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <Link to="/zones" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-flex items-center">
                            <ArrowLeft className="h-4 w-4 mr-2" />Retour aux zones
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                            <MapPin className="h-7 w-7 mr-3 text-indigo-600" />
                            {zone.nom}
                        </h1>
                        <p className="text-gray-500 mt-1">Code postal: {zone.codePostal}</p>
                    </div>

                    {isManager() && (
                        <Button
                            onClick={() => navigate(`/zones/edit/${zone.id}`)}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center"
                        >
                            <Edit2 className="h-4 w-4 mr-2" />Modifier
                        </Button>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Zone Info */}
                    <Card className="overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-500 to-purple-600">
                            <h5 className="font-semibold text-white flex items-center">
                                <MapPin className="h-5 w-5 mr-2" />Informations
                            </h5>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Nom</p>
                                <p className="font-semibold text-gray-800">{zone.nom}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Code Postal</p>
                                <p className="font-semibold text-gray-800">{zone.codePostal}</p>
                            </div>
                            {zone.description && (
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Description</p>
                                    <p className="text-gray-800">{zone.description}</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Livreurs */}
                    <Card className="overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h5 className="font-semibold text-gray-800 flex items-center">
                                <User className="h-5 w-5 mr-2 text-indigo-500" />Livreurs
                            </h5>
                            {zone.livreurs && (
                                <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                                    {zone.livreurs.length}
                                </span>
                            )}
                        </div>
                        <div className="p-6">
                            {!zone.livreurs || zone.livreurs.length === 0 ? (
                                <div className="text-center py-6 text-gray-400">
                                    <User className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                    <p>Aucun livreur dans cette zone</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {zone.livreurs.map((livreur: any) => (
                                        <div key={livreur.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                                <User className="h-5 w-5 text-indigo-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{livreur.nom} {livreur.prenom}</p>
                                                <p className="text-xs text-gray-500">{livreur.telephone || livreur.email || 'N/A'}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Colis */}
                    <Card className="overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h5 className="font-semibold text-gray-800 flex items-center">
                                <Package className="h-5 w-5 mr-2 text-indigo-500" />Colis
                            </h5>
                            {zone.colis && (
                                <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                                    {zone.colis.length}
                                </span>
                            )}
                        </div>
                        <div className="p-6">
                            {!zone.colis || zone.colis.length === 0 ? (
                                <div className="text-center py-6 text-gray-400">
                                    <Package className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                    <p>Aucun colis dans cette zone</p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-64 overflow-y-auto">
                                    {zone.colis.slice(0, 10).map((colis: any) => (
                                        <Link
                                            key={colis.id}
                                            to={`/parcels/${colis.id}`}
                                            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-indigo-50 transition-colors"
                                        >
                                            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                <Package className="h-5 w-5 text-indigo-600" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-800 text-sm">{colis.numeroSuivi || `#${colis.id}`}</p>
                                                <p className="text-xs text-gray-500">{colis.destinataireNom || 'Destinataire'}</p>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full ${colis.statut === 'LIVRE' ? 'bg-green-100 text-green-700' :
                                                colis.statut === 'EN_TRANSIT' ? 'bg-purple-100 text-purple-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                {colis.statut}
                                            </span>
                                        </Link>
                                    ))}
                                    {zone.colis.length > 10 && (
                                        <p className="text-center text-sm text-gray-500 pt-2">
                                            +{zone.colis.length - 10} autres colis
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
