import { describe, expect, test, tier } from 'claude-code/testing'

import Readings from '../../hooks/readings'
import Fixtures from '../fixtures'

tier('user')

describe('is-same-window', () => {
  test('two readings of one window are the same', () => {
    expect(Readings.isSameWindow(Fixtures.WINDOW, { ...Fixtures.WINDOW })).toBe(
      true,
    )
  })

  test("another model's window, limit, reserve or switch makes another", () => {
    for (const change of [
      { window: 1_000_000 },
      { limit: 150_000 },
      { buffer: 0 },
      { isAutoCompact: false },
    ]) {
      expect(
        Readings.isSameWindow(Fixtures.WINDOW, {
          ...Fixtures.WINDOW,
          ...change,
        }),
      ).toBe(false)
    }
  })
})
