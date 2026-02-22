import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { zoneService, type ZoneCreate, type ZoneUpdate } from '../../services/zoneService'
import { useNotification } from '../../context/NotificationContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ArrowLeft, MapPin, Save, Loader2 } from 'lucide-react'

export default function ZoneForm() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { showNotification } = useNotification()

    const isEditMode = !!id
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        nom: '',
        codePostal: ''
    })
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Load zone for edit mode
    useEffect(() => {
        if (id) {
            loadZone(id)
        }
    }, [id])

    const loadZone = async (zoneId: string) => {
        setLoading(true)
        try {
            const zone = await zoneService.getById(zoneId)
            setFormData({
                nom: zone.nom,
                codePostal: zone.codePostal
            })
        } catch (error) {
            console.error('Error loading zone:', error)
            showNotification('error', 'Zone non trouvée')
            navigate('/zones')
        } finally {
            setLoading(false)
        }
    }

    // Validation
    const validate = (): boolean => {
        const newErrors: Record<string, string> = {}

        if (!formData.nom.trim()) {
            newErrors.nom = 'Le nom est requis'
        } else if (formData.nom.length > 100) {
            newErrors.nom = 'Le nom ne peut pas dépasser 100 caractères'
        }

        if (!formData.codePostal.trim()) {
            newErrors.codePostal = 'Le code postal est requis'
        } else if (formData.codePostal.length > 5) {
            newErrors.codePostal = 'Le code postal ne peut pas dépasser 5 caractères'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // Handle input change
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        // Clear error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    // Submit form
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validate()) return

        setSaving(true)
        try {
            if (isEditMode && id) {
                const updateData: ZoneUpdate = { id, ...formData }
                await zoneService.update(id, updateData)
                showNotification('success', 'Zone mise à jour avec succès')
            } else {
                const createData: ZoneCreate = formData
                await zoneService.create(createData)
                showNotification('success', 'Zone créée avec succès')
            }
            navigate('/zones')
        } catch (error: any) {
            console.error('Error saving zone:', error)
            showNotification('error', error.response?.data?.message || 'Erreur lors de l\'enregistrement')
        } finally {
            setSaving(false)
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
            <div className="max-w-2xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link to="/zones" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-flex items-center">
                        <ArrowLeft className="h-4 w-4 mr-2" />Retour aux zones
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                        <MapPin className="h-7 w-7 mr-3 text-indigo-600" />
                        {isEditMode ? 'Modifier la Zone' : 'Nouvelle Zone'}
                    </h1>
                </div>

                {/* Form */}
                <Card>
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-6">
                            {/* Nom */}
                            <div>
                                <label htmlFor="nom" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nom de la zone <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="nom"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    placeholder="Ex: Zone Nord, Casablanca Centre..."
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.nom ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.nom && (
                                    <p className="mt-1 text-sm text-red-500">{errors.nom}</p>
                                )}
                            </div>

                            {/* Code Postal */}
                            <div>
                                <label htmlFor="codePostal" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Code Postal <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="codePostal"
                                    name="codePostal"
                                    value={formData.codePostal}
                                    onChange={handleChange}
                                    placeholder="Ex: 20000, 10000..."
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.codePostal ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.codePostal && (
                                    <p className="mt-1 text-sm text-red-500">{errors.codePostal}</p>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                            <Button
                                type="submit"
                                disabled={saving}
                                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white disabled:opacity-50"
                            >
                                {saving ? (
                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Enregistrement...</>
                                ) : (
                                    <><Save className="h-4 w-4 mr-2" />{isEditMode ? 'Mettre à jour' : 'Créer la zone'}</>
                                )}
                            </Button>
                            <Button
                                type="button"
                                onClick={() => navigate('/zones')}
                                variant="secondary"
                            >
                                Annuler
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    )
}
