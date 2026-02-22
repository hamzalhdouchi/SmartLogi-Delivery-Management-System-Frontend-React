import api from './api'

export interface Zone {
    id: string
    nom: string
    codePostal: string
    description?: string
}

export interface ZoneDetailed extends Zone {
    livreurs?: any[]
    colis?: any[]
}

export interface ZoneCreate {
    nom: string
    codePostal: string
}

export interface ZoneUpdate extends ZoneCreate {
    id: string
}

interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

export const zoneService = {
    getAll: async (): Promise<Zone[]> => {
        const response = await api.get<ApiResponse<Zone[]>>('/zones')
        return response.data.data
    },

    getById: async (id: string): Promise<Zone> => {
        const response = await api.get<ApiResponse<Zone>>(`/zones/${id}`)
        return response.data.data
    },

    getByIdWithDetails: async (id: string): Promise<ZoneDetailed> => {
        const response = await api.get<ApiResponse<ZoneDetailed>>(`/zones/${id}/detailed`)
        return response.data.data
    },

    create: async (zone: ZoneCreate): Promise<Zone> => {
        const response = await api.post<ApiResponse<Zone>>('/zones', zone)
        return response.data.data
    },

    update: async (id: string, zone: ZoneUpdate): Promise<Zone> => {
        const response = await api.put<ApiResponse<Zone>>(`/zones/${id}`, zone)
        return response.data.data
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/zones/${id}`)
    },

    getByCodePostal: async (codePostal: string): Promise<Zone> => {
        const response = await api.get<ApiResponse<Zone>>(`/zones/code-postal/${codePostal}`)
        return response.data.data
    },

    searchByKeyword: async (keyword: string): Promise<Zone[]> => {
        const response = await api.get<ApiResponse<Zone[]>>('/zones/search/keyword', {
            params: { keyword }
        })
        return response.data.data
    }
}
