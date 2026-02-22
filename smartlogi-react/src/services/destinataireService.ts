import api from './api'

export interface Destinataire {
    id: string
    nom: string
    prenom: string
    email: string
    telephone?: string
    adresse?: string
    ville?: string
    codePostal?: string
}

interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

interface PagedResponse<T> {
    content: T[]
    totalElements: number
    totalPages: number
    number: number
    size: number
}

export const destinataireService = {
    getAll: async (): Promise<PagedResponse<Destinataire>> => {
        const response = await api.get<ApiResponse<PagedResponse<Destinataire>>>('/destinataires')
        return response.data.data || { content: [], totalElements: 0, totalPages: 0, number: 0, size: 10 }
    },

    getById: async (id: string): Promise<Destinataire> => {
        const response = await api.get<ApiResponse<Destinataire>>(`/destinataires/${id}`)
        return response.data.data
    },

    create: async (destinataire: Omit<Destinataire, 'id'>): Promise<Destinataire> => {
        const response = await api.post<ApiResponse<Destinataire>>('/destinataires', destinataire)
        return response.data.data
    },

    update: async (id: string, destinataire: Destinataire): Promise<Destinataire> => {
        const response = await api.put<ApiResponse<Destinataire>>(`/destinataires/${id}`, destinataire)
        return response.data.data
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/destinataires/${id}`)
    },

    searchByKeyword: async (keyword: string): Promise<Destinataire[]> => {
        const response = await api.get<ApiResponse<Destinataire[]>>('/destinataires/search-keyword', {
            params: { keyword }
        })
        return response.data.data || []
    }
}
