import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { productService, type ProductCreate, type ProductUpdate } from '../../services/productService'
import { useNotification } from '../../context/NotificationContext'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ArrowLeft, ShoppingBag, Save, Loader2 } from 'lucide-react'

export default function ProductForm() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { showNotification } = useNotification()

    const isEditMode = !!id
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        nom: '',
        categorie: '',
        poids: '',
        prix: ''
    })
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Load product for edit mode
    useEffect(() => {
        if (id) {
            loadProduct(id)
        }
    }, [id])

    const loadProduct = async (productId: string) => {
        setLoading(true)
        try {
            const product = await productService.getById(productId)
            setFormData({
                nom: product.nom,
                categorie: product.categorie,
                poids: product.poids.toString(),
                prix: product.prix.toString()
            })
        } catch (error) {
            console.error('Error loading product:', error)
            showNotification('error', 'Produit non trouvé')
            navigate('/products')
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

        if (!formData.categorie.trim()) {
            newErrors.categorie = 'La catégorie est requise'
        } else if (formData.categorie.length > 100) {
            newErrors.categorie = 'La catégorie ne peut pas dépasser 100 caractères'
        }

        const poids = parseFloat(formData.poids)
        if (!formData.poids || isNaN(poids)) {
            newErrors.poids = 'Le poids est requis'
        } else if (poids < 0.01) {
            newErrors.poids = 'Le poids doit être supérieur à 0'
        }

        const prix = parseFloat(formData.prix)
        if (!formData.prix || isNaN(prix)) {
            newErrors.prix = 'Le prix est requis'
        } else if (prix < 0.01) {
            newErrors.prix = 'Le prix doit être supérieur à 0'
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
            const productData = {
                nom: formData.nom,
                categorie: formData.categorie,
                poids: parseFloat(formData.poids),
                prix: parseFloat(formData.prix)
            }

            if (isEditMode && id) {
                const updateData: ProductUpdate = { id, ...productData }
                await productService.update(id, updateData)
                showNotification('success', 'Produit mis à jour avec succès')
            } else {
                const createData: ProductCreate = productData
                await productService.create(createData)
                showNotification('success', 'Produit créé avec succès')
            }
            navigate('/products')
        } catch (error: any) {
            console.error('Error saving product:', error)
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
                    <Link to="/products" className="text-indigo-600 hover:text-indigo-800 mb-2 inline-flex items-center">
                        <ArrowLeft className="h-4 w-4 mr-2" />Retour aux produits
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                        <ShoppingBag className="h-7 w-7 mr-3 text-indigo-600" />
                        {isEditMode ? 'Modifier le Produit' : 'Nouveau Produit'}
                    </h1>
                </div>

                {/* Form */}
                <Card>
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-6">
                            {/* Nom */}
                            <div>
                                <label htmlFor="nom" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nom du produit <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="nom"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    placeholder="Ex: Colis Standard, Enveloppe..."
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.nom ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.nom && (
                                    <p className="mt-1 text-sm text-red-500">{errors.nom}</p>
                                )}
                            </div>

                            {/* Catégorie */}
                            <div>
                                <label htmlFor="categorie" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Catégorie <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="categorie"
                                    name="categorie"
                                    value={formData.categorie}
                                    onChange={handleChange}
                                    placeholder="Ex: Électronique, Documents, Fragile..."
                                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.categorie ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                        }`}
                                />
                                {errors.categorie && (
                                    <p className="mt-1 text-sm text-red-500">{errors.categorie}</p>
                                )}
                            </div>

                            {/* Poids & Prix */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="poids" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Poids (kg) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        id="poids"
                                        name="poids"
                                        value={formData.poids}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.poids ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                            }`}
                                    />
                                    {errors.poids && (
                                        <p className="mt-1 text-sm text-red-500">{errors.poids}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="prix" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Prix (MAD) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        id="prix"
                                        name="prix"
                                        value={formData.prix}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${errors.prix ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                            }`}
                                    />
                                    {errors.prix && (
                                        <p className="mt-1 text-sm text-red-500">{errors.prix}</p>
                                    )}
                                </div>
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
                                    <><Save className="h-4 w-4 mr-2" />{isEditMode ? 'Mettre à jour' : 'Créer le produit'}</>
                                )}
                            </Button>
                            <Button
                                type="button"
                                onClick={() => navigate('/products')}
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
