import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { parcelService, type Parcel, type HistoriqueItem } from '../../services/parcelService'
import { zoneService, type Zone } from '../../services/zoneService'
import { livreurService, type Livreur } from '../../services/livreurService'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import {
    ArrowLeft, Package, MapPin, Calendar, Truck, User, Edit2, X,
    CheckCircle, Box, Warehouse, Clock, ChevronDown, Plus, History, AlertTriangle
} from 'lucide-react'
import clsx from 'clsx'

// Status configuration
const STATUS_CONFIG: Record<string, { label: string; icon: any; bgClass: string; textClass: string; dotClass: string }> = {
    'CREE': { label: 'Créé', icon: Plus, bgClass: 'bg-blue-100', textClass: 'text-blue-700', dotClass: 'bg-blue-500' },
    'EN_STOCK': { label: 'En stock', icon: Warehouse, bgClass: 'bg-yellow-100', textClass: 'text-yellow-700', dotClass: 'bg-yellow-500' },
    'COLLECTE': { label: 'Collecté', icon: Box, bgClass: 'bg-indigo-100', textClass: 'text-indigo-700', dotClass: 'bg-indigo-500' },
    'EN_TRANSIT': { label: 'En transit', icon: Truck, bgClass: 'bg-purple-100', textClass: 'text-purple-700', dotClass: 'bg-purple-500' },
    'LIVRE': { label: 'Livré', icon: CheckCircle, bgClass: 'bg-green-100', textClass: 'text-green-700', dotClass: 'bg-green-500' },
}

export default function ParcelDetail() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { showNotification } = useNotification()
    const { role } = useAppSelector((state) => state.auth)

    // Parcel state
    const [parcel, setParcel] = useState<Parcel | null>(null)
    const [loading, setLoading] = useState(true)

    // Zone modal state
    const [showZoneModal, setShowZoneModal] = useState(false)
    const [zones, setZones] = useState<Zone[]>([])
    const [selectedZoneId, setSelectedZoneId] = useState('')
    const [loadingZones, setLoadingZones] = useState(false)
    const [assigningZone, setAssigningZone] = useState(false)

    // Livreur modal state
    const [showLivreurModal, setShowLivreurModal] = useState(false)
    const [livreurs, setLivreurs] = useState<Livreur[]>([])
    const [selectedLivreurId, setSelectedLivreurId] = useState('')
    const [loadingLivreurs, setLoadingLivreurs] = useState(false)
    const [assigningLivreur, setAssigningLivreur] = useState(false)
    const [selectedLivreur, setSelectedLivreur] = useState<Livreur | null>(null)

    // Historique state
    const [historique, setHistorique] = useState<HistoriqueItem[]>([])
    const [loadingHistorique, setLoadingHistorique] = useState(false)

    // Status dropdown state
    const [showStatusDropdown, setShowStatusDropdown] = useState(false)

    // Role checks
    const isManager = useCallback(() => {
        if (!role) return false
        if (Array.isArray(role)) {
            return role.some(r => r === 'MANAGER' || r === 'ROLE_MANAGER')
        }
        return role === 'MANAGER' || role === 'ROLE_MANAGER'
    }, [role])

    const canUpdateStatus = useCallback(() => {
        if (!role) return false
        const roles = Array.isArray(role) ? role : [role]
        return roles.some(r => ['MANAGER', 'ROLE_MANAGER', 'DRIVER', 'ROLE_DRIVER', 'LIVREUR', 'ROLE_LIVREUR'].includes(r))
    }, [role])

    // Load parcel
    const loadParcel = useCallback(async () => {
        if (!id) return
        setLoading(true)
        try {
            const data = await parcelService.getById(id)
            setParcel(data)
            loadHistorique(id)
        } catch (error) {
            console.error('Error loading parcel:', error)
            showNotification('error', 'Colis non trouvé')
            navigate('/parcels')
        } finally {
            setLoading(false)
        }
    }, [id, navigate, showNotification])

    // Load historique
    const loadHistorique = async (colisId: string) => {
        setLoadingHistorique(true)
        try {
            const data = await parcelService.getHistorique(colisId)
            setHistorique(data || [])
        } catch (error) {
            console.error('Error loading historique:', error)
            setHistorique([])
        } finally {
            setLoadingHistorique(false)
        }
    }

    useEffect(() => {
        loadParcel()
    }, [loadParcel])

    // ==================== ZONE ASSIGNMENT ====================
    const openZoneModal = async () => {
        setShowZoneModal(true)
        setSelectedZoneId(parcel?.zoneId || '')
        setLoadingZones(true)
        try {
            const data = await zoneService.getAll()
            setZones(data)
        } catch (error) {
            console.error('Error loading zones:', error)
            showNotification('error', 'Erreur lors du chargement des zones')
        } finally {
            setLoadingZones(false)
        }
    }

    const assignZone = async () => {
        if (!parcel?.id || !selectedZoneId) return

        // Check if current livreur belongs to the new zone
        if (parcel.livreurId && parcel.livreurZoneId && parcel.livreurZoneId !== selectedZoneId) {
            const selectedZone = zones.find(z => z.id === selectedZoneId)
            const confirm = window.confirm(
                `⚠️ Attention: Le livreur actuel (${parcel.livreurNom || 'assigné'}) appartient à une autre zone.\n\n` +
                `Voulez-vous quand même changer la zone vers "${selectedZone?.nom || 'nouvelle zone'}"?\n\n` +
                `Le livreur sera désassigné de ce colis.`
            )
            if (!confirm) return

            await assignZoneWithData({ zoneId: selectedZoneId, livreurId: null })
            return
        }

        await assignZoneWithData({ zoneId: selectedZoneId })
    }

    const assignZoneWithData = async (data: any) => {
        setAssigningZone(true)
        try {
            await parcelService.update(parcel!.id, { id: parcel!.id, ...data })
            const zoneName = zones.find(z => z.id === selectedZoneId)?.nom
            showNotification('success', `Zone "${zoneName}" assignée avec succès`)
            setShowZoneModal(false)
            loadParcel()
        } catch (error) {
            console.error('Error assigning zone:', error)
            showNotification('error', "Erreur lors de l'assignation de la zone")
        } finally {
            setAssigningZone(false)
        }
    }

    // ==================== LIVREUR ASSIGNMENT ====================
    const openLivreurModal = async () => {
        setShowLivreurModal(true)
        setSelectedLivreurId(parcel?.livreurId || '')
        setSelectedLivreur(null)

        if (!parcel?.zoneId) {
            setLivreurs([])
            return
        }

        setLoadingLivreurs(true)
        try {
            const data = await livreurService.getByZone(parcel.zoneId)
            setLivreurs(data)
        } catch (error) {
            console.error('Error loading livreurs:', error)
            showNotification('error', 'Erreur lors du chargement des livreurs')
        } finally {
            setLoadingLivreurs(false)
        }
    }

    const onLivreurChange = (livreurId: string) => {
        setSelectedLivreurId(livreurId)
        setSelectedLivreur(livreurs.find(l => l.id === livreurId) || null)
    }

    const assignLivreur = async () => {
        if (!parcel?.id || !selectedLivreurId) return

        const livreur = livreurs.find(l => l.id === selectedLivreurId)

        // Check if livreur's zone matches parcel's zone
        if (livreur?.zoneId && parcel.zoneId && livreur.zoneId !== parcel.zoneId) {
            const confirm = window.confirm(
                `⚠️ Attention: Le livreur "${livreur.nom} ${livreur.prenom}" appartient à une zone différente.\n\n` +
                `Zone du livreur: ${livreur.zoneNom || 'Non définie'}\n` +
                `Zone du colis: ${parcel.zoneNom || 'Non définie'}\n\n` +
                `Voulez-vous mettre à jour la zone du colis pour correspondre à celle du livreur?`
            )
            if (confirm) {
                await assignLivreurWithData({
                    livreurId: selectedLivreurId,
                    zoneId: livreur.zoneId,
                    statut: 'EN_COURS'
                })
            }
            return
        }

        await assignLivreurWithData({ livreurId: selectedLivreurId, statut: 'EN_COURS' })
    }

    const assignLivreurWithData = async (data: any) => {
        setAssigningLivreur(true)
        try {
            await parcelService.update(parcel!.id, { id: parcel!.id, ...data })
            const livreur = livreurs.find(l => l.id === selectedLivreurId)
            const livreurName = livreur ? `${livreur.nom} ${livreur.prenom}` : 'Livreur'
            showNotification('success', `${livreurName} assigné avec succès`)
            setShowLivreurModal(false)
            loadParcel()
        } catch (error) {
            console.error('Error assigning livreur:', error)
            showNotification('error', "Erreur lors de l'assignation du livreur")
        } finally {
            setAssigningLivreur(false)
        }
    }

    // ==================== STATUS UPDATE ====================
    const updateStatus = async (status: string) => {
        if (!parcel?.id) return

        // Validation
        if (!parcel.zoneId && !parcel.livreurId) {
            showNotification('error', "Veuillez d'abord assigner une zone et un livreur avant de changer le statut.")
            return
        }
        if (!parcel.zoneId) {
            showNotification('error', "Veuillez d'abord assigner une zone avant de changer le statut.")
            return
        }
        if (!parcel.livreurId) {
            showNotification('error', "Veuillez d'abord assigner un livreur avant de changer le statut.")
            return
        }

        try {
            await parcelService.update(parcel.id, { id: parcel.id, statut: status })
            showNotification('success', 'Statut mis à jour')
            loadParcel()
        } catch (error) {
            console.error('Error updating status:', error)
            showNotification('error', 'Erreur lors de la mise à jour')
        }
        setShowStatusDropdown(false)
    }

    // Helpers
    const getStatusConfig = (status: string) => STATUS_CONFIG[status] || STATUS_CONFIG['CREE']

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    if (!parcel) {
        return <div className="p-12 text-center text-gray-500">Colis non trouvé</div>
    }

    const statusConfig = getStatusConfig(parcel.statut)

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <Link to="/parcels" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-flex items-center">
                            <ArrowLeft className="h-4 w-4 mr-2" />Retour à la liste
                        </Link>
                        <h2 className="text-2xl font-bold text-gray-800">Détails du Colis</h2>
                    </div>

                    {isManager() && (
                        <div className="flex items-center gap-3">
                            {/* Bouton Modifier le colis - visible seulement si statut CREE */}
                            {parcel.statut === 'CREE' && (
                                <Button
                                    onClick={() => navigate(`/parcels/edit/${parcel.id}`)}
                                    className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center"
                                >
                                    <Edit2 className="h-4 w-4 mr-2" />Modifier le colis
                                </Button>
                            )}

                            {/* Bouton Modifier Statut */}
                            <div className="relative">
                                <Button
                                    onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                                    className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center"
                                >
                                    <Edit2 className="h-4 w-4 mr-2" />Modifier Statut
                                    <ChevronDown className="h-4 w-4 ml-2" />
                                </Button>

                                {showStatusDropdown && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                                        <div className="py-2">
                                            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => updateStatus(key)}
                                                    className={clsx(
                                                        'w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors',
                                                        parcel.statut === key && config.bgClass
                                                    )}
                                                >
                                                    <span className={clsx('w-3 h-3 rounded-full', config.dotClass)}></span>
                                                    <span>{config.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info Card */}
                    <Card className="lg:col-span-2 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h5 className="font-semibold text-gray-800">Informations du colis</h5>
                            <span className={clsx('inline-flex items-center px-4 py-2 rounded-full text-sm font-medium', statusConfig.bgClass, statusConfig.textClass)}>
                                {statusConfig.label}
                            </span>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Expéditeur</p>
                                    <p className="font-semibold text-gray-800">{parcel.clientExpediteurNom || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Destinataire</p>
                                    <p className="font-semibold text-gray-800">{parcel.destinataireNom || '-'}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <p className="text-sm text-gray-500 mb-1">Description</p>
                                    <p className="text-gray-800 flex items-start">
                                        <Package className="h-4 w-4 text-indigo-500 mr-2 mt-1" />
                                        {parcel.description || 'Aucune description'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Ville de destination</p>
                                    <p className="text-gray-800 flex items-start">
                                        <MapPin className="h-4 w-4 text-red-500 mr-2 mt-1" />
                                        {parcel.villeDestination || '-'}
                                    </p>
                                </div>

                                {/* Zone */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Zone</p>
                                    <div className="flex items-center gap-2">
                                        {parcel.zoneNom ? (
                                            <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm">
                                                <MapPin className="h-3 w-3 mr-1" />{parcel.zoneNom}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">Non assignée</span>
                                        )}
                                        {isManager() && (parcel.statut === 'CREE' || parcel.statut === 'EN_ATTENTE') && (
                                            <button onClick={openZoneModal} className="text-purple-600 hover:text-purple-800">
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Livreur */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Livreur</p>
                                    <div className="flex items-center gap-2">
                                        {parcel.livreurNom ? (
                                            <span className="inline-flex items-center px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm">
                                                <User className="h-3 w-3 mr-1" />{parcel.livreurNom}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">Non assigné</span>
                                        )}
                                        {isManager() && ['CREE', 'EN_ATTENTE', 'EN_COURS'].includes(parcel.statut) && (
                                            <button onClick={openLivreurModal} className="text-indigo-600 hover:text-indigo-800">
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Poids</p>
                                    <p className="text-gray-800">{parcel.poids || '-'} kg</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Priorité</p>
                                    <span className={clsx('inline-flex items-center px-3 py-1 rounded-full text-sm', {
                                        'bg-red-100 text-red-700': parcel.priorite === 'HAUTE',
                                        'bg-blue-100 text-blue-700': parcel.priorite === 'NORMALE',
                                        'bg-gray-100 text-gray-600': parcel.priorite === 'BASSE'
                                    })}>
                                        {parcel.priorite || '-'}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Date de création</p>
                                    <p className="text-gray-800 flex items-center">
                                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                        {new Date(parcel.dateCreation).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Actions */}
                        {canUpdateStatus() && (
                            <Card>
                                <div className="px-6 py-4 border-b border-gray-100">
                                    <h5 className="font-semibold text-gray-800">Actions rapides</h5>
                                </div>
                                <div className="p-6 space-y-3">
                                    {/* Warning if zone/livreur not assigned */}
                                    {(!parcel.zoneId || !parcel.livreurId) && (
                                        <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg mb-3">
                                            <p className="text-orange-700 text-sm flex items-center">
                                                <AlertTriangle className="h-4 w-4 mr-2" />
                                                {!parcel.zoneId && !parcel.livreurId
                                                    ? 'Assignez une zone et un livreur pour changer le statut'
                                                    : !parcel.zoneId
                                                        ? 'Assignez une zone pour changer le statut'
                                                        : 'Assignez un livreur pour changer le statut'}
                                            </p>
                                        </div>
                                    )}

                                    {/* Status-specific actions */}
                                    {parcel.statut === 'CREE' && (
                                        <>
                                            {!parcel.zoneId && (
                                                <Button onClick={openZoneModal} className="w-full bg-purple-500 hover:bg-purple-600 text-white">
                                                    <MapPin className="h-4 w-4 mr-2" />Assigner une zone
                                                </Button>
                                            )}
                                            {parcel.zoneId && !parcel.livreurId && (
                                                <Button onClick={openLivreurModal} className="w-full bg-indigo-500 hover:bg-indigo-600 text-white">
                                                    <User className="h-4 w-4 mr-2" />Assigner un livreur
                                                </Button>
                                            )}
                                            <Button
                                                onClick={() => updateStatus('EN_STOCK')}
                                                disabled={!parcel.zoneId || !parcel.livreurId}
                                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white disabled:opacity-50"
                                            >
                                                <Warehouse className="h-4 w-4 mr-2" />Mettre en stock
                                            </Button>
                                        </>
                                    )}

                                    {parcel.statut === 'EN_STOCK' && (
                                        <Button onClick={() => updateStatus('COLLECTE')} className="w-full bg-indigo-500 hover:bg-indigo-600 text-white">
                                            <Box className="h-4 w-4 mr-2" />Marquer comme collecté
                                        </Button>
                                    )}

                                    {parcel.statut === 'COLLECTE' && (
                                        <Button onClick={() => updateStatus('EN_TRANSIT')} className="w-full bg-purple-500 hover:bg-purple-600 text-white">
                                            <Truck className="h-4 w-4 mr-2" />Mettre en transit
                                        </Button>
                                    )}

                                    {parcel.statut === 'EN_TRANSIT' && (
                                        <Button onClick={() => updateStatus('LIVRE')} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white">
                                            <CheckCircle className="h-4 w-4 mr-2" />Marquer comme livré
                                        </Button>
                                    )}

                                    {parcel.statut === 'LIVRE' && (
                                        <div className="text-center py-4 text-green-600">
                                            <CheckCircle className="h-8 w-8 mx-auto mb-2" />
                                            <p className="font-semibold">Livraison terminée!</p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        )}

                        {/* Assignment Status */}
                        <Card>
                            <div className="px-6 py-4 border-b border-gray-100">
                                <h5 className="font-semibold text-gray-800">État des assignations</h5>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center', parcel.zoneId ? 'bg-green-100' : 'bg-gray-100')}>
                                            <MapPin className={clsx('h-4 w-4', parcel.zoneId ? 'text-green-600' : 'text-gray-400')} />
                                        </div>
                                        <span className="text-gray-700">Zone</span>
                                    </div>
                                    {parcel.zoneId ? (
                                        <span className="text-green-600 text-sm font-medium">✓ Assignée</span>
                                    ) : (
                                        <span className="text-gray-400 text-sm">En attente</span>
                                    )}
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center', parcel.livreurId ? 'bg-green-100' : 'bg-gray-100')}>
                                            <User className={clsx('h-4 w-4', parcel.livreurId ? 'text-green-600' : 'text-gray-400')} />
                                        </div>
                                        <span className="text-gray-700">Livreur</span>
                                    </div>
                                    {parcel.livreurId ? (
                                        <span className="text-green-600 text-sm font-medium">✓ Assigné</span>
                                    ) : (
                                        <span className="text-gray-400 text-sm">En attente</span>
                                    )}
                                </div>
                            </div>
                        </Card>

                        {/* Historique */}
                        <Card>
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                                <h5 className="font-semibold text-gray-800 flex items-center">
                                    <History className="h-4 w-4 mr-2 text-indigo-500" />Historique de livraison
                                </h5>
                                {historique.length > 0 && (
                                    <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                                        {historique.length} événement(s)
                                    </span>
                                )}
                            </div>
                            <div className="p-6">
                                {loadingHistorique ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin h-8 w-8 border-3 border-indigo-500 border-t-transparent rounded-full"></div>
                                    </div>
                                ) : historique.length === 0 ? (
                                    <div className="text-center py-8 text-gray-400">
                                        <Clock className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                        <p>Aucun historique disponible</p>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-gray-200"></div>
                                        <div className="space-y-6">
                                            {historique.map((item) => {
                                                const itemConfig = getStatusConfig(item.statut)
                                                const StatusIcon = itemConfig.icon
                                                return (
                                                    <div key={item.id} className="relative flex items-start gap-4 pl-10">
                                                        <div className={clsx('absolute left-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white', itemConfig.dotClass)}>
                                                            <StatusIcon className="h-3 w-3 text-white" />
                                                        </div>
                                                        <div className="flex-1 bg-gradient-to-r from-gray-50 to-white p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all">
                                                            <div className="flex items-start justify-between mb-2">
                                                                <span className={clsx('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold', itemConfig.bgClass, itemConfig.textClass)}>
                                                                    {itemConfig.label}
                                                                </span>
                                                                <span className="text-xs text-gray-400">
                                                                    {new Date(item.dateChangement).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            </div>
                                                            {item.commentaire && (
                                                                <p className="text-sm text-gray-600 mt-2">{item.commentaire}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Products */}
                        {parcel.produits && parcel.produits.length > 0 && (
                            <Card>
                                <div className="px-6 py-4 border-b border-gray-100">
                                    <h5 className="font-semibold text-gray-800 flex items-center">
                                        <Box className="h-4 w-4 mr-2 text-indigo-500" />Produits ({parcel.produits.length})
                                    </h5>
                                </div>
                                <div className="p-4 space-y-2">
                                    {parcel.produits.map((produit: any, index: number) => (
                                        <div key={produit.id || index} className="p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100 flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                    <Box className="h-5 w-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-800 block">
                                                        {produit.nom || produit.libelle || produit.produitNom || produit.description || `Produit #${index + 1}`}
                                                    </span>
                                                    {produit.categorie && <span className="text-xs text-gray-500">{produit.categorie}</span>}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-semibold text-indigo-600">{produit.quantite || 0} Quantité</span>
                                                {(produit.prix || produit.prixUnitaire) && (
                                                    <span className="block text-sm text-gray-500">{produit.prix || produit.prixUnitaire} MAD</span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>

            {/* Zone Assignment Modal */}
            {showZoneModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-purple-500 to-purple-600">
                            <h3 className="text-lg font-semibold text-white flex items-center">
                                <MapPin className="h-5 w-5 mr-2" />Assigner une zone
                            </h3>
                            <button onClick={() => setShowZoneModal(false)} className="text-white/80 hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {loadingZones ? (
                                <div className="flex items-center justify-center py-8">
                                    <div className="animate-spin h-8 w-8 border-3 border-purple-500 border-t-transparent rounded-full"></div>
                                </div>
                            ) : (
                                <>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">Sélectionner une zone</label>
                                    <select
                                        value={selectedZoneId}
                                        onChange={(e) => setSelectedZoneId(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                    >
                                        <option value="">-- Choisir une zone --</option>
                                        {zones.map((zone) => (
                                            <option key={zone.id} value={zone.id}>{zone.nom} ({zone.codePostal})</option>
                                        ))}
                                    </select>

                                    {parcel?.livreurId && selectedZoneId && parcel.livreurZoneId !== selectedZoneId && (
                                        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                                            <p className="text-orange-700 text-sm flex items-center">
                                                <AlertTriangle className="h-4 w-4 mr-2" />
                                                Le livreur actuel sera désassigné car il n'appartient pas à cette zone.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
                            <Button
                                onClick={assignZone}
                                disabled={!selectedZoneId || assigningZone}
                                className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white disabled:opacity-50"
                            >
                                {assigningZone ? (
                                    <><div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>Assignation...</>
                                ) : (
                                    <><CheckCircle className="h-4 w-4 mr-2" />Assigner</>
                                )}
                            </Button>
                            <Button onClick={() => setShowZoneModal(false)} variant="secondary">
                                Annuler
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Livreur Assignment Modal */}
            {showLivreurModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-indigo-500 to-indigo-600">
                            <h3 className="text-lg font-semibold text-white flex items-center">
                                <User className="h-5 w-5 mr-2" />Assigner un livreur
                            </h3>
                            <button onClick={() => setShowLivreurModal(false)} className="text-white/80 hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {loadingLivreurs ? (
                                <div className="flex items-center justify-center py-8">
                                    <div className="animate-spin h-8 w-8 border-3 border-indigo-500 border-t-transparent rounded-full"></div>
                                </div>
                            ) : livreurs.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <User className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-700 font-medium mb-2">Aucun livreur disponible</p>
                                    <p className="text-gray-500 text-sm">
                                        {parcel?.zoneId ? 'Aucun livreur trouvé dans cette zone.' : 'Veuillez d\'abord assigner une zone.'}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        {parcel?.zoneId ? `Livreurs disponibles dans "${parcel.zoneNom}"` : 'Tous les livreurs disponibles'}
                                    </label>
                                    <select
                                        value={selectedLivreurId}
                                        onChange={(e) => onLivreurChange(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    >
                                        <option value="">-- Choisir un livreur --</option>
                                        {livreurs.map((livreur) => (
                                            <option key={livreur.id} value={livreur.id}>
                                                {livreur.nom} {livreur.prenom} {livreur.zoneNom ? `(${livreur.zoneNom})` : ''}
                                            </option>
                                        ))}
                                    </select>

                                    {selectedLivreur && (
                                        <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                                            <p className="text-indigo-700 text-sm font-medium mb-1">{selectedLivreur.nom} {selectedLivreur.prenom}</p>
                                            <p className="text-indigo-600 text-xs">{selectedLivreur.telephone || 'N/A'}</p>
                                            {selectedLivreur.zoneNom && selectedLivreur.zoneId !== parcel?.zoneId && (
                                                <p className="text-orange-600 text-xs mt-1 flex items-center">
                                                    <AlertTriangle className="h-3 w-3 mr-1" />Zone: {selectedLivreur.zoneNom}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {livreurs.length > 0 && (
                            <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
                                <Button
                                    onClick={assignLivreur}
                                    disabled={!selectedLivreurId || assigningLivreur}
                                    className="flex-1 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white disabled:opacity-50"
                                >
                                    {assigningLivreur ? (
                                        <><div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>Assignation...</>
                                    ) : (
                                        <><CheckCircle className="h-4 w-4 mr-2" />Assigner</>
                                    )}
                                </Button>
                                <Button onClick={() => setShowLivreurModal(false)} variant="secondary">
                                    Annuler
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

