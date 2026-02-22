import api from './api'

export interface Product {
    id: string
    nom: string
    categorie: string
    poids: number
    prix: number
}

export interface ProductCreate {
    nom: string
    categorie: string
    poids: number
    prix: number
}

export interface ProductUpdate extends ProductCreate {
    id: string
}

interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

export const productService = {
    getAll: async (): Promise<Product[]> => {
        const response = await api.get<ApiResponse<Product[]>>('/produits')
        return response.data.data
    },

    getById: async (id: string): Promise<Product> => {
        const response = await api.get<ApiResponse<Product>>(`/produits/${id}`)
        return response.data.data
    },

    create: async (product: ProductCreate): Promise<Product> => {
        const response = await api.post<ApiResponse<Product>>('/produits', product)
        return response.data.data
    },

    update: async (id: string, product: ProductUpdate): Promise<Product> => {
        const response = await api.put<ApiResponse<Product>>(`/produits/${id}`, product)
        return response.data.data
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/produits/${id}`)
    },

    searchByKeyword: async (keyword: string): Promise<Product[]> => {
        const response = await api.get<ApiResponse<Product[]>>('/produits/search/keyword', {
            params: { keyword }
        })
        return response.data.data
    }
}
