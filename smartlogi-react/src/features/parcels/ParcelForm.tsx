import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'
import { parcelService } from '../../services/parcelService'
import { productService, type Product } from '../../services/productService'
import { destinataireService, type Destinataire } from '../../services/destinataireService'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ArrowLeft, Package, Plus, Trash2, Save, Loader2, User, MapPin, ShoppingBag } from 'lucide-react'

interface ProductLine {
    produitId: string
    quantite: number
    prix: number
}

export default function ParcelForm() {
    const { id } = useParams<{ id: string }>()
    const isEditMode = !!id
    const navigate = useNavigate()
    const { showNotification } = useNotification()
    const { user } = useAppSelector((state) => state.auth)

    const [loading, setLoading] = useState(false)
    const [loadingData, setLoadingData] = useState(true)


    const [products, setProducts] = useState<Product[]>([])
    const [destinataires, setDestinataires] = useState<Destinataire[]>([])


    const [formData, setFormData] = useState({
        description: '',
        poids: 1,
        priorite: 'NORMALE',
        villeDestination: '',
        destinataireId: '',
        livreurId: '',
        zoneId: ''
    })

    const [productLines, setProductLines] = useState<ProductLine[]>([
        { produitId: '', quantite: 1, prix: 0 }
    ])

    const [errors, setErrors] = useState<Record<string, string>>({})

    const priorityOptions = ['BASSE', 'NORMALE', 'HAUTE', 'URGENTE']


    useEffect(() => {
        const loadData = async () => {
            setLoadingData(true)
            try {
                const [productsData, destinatairesData] = await Promise.all([
                    productService.getAll(),
                    destinataireService.getAll()
                ])
                setProducts(productsData)
                setDestinataires(destinatairesData.content || [])
            } catch (error) {
                console.error('Error loading data:', error)
                showNotification('error', 'Erreur lors du chargement des données')
            } finally {
                setLoadingData(false)
            }
        }
        loadData()
    }, [showNotification])


    useEffect(() => {
        if (isEditMode && id) {
            const loadParcel = async () => {
                try {
                    const parcel = await parcelService.getById(id)
                    setFormData({
                        description: parcel.description || '',
                        poids: parcel.poids || 1,
                        priorite: parcel.priorite || 'NORMALE',
                        villeDestination: parcel.villeDestination || '',
                        destinataireId: '',
                        livreurId: parcel.livreurId || '',
                        zoneId: parcel.zoneId || ''
                    })
                    if (parcel.produits && parcel.produits.length > 0) {
                        setProductLines(parcel.produits.map((p: any) => ({
                            produitId: p.produitId || p.id,
                            quantite: p.quantite || 1,
                            prix: p.prix || 0
                        })))
                    }
                } catch (error) {
                    console.error('Error loading parcel:', error)
                    showNotification('error', 'Erreur lors du chargement du colis')
                    navigate('/parcels')
                }
            }
            loadParcel()
        }
    }, [id, isEditMode, navigate, showNotification])


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }


    const addProductLine = () => {
        setProductLines(prev => [...prev, { produitId: '', quantite: 1, prix: 0 }])
    }

    const removeProductLine = (index: number) => {
        if (productLines.length > 1) {
            setProductLines(prev => prev.filter((_, i) => i !== index))
        }
    }

    const handleProductChange = (index: number, field: keyof ProductLine, value: string | number) => {
        setProductLines(prev => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }


            if (field === 'produitId') {
                const selectedProduct = products.find(p => p.id === value)
                if (selectedProduct) {
                    updated[index].prix = selectedProduct.prix
                }
            }
            return updated
        })
    }


    const validate = (): boolean => {
        const newErrors: Record<string, string> = {}

        if (!formData.description.trim()) {
            newErrors.description = 'La description est requise'
        } else if (formData.description.trim().split(/\s+/).length < 2) {
            newErrors.description = 'Au moins 2 mots sont requis'
        }

        if (!formData.poids || formData.poids < 0.1) {
            newErrors.poids = 'Le poids doit être supérieur à 0.1 kg'
        }

        if (!formData.villeDestination.trim()) {
            newErrors.villeDestination = 'La ville de destination est requise'
        }

        if (!formData.destinataireId) {
            newErrors.destinataireId = 'Le destinataire est requis'
        }


        const validProducts = productLines.filter(p => p.produitId && p.quantite > 0)
        if (validProducts.length === 0) {
            newErrors.produits = 'Au moins un produit est requis'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validate()) return

        setLoading(true)
        try {
            const parcelData = {
                description: formData.description,
                poids: Number(formData.poids),
                statut: 'CREE',
                priorite: formData.priorite,
                villeDestination: formData.villeDestination,
                clientExpediteurId: user?.id,
                destinataireId: formData.destinataireId,
                livreurId: formData.livreurId || null,
                zoneId: formData.zoneId || null,
                produits: productLines.filter(p => p.produitId && p.quantite > 0).map(p => ({
                    produitId: p.produitId,
                    quantite: p.quantite
                }))
            }

            if (isEditMode && id) {
                await parcelService.update(id, parcelData)
                showNotification('success', 'Colis mis à jour avec succès')
            } else {
                await parcelService.create(parcelData)
                showNotification('success', 'Colis créé avec succès')
            }
            navigate('/parcels')
        } catch (error: any) {
            console.error('Error saving parcel:', error)
            showNotification('error', error.response?.data?.message || 'Erreur lors de l\'enregistrement')
        } finally {
            setLoading(false)
        }
    }


    const getDestinataireDisplayName = (dest: Destinataire): string => {
        return `${dest.prenom} ${dest.nom} (${dest.email})`
    }

    if (loadingData) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-3xl mx-auto px-4 py-8">

                <div className="mb-6">
                    <Link to="/parcels" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-flex items-center">
                        <ArrowLeft className="h-4 w-4 mr-2" />Retour à la liste
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center mt-2">
                        <Package className="h-7 w-7 mr-3 text-indigo-600" />
                        {isEditMode ? 'Modifier le Colis' : 'Nouvelle Demande de Livraison'}
                    </h1>
                </div>

                <form onSubmit={handleSubmit}>

                    <Card className="p-6 mb-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                            <MapPin className="h-5 w-5 mr-2 text-indigo-500" />
                            Informations de Livraison
                        </h2>

                        <div className="space-y-4">

                            <div>
                                <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Décrivez le contenu du colis (au moins 2 mots)..."
                                    rows={3}
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none ${errors.description ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.description && (
                                    <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                                )}
                            </div>


                            <div>
                                <label htmlFor="destinataireId" className="block text-sm font-semibold text-slate-700 mb-2">
                                    <User className="h-4 w-4 inline mr-1" />
                                    Destinataire <span className="text-red-500">*</span>
                                </label>
                                <select
                                    id="destinataireId"
                                    name="destinataireId"
                                    value={formData.destinataireId}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.destinataireId ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                >
                                    <option value="">-- Sélectionnez un destinataire --</option>
                                    {destinataires.map(dest => (
                                        <option key={dest.id} value={dest.id}>
                                            {getDestinataireDisplayName(dest)}
                                        </option>
                                    ))}
                                </select>
                                {errors.destinataireId && (
                                    <p className="mt-1 text-sm text-red-500">{errors.destinataireId}</p>
                                )}
                            </div>


                            <div>
                                <label htmlFor="villeDestination" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Ville de destination <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="villeDestination"
                                    name="villeDestination"
                                    value={formData.villeDestination}
                                    onChange={handleChange}
                                    placeholder="Ex: Casablanca, Rabat..."
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.villeDestination ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.villeDestination && (
                                    <p className="mt-1 text-sm text-red-500">{errors.villeDestination}</p>
                                )}
                            </div>


                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="poids" className="block text-sm font-semibold text-slate-700 mb-2">
                                        Poids (kg) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        id="poids"
                                        name="poids"
                                        value={formData.poids}
                                        onChange={handleChange}
                                        step="0.1"
                                        min="0.1"
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.poids ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                            }`}
                                    />
                                    {errors.poids && (
                                        <p className="mt-1 text-sm text-red-500">{errors.poids}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="priorite" className="block text-sm font-semibold text-slate-700 mb-2">
                                        Priorité
                                    </label>
                                    <select
                                        id="priorite"
                                        name="priorite"
                                        value={formData.priorite}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    >
                                        {priorityOptions.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </Card>


                    <Card className="p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-slate-800 flex items-center">
                                <ShoppingBag className="h-5 w-5 mr-2 text-indigo-500" />
                                Produits
                            </h2>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={addProductLine}
                                className="text-sm"
                            >
                                <Plus className="h-4 w-4 mr-1" />Ajouter
                            </Button>
                        </div>

                        {errors.produits && (
                            <p className="mb-4 text-sm text-red-500 bg-red-50 p-2 rounded">{errors.produits}</p>
                        )}

                        <div className="space-y-3">
                            {productLines.map((line, index) => (
                                <div key={index} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                    <div className="flex-1">
                                        <select
                                            value={line.produitId}
                                            onChange={(e) => handleProductChange(index, 'produitId', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        >
                                            <option value="">-- Sélectionnez un produit --</option>
                                            {products.map(product => (
                                                <option key={product.id} value={product.id}>
                                                    {product.nom} - {product.prix.toFixed(2)} MAD
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-24">
                                        <input
                                            type="number"
                                            min="1"
                                            value={line.quantite}
                                            onChange={(e) => handleProductChange(index, 'quantite', parseInt(e.target.value) || 1)}
                                            placeholder="Qté"
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-center focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div className="w-28 text-right font-semibold text-slate-600">
                                        {(line.prix * line.quantite).toFixed(2)} MAD
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeProductLine(index)}
                                        disabled={productLines.length === 1}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>


                        <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end">
                            <div className="text-right">
                                <span className="text-sm text-slate-500">Total estimé:</span>
                                <span className="ml-2 text-xl font-bold text-indigo-600">
                                    {productLines.reduce((sum, line) => sum + (line.prix * line.quantite), 0).toFixed(2)} MAD
                                </span>
                            </div>
                        </div>
                    </Card>


                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => navigate('/parcels')}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                        >
                            {loading ? (
                                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Enregistrement...</>
                            ) : (
                                <><Save className="h-4 w-4 mr-2" />{isEditMode ? 'Mettre à jour' : 'Créer le colis'}</>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
