
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ClientDashboard from '../ClientDashboard'
import { parcelService } from '../../services/parcelService'
import { useNotification } from '../../context/NotificationContext'
import { useAppSelector } from '../../store/hooks'

// Mock services
vi.mock('../../services/parcelService', () => ({
    parcelService: {
        getMyParcels: vi.fn(),
        updateStatus: vi.fn(),
    }
}))

// Mock context and hooks
vi.mock('../../context/NotificationContext', () => ({
    useNotification: vi.fn()
}))

vi.mock('../../store/hooks', () => ({
    useAppSelector: vi.fn()
}))

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
    Package: () => <span data-testid="icon-package">Package</span>,
    Plus: () => <span data-testid="icon-plus">Plus</span>,
    Search: () => <span data-testid="icon-search">Search</span>,
    Eye: () => <span data-testid="icon-eye">Eye</span>,
    Edit: () => <span data-testid="icon-edit">Edit</span>,
    XCircle: () => <span data-testid="icon-x-circle">XCircle</span>,
    Clock: () => <span data-testid="icon-clock">Clock</span>,
    TrendingUp: () => <span data-testid="icon-trending-up">Trending</span>,
    Truck: () => <span data-testid="icon-truck">Truck</span>,
}))

describe('ClientDashboard', () => {
    const mockShowNotification = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
            ; (useNotification as any).mockReturnValue({ showNotification: mockShowNotification })
            ; (useAppSelector as any).mockReturnValue({ user: { id: 'client123', email: 'client@example.com' } })
    })

    it('renders dashboard title', () => {
        (parcelService.getMyParcels as any).mockResolvedValue([])

        render(
            <BrowserRouter>
                <ClientDashboard />
            </BrowserRouter>
        )

        expect(screen.getByText('Mon Espace Client')).toBeInTheDocument()
        expect(screen.getByText('Suivez et gérez vos expéditions')).toBeInTheDocument()
    })

    it('loads and displays parcels for the user', async () => {
        const mockParcels = [
            {
                id: 1,
                trackingNumber: 'TRK100',
                recipientName: 'Recipient 1',
                status: 'EN_COURS',
                villeDestination: 'Paris',
                prix: 100
            },
            {
                id: 2,
                trackingNumber: 'TRK200',
                recipientName: 'Recipient 2',
                status: 'LIVRE',
                villeDestination: 'Lyon',
                prix: 50
            }
        ];

        (parcelService.getMyParcels as any).mockResolvedValue(mockParcels)

        render(
            <BrowserRouter>
                <ClientDashboard />
            </BrowserRouter>
        )

        expect(parcelService.getMyParcels).toHaveBeenCalledWith('client123')

        await waitFor(() => {
            expect(screen.getByText('TRK100')).toBeInTheDocument()
            expect(screen.getByText('TRK200')).toBeInTheDocument()
            expect(screen.getByText('Paris')).toBeInTheDocument()
            expect(screen.getByText('100.00 MAD')).toBeInTheDocument()
        })
    })

    it('shows empty state when no parcels', async () => {
        (parcelService.getMyParcels as any).mockResolvedValue([])

        render(
            <BrowserRouter>
                <ClientDashboard />
            </BrowserRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('Aucun colis')).toBeInTheDocument()
            expect(screen.getByText("Vous n'avez pas encore de colis enregistrés.")).toBeInTheDocument()
        })
    })

    it('allows searching parcels', async () => {
        const mockParcels = [
            { id: 1, trackingNumber: 'ALPHA', recipientName: 'Alice' },
            { id: 2, trackingNumber: 'BETA', recipientName: 'Bob' }
        ];

        (parcelService.getMyParcels as any).mockResolvedValue(mockParcels)

        render(
            <BrowserRouter>
                <ClientDashboard />
            </BrowserRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('ALPHA')).toBeInTheDocument()
        })

        const searchInput = screen.getByPlaceholderText('Rechercher un colis...')
        fireEvent.change(searchInput, { target: { value: 'BETA' } })

        expect(screen.queryByText('ALPHA')).not.toBeInTheDocument()
        expect(screen.getByText('BETA')).toBeInTheDocument()
    })

    it('cancels a parcel', async () => {
        const mockParcels = [
            { id: 1, trackingNumber: 'TRK123', status: 'CREE' }
        ];

        (parcelService.getMyParcels as any).mockResolvedValue(mockParcels)

        // Mock window.confirm
        const confirmSpy = vi.spyOn(window, 'confirm')
        confirmSpy.mockImplementation(() => true)

        render(
            <BrowserRouter>
                <ClientDashboard />
            </BrowserRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('TRK123')).toBeInTheDocument()
        })

        // Find cancel button (XCircle icon)
        const xIcons = screen.getAllByTestId('icon-x-circle')
        const cancelButton = xIcons[0].closest('button')
        fireEvent.click(cancelButton!)

        expect(confirmSpy).toHaveBeenCalled()

        await waitFor(() => {
            expect(parcelService.updateStatus).toHaveBeenCalledWith(1, 'ANNULE')
            expect(mockShowNotification).toHaveBeenCalledWith('success', 'Colis annulé avec succès')
        })
    })
})
