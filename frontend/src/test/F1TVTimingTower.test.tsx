import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { F1TVTimingTower } from '../components/f1tv/F1TVTimingTower'
import { BASE_DRIVERS, generateRaceClassification, GRAND_PRIX_LIST } from '../data/mockF1Data'

describe('F1TVTimingTower', () => {
  it('renders classification rows, toggles gap/interval mode, and selects a driver', () => {
    const gp = GRAND_PRIX_LIST[0]
    const classification = generateRaceClassification(2025, gp.id, BASE_DRIVERS)
    const onSelectDriver = vi.fn()

    render(
      <F1TVTimingTower
        gp={gp}
        classification={classification}
        drivers={BASE_DRIVERS}
        selectedDriverId={BASE_DRIVERS[0].id}
        onSelectDriver={onSelectDriver}
      />
    )

    expect(screen.getByText('LIVE TIMING & MINI-SECTORS')).toBeInTheDocument()
    expect(screen.getByText('LEADER')).toBeInTheDocument()

    // Switch to INTERVAL mode
    fireEvent.click(screen.getByRole('button', { name: 'INTERVAL' }))
    expect(screen.getByRole('columnheader', { name: 'INT' })).toBeInTheDocument()

    // Click second driver row
    const secondDriver = classification[1]
    fireEvent.click(screen.getByText(secondDriver.driverCode))
    expect(onSelectDriver).toHaveBeenCalledWith(secondDriver.driverId)
  })
})
