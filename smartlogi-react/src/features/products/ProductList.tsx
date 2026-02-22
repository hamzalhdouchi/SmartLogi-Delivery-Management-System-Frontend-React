import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { productService, type Product } from '../../services/productService'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ShoppingBag, Plus, Search, Edit2, Trash2, Tag, Weight, DollarSign } from 'lucide-react'

export default function ProductList() {
    const navigate = useNavigate()
    const { showNotification } = useNotification()
    const { role } = useAppSelector((state) => state.auth)

    const [products, setProducts] = useState<Product[]>([])
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [loading, setLoading] = useState(true)

    // Role check
    const isManager = useCallback(() => {
        if (!role) return false
        if (Array.isArray(role)) {
            return role.some(r => r === 'MANAGER' || r === 'ROLE_MANAGER' || r === 'ROLE_GESTIONNAIRE')
        }
        return role === 'MANAGER' || role === 'ROLE_MANAGER' || role === 'ROLE_GESTIONNAIRE'
    }, [role])

    // Extract unique categories
    const categories = useMemo(() => {
        const categoriesSet = new Set(products.map(p => p.categorie).filter(c => c))
        return Array.from(categoriesSet).sort()
    }, [products])

    // Load products
    const loadProducts = useCallback(async () => {
        setLoading(true)
        try {
            const data = await productService.getAll()
            setProducts(data)
            setFilteredProducts(data)
        } catch (error) {
            console.error('Error loading products:', error)
            showNotification('error', 'Erreur lors du chargement des produits')
        } finally {
            setLoading(false)
        }
    }, [showNotification])

    useEffect(() => {
        loadProducts()
    }, [loadProducts])

    // Filter products
    useEffect(() => {
        let filtered = products

        if (searchTerm) {
            filtered = filtered.filter(product =>
                product.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.categorie.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        if (selectedCategory) {
            filtered = filtered.filter(product => product.categorie === selectedCategory)
        }

        setFilteredProducts(filtered)
    }, [searchTerm, selectedCategory, products])

    // Delete product
    const deleteProduct = async (product: Product) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${product.nom}" ?`)) {
            return
        }

        try {
            await productService.delete(product.id)
            setProducts(prev => prev.filter(p => p.id !== product.id))
            showNotification('success', `Produit "${product.nom}" supprimé avec succès`)
        } catch (error: any) {
            console.error('Error deleting product:', error)
            showNotification('error', error.response?.data?.message || 'Erreur lors de la suppression du produit')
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
                            <ShoppingBag className="h-7 w-7 mr-3 text-indigo-600" />
                            Gestion des Produits
                        </h1>
                        <p className="text-gray-500 mt-1">Gérez votre catalogue de produits</p>
                    </div>

                    {isManager() && (
                        <Button
                            onClick={() => navigate('/products/new')}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all flex items-center"
                        >
                            <Plus className="h-5 w-5 mr-2" />Nouveau Produit
                        </Button>
                    )}
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <div className="p-4 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher par nom ou catégorie..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-w-[200px]"
                        >
                            <option value="">Toutes les catégories</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </Card>

                {/* Products Grid */}
                {filteredProducts.length === 0 ? (
                    <Card className="p-12 text-center">
                        <ShoppingBag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">Aucun produit trouvé</h3>
                        <p className="text-gray-500">
                            {searchTerm || selectedCategory ? 'Aucun produit ne correspond à vos critères' : 'Commencez par créer un nouveau produit'}
                        </p>
                        {isManager() && !searchTerm && !selectedCategory && (
                            <Button
                                onClick={() => navigate('/products/new')}
                                className="mt-4 bg-indigo-500 text-white"
                            >
                                <Plus className="h-4 w-4 mr-2" />Créer un produit
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredProducts.map((product) => (
                            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                                            <ShoppingBag className="h-6 w-6 text-indigo-600" />
                                        </div>
                                        <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full flex items-center">
                                            <Tag className="h-3 w-3 mr-1" />{product.categorie}
                                        </span>
                                    </div>

                                    <h3 className="font-semibold text-gray-800 text-lg mb-3">{product.nom}</h3>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Weight className="h-4 w-4 mr-2 text-gray-400" />
                                            <span>{product.poids} kg</span>
                                        </div>
                                        <div className="flex items-center text-sm font-semibold text-green-600">
                                            <DollarSign className="h-4 w-4 mr-1" />
                                            <span>{product.prix.toFixed(2)} MAD</span>
                                        </div>
                                    </div>

                                    {isManager() && (
                                        <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                                            <Button
                                                onClick={() => navigate(`/products/edit/${product.id}`)}
                                                variant="secondary"
                                                className="flex-1 text-sm"
                                            >
                                                <Edit2 className="h-4 w-4 mr-1" />Modifier
                                            </Button>
                                            <button
                                                onClick={() => deleteProduct(product)}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Stats */}
                <div className="mt-6 text-center text-sm text-gray-500">
                    {filteredProducts.length} produit(s) sur {products.length} au total
                </div>
            </div>
        </div>
    )
}
