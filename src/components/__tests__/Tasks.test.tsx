import { render, screen } from '@testing-library/react'
import Tasks from '../Tasks'
import { useSession } from 'next-auth/react'
import axios from 'axios'

// Mock dependencies
jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}))
jest.mock('axios')

describe('Tasks', () => {
  it('renders access restricted message when not authenticated', () => {
    ;(useSession as jest.Mock).mockReturnValue({
      data: null,
      status: 'unauthenticated',
    })

    render(<Tasks />)

    expect(screen.getByText('Access Restricted')).toBeInTheDocument()
    expect(screen.getByText('Please sign in to manage your productivity.')).toBeInTheDocument()
  })

  it('renders loading state initially when authenticated', async () => {
    ;(useSession as jest.Mock).mockReturnValue({
      data: { user: { email: 'test@example.com' } },
      status: 'authenticated',
    })
    ;(axios.get as jest.Mock).mockReturnValue(new Promise(() => {})) // Never resolves

    render(<Tasks />)

    expect(screen.getByText('Syncing your world...')).toBeInTheDocument()
  })

  it('renders tasks after loading', async () => {
    const mockTasks = [
      { _id: '1', title: 'Task 1', completed: false },
      { _id: '2', title: 'Task 2', completed: true },
    ]

    ;(useSession as jest.Mock).mockReturnValue({
      data: { user: { email: 'test@example.com' } },
      status: 'authenticated',
    })
    ;(axios.get as jest.Mock).mockResolvedValue({ data: { obj: mockTasks } })

    render(<Tasks />)

    expect(await screen.findByText('Task 1')).toBeInTheDocument()
    expect(await screen.findByText('Task 2')).toBeInTheDocument()
  })
})
