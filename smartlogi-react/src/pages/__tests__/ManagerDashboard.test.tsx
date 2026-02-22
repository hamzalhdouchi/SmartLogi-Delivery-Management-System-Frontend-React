import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import ManagerDashboard from '../ManagerDashboard'
import { clientService } from '../../services/clientService'
import { parcelService } from '../../services/parcelService'

// Mock services
vi.mock('../../services/clientService', () => ({
    clientService: {
        getClients: vi.fn(),
        deleteClient: vi.fn(),
    }
}))

vi.mock('../../services/parcelService', () => ({
    parcelService: {
        getAllParcels: vi.fn(),
    }
}))

// Mock lucide-react icons to find them in tests
vi.mock('lucide-react', () => ({
    Users: () => <span data-testid="icon-users">Users</span>,
    Package: () => <span data-testid="icon-package">Package</span>,
    Search: () => <span data-testid="icon-search">Search</span>,
    Trash: () => <span data-testid="icon-trash">Trash</span>,
    Edit: () => <span data-testid="icon-edit">Edit</span>,
    Eye: () => <span data-testid="icon-eye">Eye</span>,
    ChevronLeft: () => <span data-testid="icon-chevron-left">Left</span>,
    ChevronRight: () => <span data-testid="icon-chevron-right">Right</span>,
    AlertTriangle: () => <span data-testid="icon-alert-triangle">Alert</span>,
    Plus: () => <span data-testid="icon-plus">Plus</span>,
    TrendingUp: () => <span data-testid="icon-trending-up">Trending</span>,
    Clock: () => <span data-testid="icon-clock">Clock</span>,
    CheckCircle: () => <span data-testid="icon-check-circle">Check</span>,
    Truck: () => <span data-testid="icon-truck">Truck</span>,
}))

vi.mock('../../components/ui/Button', () => ({
    Button: ({ children, onClick, className, ...props }: any) => (
        <button onClick={onClick} className={className} {...props} data-testid="ui-button">{children}</button>
    )
}))

vi.mock('../../components/ui/Card', () => ({
    Card: ({ children, className }: any) => <div className={className} data-testid="ui-card">{children}</div>
}))


describe('ManagerDashboard', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders dashboard title and stats', async () => {
        (clientService.getClients as any).mockResolvedValue({ content: [], totalPages: 1 })

        render(
            <BrowserRouter>
                <ManagerDashboard />
            </BrowserRouter>
        )

        expect(screen.getByText('Dashboard Manager')).toBeInTheDocument()
        expect(screen.getByText("Vue d'ensemble de votre activité")).toBeInTheDocument()
        // Check for stats labels
        expect(screen.getByText('Total Clients')).toBeInTheDocument()
    })

    it('loads and displays clients by default', async () => {
        const mockClients = [
            { id: 1, nom: 'Doe', prenom: 'John', email: 'john@example.com', telephone: '1234567890', adresse: '123 Main St' },
            { id: 2, nom: 'Smith', prenom: 'Jane', email: 'jane@example.com', telephone: '0987654321', adresse: '456 Oak Ave' }
        ];

        (clientService.getClients as any).mockResolvedValue({ content: mockClients, totalPages: 1 })

        render(
            <BrowserRouter>
                <ManagerDashboard />
            </BrowserRouter>
        )

        expect(clientService.getClients).toHaveBeenCalledWith(0, 10, '')

        await waitFor(() => {
            expect(screen.getByText('Doe John')).toBeInTheDocument()
            expect(screen.getByText('Smith Jane')).toBeInTheDocument()
            expect(screen.getByText('john@example.com')).toBeInTheDocument()
        })
    })

    it('switches to parcels tab and loads parcels', async () => {
        const mockParcels = [
            { id: 1, trackingNumber: 'TRK123', recipientName: 'Valued Customer', status: 'LIVRE', dateCreation: '2023-01-01' }
        ];

        (clientService.getClients as any).mockResolvedValue({ content: [], totalPages: 1 });
        (parcelService.getAllParcels as any).mockResolvedValue({ content: mockParcels, totalPages: 1 });

        render(
            <BrowserRouter>
                <ManagerDashboard />
            </BrowserRouter>
        )

        const parcelsTab = screen.getByText('Colis Récents')
        fireEvent.click(parcelsTab)

        await waitFor(() => {
            expect(parcelService.getAllParcels).toHaveBeenCalledWith(0, 10)
            expect(screen.getByText('TRK123')).toBeInTheDocument()
            expect(screen.getByText('Valued Customer')).toBeInTheDocument()
        })
    })

    it('opens delete confirmation modal when trash icon is clicked', async () => {
        const mockClients = [
            { id: 1, nom: 'ToDelete', prenom: 'User', email: 'delete@example.com' }
        ];

        (clientService.getClients as any).mockResolvedValue({ content: mockClients, totalPages: 1 });

        render(
            <BrowserRouter>
                <ManagerDashboard />
            </BrowserRouter>
        )

        // Wait for client to appear
        await waitFor(() => {
            expect(screen.getByText('ToDelete User')).toBeInTheDocument()
        })

        // Find the trash icon
        const trashIcon = screen.getByTestId('icon-trash')
        const deleteButton = trashIcon.closest('button')

        expect(deleteButton).toBeInTheDocument()
        fireEvent.click(deleteButton!)

        // Check for modal text
        await waitFor(() => {
            expect(screen.getByText(/Confirmer la suppression/i)).toBeInTheDocument()
            expect(screen.getByText(/Êtes-vous sûr de vouloir supprimer/i)).toBeInTheDocument()
        })

        // Click delete in modal
        const confirmDeleteButton = screen.getByText('Supprimer')
        fireEvent.click(confirmDeleteButton)

        await waitFor(() => {
            expect(clientService.deleteClient).toHaveBeenCalledWith(1)
        })
    })
})
