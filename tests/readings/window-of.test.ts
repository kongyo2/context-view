import { describe, expect, test, tier } from 'claude-code/testing'

import Readings from '../../hooks/readings'
import Fixtures from '../fixtures'

tier('user')

describe('window-of', () => {
  test("with auto-compact on, the reserve is the breakdown's autocompact buffer, past the threshold", () => {
    expect(Readings.windowOf(Fixtures.usageOf(84_100).context)).toEqual(
      Fixtures.WINDOW,
    )
  })

  test('where compaction waits for the API to refuse a full window, there is no reserve, whatever the threshold says', () => {
    const { context } = Fixtures.usageOf(84_100, { isEnforced: false })

    expect(context.breakdown?.autoCompactThreshold).toBe(167_000)
    expect(Readings.windowOf(context)).toEqual(Fixtures.REACTIVE_WINDOW)
  })

  test("with auto-compact off, the reserve is the compact buffer and Claude Code's room for a reply", () => {
    expect(
      Readings.windowOf(
        Fixtures.usageOf(84_100, { isAutoCompact: false }).context,
      ),
    ).toEqual(Fixtures.MANUAL_WINDOW)
  })

  test('a compaction window under the model is the limit', () => {
    expect(
      Readings.windowOf(
        Fixtures.usageOf(84_100, {
          window: Fixtures.WIDE_WINDOW_TOKENS,
          limit: Fixtures.AUTO_WINDOW_TOKENS,
        }).context,
      ),
    ).toEqual(Fixtures.AUTO_WINDOW)
  })

  test("with auto-compact off the limit is the model's window, whatever window is set: Claude Code sends requests up to its end", () => {
    expect(
      Readings.windowOf(
        Fixtures.usageOf(190_000, {
          isAutoCompact: false,
          window: Fixtures.WIDE_WINDOW_TOKENS,
          limit: 200_000,
        }).context,
      ),
    ).toEqual({
      window: 1_000_000,
      limit: 1_000_000,
      buffer: 23_000,
      isAutoCompact: false,
    })
  })

  test('without a breakdown the usual reserve stands in, never past the window', () => {
    expect(
      Readings.windowOf({ window: 200_000, tokens: 84_100, percent: 42 }),
    ).toEqual(Fixtures.WINDOW)

    expect(Readings.windowOf({ window: 20_000 }).buffer).toBe(20_000)
  })
})
