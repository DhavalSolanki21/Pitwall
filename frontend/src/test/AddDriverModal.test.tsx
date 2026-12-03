import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AddDriverModal } from '../components/modals/AddDriverModal'

describe('AddDriverModal', () => {
  it('submits a virtual driver with uppercased 3-letter code and closes modal', () => {
    const onCreate = vi.fn()
    const onClose = vi.fn()

    render(<AddDriverModal onCreate={onCreate} onClose={onClose} />)

    fireEvent.change(screen.getByPlaceholderText('e.g. Kimi Antonelli'), {
      target: { value: 'Oliver Bearman' },
    })
    fireEvent.change(screen.getByPlaceholderText('ANT'), {
      target: { value: 'bea' },
    })

    fireEvent.click(screen.getByRole('button', { name: /INJECT INTO LIVE GRID/i }))

    expect(onCreate).toHaveBeenCalledTimes(1)
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Oliver Bearman',
        code: 'BEA',
      })
    )
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
