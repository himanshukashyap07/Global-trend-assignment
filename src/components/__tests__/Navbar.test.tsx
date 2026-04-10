import { render, screen } from '@testing-library/react'
import Navbar from '../Navbar'
import { useSession } from 'next-auth/react'

// Mock next-auth/react
jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}))

describe('Navbar', () => {
  it('renders the project name', () => {
    // Mocking session as null (logged out)
    ;(useSession as jest.Mock).mockReturnValue({
      data: null,
      status: 'unauthenticated',
    })

    render(<Navbar />)

    expect(screen.getByText('Global Trend')).toBeInTheDocument()
  })

  it('renders login link when not authenticated', () => {
    ;(useSession as jest.Mock).mockReturnValue({
      data: null,
      status: 'unauthenticated',
    })

    render(<Navbar />)

    expect(screen.getAllByText('Login').length).toBeGreaterThan(0)
  })

  it('renders logout button when authenticated', () => {
    ;(useSession as jest.Mock).mockReturnValue({
      data: { user: { email: 'test@example.com' } },
      status: 'authenticated',
    })

    render(<Navbar />)

    expect(screen.getAllByText('Logout').length).toBeGreaterThan(0)
  })
})
