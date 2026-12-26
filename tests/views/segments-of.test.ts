import { describe, expect, test, tier } from 'claude-code/testing'

import Views from '../../hooks/views'
import Fixtures from '../fixtures'

tier('user')

describe('segments-of', () => {
  test('calm: the percentage in colour, the tokens and the headroom dim', () => {
    expect(Views.segmentsOf(Fixtures.WINDOW, Fixtures.fillAt(84_100))).toEqual([
      { text: '42%', isDim: false },
      { text: '84.1k/200k tokens', isDim: true },
      { text: '82.9k until auto-compact', isDim: true },
    ])
  })

  test('warning and error: the headroom in colour too', () => {
    expect(
      Views.segmentsOf(Fixtures.WINDOW, Fixtures.fillAt(134_400))[2],
    ).toEqual({ text: '32.6k until auto-compact', isDim: false })

    expect(
      Views.segmentsOf(Fixtures.WINDOW, Fixtures.fillAt(160_000))[2],
    ).toEqual({ text: '7k until auto-compact', isDim: false })
  })

  test("an estimate marks each of its figures as Claude Code marks one, '~'", () => {
    expect(
      Views.segmentsOf(Fixtures.WINDOW, Fixtures.fillAt(15_900, true)),
    ).toEqual([
      { text: '~8%', isDim: false },
      { text: '~15.9k/200k tokens', isDim: true },
      { text: '~151.1k until auto-compact', isDim: true },
    ])
  })

  test('a window of a million prints as Claude Code prints it', () => {
    expect(
      Views.segmentsOf(Fixtures.WIDE_WINDOW, Fixtures.fillAt(250_000))[1]?.text,
    ).toBe('250k/1m tokens')
  })

  test("over the window auto-compact runs at, as /context and the status line count, not the model's", () => {
    expect(
      Views.segmentsOf(Fixtures.AUTO_WINDOW, Fixtures.fillAt(200_000)),
    ).toEqual([
      { text: '50%', isDim: false },
      { text: '200k/400k tokens', isDim: true },
      { text: '167k until auto-compact', isDim: true },
    ])
  })

  test('past the end of its window the percentage stands at 100, as the status line holds it', () => {
    expect(
      Views.segmentsOf(Fixtures.AUTO_WINDOW, Fixtures.fillAt(420_000)),
    ).toEqual([
      { text: '100%', isDim: false },
      { text: '420k/400k tokens', isDim: true },
      { text: 'auto-compact next', isDim: false },
    ])
  })
})
