import type { On } from 'claude-code'
import { mock } from 'claude-code/testing'

import { EMPTY_DRAWING } from './empty-drawing.js'
import { plainOf } from './plain-of.js'
import { SUMMARY } from './summary.js'
import { usageOf } from './usage-of.js'
import type { World } from './world.js'

export function startsSession(
  on: On,
  tokens?: number,
  variables: Readonly<Record<string, string>> = {},
): World {
  const world: World = {
    store: new Map(),
    commands: [],
    usage: usageOf(tokens),
    lag: 0,
    asked: [],
    compaction: { messages: [SUMMARY] },
    sessionStart: {},
    modelSwitch: {},
    tool: { result: 'ok' },
    refusals: {},
    logs: [],
    clock: mock.clock(on),
  }

  mock.env(on, variables)

  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('classic.SessionStart', () => world.sessionStart)
  on('classic.PostModelSwitch', () => world.modelSwitch)
  on('session.measure', ($, e) => ({ changed: e.changed }))
  on('session.compact', () => world.compaction)
  on('command.run', () => ({ text: 'run by Claude Code' }))
  on('tool.call', () => world.tool)

  on('prompt.submit', ($, e) => ({
    text: e.text,
    ...(e.context !== undefined && { context: e.context }),
  }))

  on('config.set', ($, e) => {
    if (world.refusals.config !== undefined) {
      return { deny: world.refusals.config }
    }

    return { value: e.value }
  })

  on('command.register', ($, e) => {
    if (world.refusals.register !== undefined) {
      return { deny: world.refusals.register }
    }

    world.commands.push(e)

    return { value: { command: e.name } }
  })

  on('store.get', ($, e) => {
    if (world.refusals.load !== undefined) {
      return { deny: world.refusals.load }
    }

    return { value: world.store.get(e.key) }
  })

  on('store.set', ($, e) => {
    if (world.refusals.save !== undefined) {
      return { deny: world.refusals.save }
    }

    world.store.set(e.key, e.value)

    return { value: undefined }
  })

  on('session.usage', async ($, e) => {
    world.asked.push(e.breakdown)

    const answer = world.usage

    if (!answer) {
      return { deny: 'no session bound' }
    }

    if (e.breakdown === undefined) {
      return { value: plainOf(answer) }
    }

    if (world.refusals.breakdown !== undefined) {
      return { deny: world.refusals.breakdown }
    }

    if (world.lag > 0) {
      await world.clock.sleep(world.lag)
    }

    return { value: answer }
  })

  on('ui.log', ($, e) => {
    if (e.to === 'debug') {
      world.logs.push(e.text)
    }

    return { value: undefined }
  })

  on('ui.render', () => EMPTY_DRAWING)

  return world
}
