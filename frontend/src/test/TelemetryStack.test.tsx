import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TelemetryStack } from '../components/charts/TelemetryStack'
import { BASE_DRIVERS, generateTelemetryLap, GRAND_PRIX_LIST } from '../data/mockF1Data'

describe('TelemetryStack', () => {
  it('renders all 5 synchronized channels and toggles telemetry playback controls', () => {
    const gp = GRAND_PRIX_LIST[0]
    const driverA = BASE_DRIVERS[0]
    const driverB = BASE_DRIVERS[1]
    const samplesA = generateTelemetryLap(gp.id, driverA)
    const samplesB = generateTelemetryLap(gp.id, driverB)

    render(
      <TelemetryStack
        driverA={driverA}
        driverB={driverB}
        samplesA={samplesA}
        samplesB={samplesB}
        speedUnit="kmh"
      />
    )

    expect(screen.getByText('SPEED (KMH)')).toBeInTheDocument()
    expect(screen.getByText('THROTTLE (%)')).toBeInTheDocument()
    expect(screen.getByText('BRAKE PRESSURE (%)')).toBeInTheDocument()
    expect(screen.getByText('ENGINE RPM')).toBeInTheDocument()
    expect(screen.getByText('GEAR (1–8)')).toBeInTheDocument()

    // Toggle Play -> Pause
    const playBtn = screen.getByRole('button', { name: /play telemetry playback/i })
    fireEvent.click(playBtn)
    expect(screen.getByRole('button', { name: /pause telemetry playback/i })).toBeInTheDocument()

    // Toggle 1X -> 2X
    const rateBtn = screen.getByRole('button', { name: '1X' })
    fireEvent.click(rateBtn)
    expect(screen.getByRole('button', { name: '2X' })).toBeInTheDocument()
  })
})
