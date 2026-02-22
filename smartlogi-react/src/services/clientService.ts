import api from './api'

export interface ClientExpediteur {
    id: number
    nom: string
    prenom: string
    email: string
    telephone?: string
    adresse?: string
}

export const clientService = {
    getClients: async (page: number = 0, size: number = 10, search?: string) => {
        const response = await api.get(`/clients-expediteurs`, {
            params: { page, size, search },
        })
        return response.data
    },

    getById: async (id: number) => {
        const response = await api.get(`/clients-expediteurs/${id}`)
        return response.data
    },

    create: async (client: Partial<ClientExpediteur>) => {
        const response = await api.post('/clients-expediteurs', client)
        return response.data
    },

    update: async (id: number, client: Partial<ClientExpediteur>) => {
        const response = await api.put(`/clients-expediteurs/${id}`, client)
        return response.data
    },

    deleteClient: async (id: number) => {
        await api.delete(`/clients-expediteurs/${id}`)
    },
}
