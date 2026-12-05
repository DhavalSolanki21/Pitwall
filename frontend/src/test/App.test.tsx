import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('App integration', () => {
  it('renders Pitwall shell, skips intro loader, and navigates across views', () => {
    render(<App />)

    // Boot loader appears and can be skipped
    const skipBtn = screen.getByRole('button', { name: /SKIP INTRO/i })
    fireEvent.click(skipBtn)

    // Overview page renders
    expect(screen.getByText('Singapore Grand Prix')).toBeInTheDocument()

    // Navigate to Telemetry Workstation
    fireEvent.click(screen.getByRole('button', { name: 'Telemetry' }))
    expect(screen.getByText('Telemetry Workstation')).toBeInTheDocument()

    // Navigate to Historical Explorer
    fireEvent.click(screen.getByRole('button', { name: 'Historical Explorer' }))
    expect(screen.getByText('Historical Data Explorer')).toBeInTheDocument()
  })
})
