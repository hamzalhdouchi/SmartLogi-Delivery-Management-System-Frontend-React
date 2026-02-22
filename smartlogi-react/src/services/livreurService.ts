import api from './api'

export interface Livreur {
    id: string
    nom: string
    prenom: string
    telephone?: string
    email?: string
    zoneId?: string
    zoneNom?: string
}

interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

export const livreurService = {
    getAll: async (): Promise<Livreur[]> => {
        const response = await api.get<ApiResponse<Livreur[]>>('/livreurs')
        return response.data.data
    },

    getById: async (id: string): Promise<Livreur> => {
        const response = await api.get<ApiResponse<Livreur>>(`/livreurs/${id}`)
        return response.data.data
    },

    getByZone: async (zoneId: string): Promise<Livreur[]> => {
        const response = await api.get<ApiResponse<Livreur[]>>(`/livreurs/zone/${zoneId}`)
        return response.data.data
    }
}
