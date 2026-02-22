import api from './api'

export interface Parcel {
    id: number | string
    numeroSuivi: string
    trackingNumber?: string
    destinataireNom?: string
    recipientName?: string
    destinataireAdresse?: string
    deliveryAddress?: string
    destinataireEmail?: string
    destinataireTelephone?: string
    clientExpediteurNom?: string
    villeDestination?: string
    description?: string
    statut: string
    status?: string
    dateCreation: string
    createdAt?: string
    poids?: number
    prix?: number
    livreurId?: string
    livreurNom?: string
    livreurZoneId?: string
    zoneId?: string
    zoneNom?: string
    priorite?: string
    produits?: any[]
}

export interface HistoriqueItem {
    id: string
    statut: string
    dateChangement: string
    commentaire?: string
}

export const parcelService = {
    getAllParcels: async (page: number = 0, size: number = 5, filters?: any) => {
        const params: any = { page, size }
        if (filters?.status) params.statut = filters.status
        if (filters?.priority) params.priorite = filters.priority
        if (filters?.search) params.search = filters.search

        const response = await api.get(`/colis`, { params })
        const data = response.data.data || response.data
        // Handle array vs paginated response
        if (Array.isArray(data)) {
            return {
                content: data,
                number: page,
                size: size,
                totalElements: data.length,
                totalPages: 1
            }
        }
        return data
    },

    getById: async (id: string): Promise<Parcel> => {
        const response = await api.get(`/colis/${id}/detailed`)
        return response.data.data || response.data
    },

    getParcelsByLivreur: async () => {
        const response = await api.get('/colis/livreur')
        return response.data.data || response.data
    },

    getHistorique: async (colisId: string): Promise<HistoriqueItem[]> => {
        const response = await api.get(`/historique-livraison/colis/${colisId}`)
        return response.data.data || response.data || []
    },

    updateStatus: async (id: number | string, status: string) => {
        const response = await api.put(`/colis/${id}/changer-statut`, { statut: status })
        return response.data
    },

    getParcelsByDestinataire: async (destinataireId: string): Promise<Parcel[]> => {
        const response = await api.get(`/colis/destinataire/${destinataireId}`)
        const data = response.data.data || response.data
        if (Array.isArray(data)) return data
        if (data.content && Array.isArray(data.content)) return data.content
        return []
    },

    getMyParcels: async (clientId: string): Promise<Parcel[]> => {
        const response = await api.get(`/colis/client-expediteur/${clientId}`)
        const data = response.data.data || response.data
        if (Array.isArray(data)) return data
        if (data.content && Array.isArray(data.content)) return data.content
        return []
    },

    create: async (parcel: any) => {
        const response = await api.post('/colis/demande-livraison', parcel)
        return response.data
    },

    update: async (id: number | string, parcel: any) => {
        const response = await api.put(`/colis/${id}/update`, parcel)
        return response.data
    },

    delete: async (id: number | string) => {
        await api.delete(`/colis/${id}`)
    }
}
