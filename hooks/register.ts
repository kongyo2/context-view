import { atom, read, update } from 'claude-code'
import type {
  EngineInterface,
  On,
  PluginOptions,
  SessionContextUsage,
  SessionUsage,
  Timer,
  TurnUsage,
} from 'claude-code'

import Awareness from './awareness'
import Command from './command'
import Glyphs from './glyphs'
import Limits from './limits'
import { messageOf } from './message-of'
import Names from './names'
import Readings from './readings'
import Views from './views'

const contextWindow = atom(
  { plugin: 'context-view', key: 'window' } as const,
  null,
)

const contextFill = atom({ plugin: 'context-view', key: 'fill' } as const, null)

const isHidden = atom(
  { plugin: 'context-view', key: 'isHidden' } as const,
  false,
)

const contextNoted = atom(
  { plugin: 'context-view', key: 'noted' } as const,
  null,
)

let latest = 0

let knownHidden: boolean | undefined

let settling: readonly Timer[] = []

export function register(on: On, options: PluginOptions): void {
  const awareness = Awareness.awarenessOf(options)
  let glyphs: Glyphs.GlyphSet = Glyphs.PILL_GLYPHS
  let rechecking: Timer | undefined

  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'context-view',
        description: Names.COMMAND_DESCRIPTION,
        argumentHint: Names.COMMAND_ARGUMENT_HINT,
        immediate: true,
      })
    } catch (error) {
      $.ui.log(Names.registerFailedTextOf(messageOf(error)), { to: 'debug' })
    }

    const result = await next(e)

    glyphs = await glyphsFor($)
    await loadHidden($)
    await forgetNoted($)
    await measure($)

    rechecking?.cancel()
    rechecking = recheckEvery($)

    return result
  })

  on(
    'classic.SessionStart',
    { source: ['clear', 'resume', 'fork'] },
    async ($, e, next) => {
      await loadHidden($)
      await measure($)
      settle($)

      return next(e)
    },
  )

  on(
    'command.run',
    { command: ['clear', 'resume', 'branch'] },
    async ($, e, next) => {
      const result = await next(e)

      await loadHidden($)
      await measure($)
      settle($)

      return result
    },
  )

  on('session.measure', { changed: 'context' }, async ($, e, next) => {
    const result = await next(e)

    await measure($, e.context)

    return result
  })

  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined && e.index === 0) {
      settle($)
    }

    const result = yield* next(e)

    if (e.agentId !== undefined || !result.usage) {
      return result
    }

    if (Readings.isLoopTotal(result)) {
      await measure($)
      settle($)
    } else {
      await follow($, result.usage)
    }

    return result
  })

  on(
    'session.compact',
    { trigger: ['manual', 'auto', 'plugin'] },
    async ($, e, next) => {
      const result = await next(e)

      if (e.agentId === undefined && result.skip === undefined) {
        settle($)
      }

      return result
    },
  )

  on('classic.PostModelSwitch', ($, e, next) => {
    settle($)

    return next(e)
  })

  on(
    'config.set',
    { key: ['autoCompact', 'autoCompactWindow', 'model'] },
    ($, e, next) => {
      settle($)

      return next(e)
    },
  )

  on(
    'command.run',
    { command: ['autocompact', 'compact', 'model'] },
    async ($, e, next) => {
      const result = await next(e)

      settle($)

      return result
    },
  )

  on('command.run', { command: 'context-view' }, async ($, e) => {
    const hidden = Command.hiddenOf(e.args, await read($, isHidden))

    if (hidden === null) {
      return { text: Names.USAGE_TEXT }
    }

    knownHidden = hidden
    await update($, isHidden, () => hidden)

    await $.store
      .set(Names.STORE_HIDDEN_KEY, hidden)
      .catch(error =>
        $.ui.log(Names.saveFailedTextOf(messageOf(error)), { to: 'debug' }),
      )

    return { text: hidden ? Names.HIDDEN_TEXT : Names.SHOWN_TEXT }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const measured = await read($, contextWindow)
    const filled = await read($, contextFill)
    const hidden = await read($, isHidden)

    if (e.props.hasSurvey || hidden || !measured || !filled) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    return Views.band(
      {
        ui: { Box, Text },
        columns: e.props.bodyColumns,
        glyphs: e.surface === 'terminal' ? glyphs : Glyphs.PILL_GLYPHS,
      },
      measured,
      filled,
      await next(e),
    )
  })

  if (awareness?.isOnPrompts) {
    on('prompt.submit', async ($, e, next) => {
      const note = await noteFor($, awareness, true)

      if (note === undefined) {
        return next(e)
      }

      return next({ ...e, context: [...(e.context ?? []), note] })
    })
  }

  if (awareness?.isOnToolResults) {
    on('tool.call', async ($, e, next) => {
      const result = await next(e)

      const isClaudeOwn =
        e.agentId === undefined && next.origin.plugin === 'engine'

      if (!isClaudeOwn || result.deny !== undefined) {
        return result
      }

      const note = await noteFor($, awareness, false)

      if (note === undefined) {
        return result
      }

      return { ...result, context: [...(result.context ?? []), note] }
    })
  }
}

async function glyphsFor($: EngineInterface): Promise<Glyphs.GlyphSet> {
  const term = await $.env.get('TERM').catch(() => undefined)
  const program = await $.env.get('TERM_PROGRAM').catch(() => undefined)

  return Glyphs.glyphsOf(term, program)
}

async function loadHidden($: EngineInterface): Promise<void> {
  const hidden = await $.store.get(Names.STORE_HIDDEN_KEY).then(
    stored => stored === true,
    () => knownHidden,
  )

  if (hidden === undefined) {
    return
  }

  knownHidden = hidden
  await update($, isHidden, () => hidden).catch(() => undefined)
}

async function measure(
  $: EngineInterface,
  context?: SessionContextUsage,
): Promise<void> {
  latest += 1

  const ticket = latest

  try {
    const usage = await usageOf($)
    const measured = Readings.windowOf(usage.context)
    const filled = Readings.fillOf(
      context?.tokens === undefined
        ? usage.context
        : { ...context, breakdown: usage.context.breakdown },
    )

    if (ticket === latest) {
      await update($, contextWindow, () => measured)
    }

    if (ticket === latest) {
      await update($, contextFill, () => filled)
    }
  } catch (error) {
    $.ui.log(Names.readingFailedTextOf(messageOf(error)), { to: 'debug' })
  }
}

async function usageOf($: EngineInterface): Promise<SessionUsage> {
  try {
    return await $.session.usage({ breakdown: 'summary' })
  } catch {
    return $.session.usage()
  }
}

async function follow($: EngineInterface, usage: TurnUsage): Promise<void> {
  try {
    if (!(await read($, contextWindow))) {
      await measure($)
    }

    latest += 1

    await update($, contextFill, () => ({
      tokens: Readings.tokensOf(usage),
      isEstimate: false,
      output: usage.output_tokens,
    }))
  } catch (error) {
    $.ui.log(Names.readingFailedTextOf(messageOf(error)), { to: 'debug' })
  }
}

function settle($: EngineInterface): void {
  try {
    for (const timer of settling) {
      timer.cancel()
    }

    settling = Limits.SETTLE_DELAYS_MS.map(ms =>
      $.clock.after(ms, () => void measure($)),
    )
  } catch (error) {
    $.ui.log(Names.readingFailedTextOf(messageOf(error)), { to: 'debug' })
  }
}

function recheckEvery($: EngineInterface): Timer | undefined {
  let checks = 0

  try {
    return $.clock.every(Limits.RECHECK_MS, () => {
      checks += 1

      void recheck($, checks % Limits.RECHECKS_PER_BREAKDOWN === 0)
    })
  } catch (error) {
    $.ui.log(Names.readingFailedTextOf(messageOf(error)), { to: 'debug' })

    return undefined
  }
}

async function forgetNoted($: EngineInterface): Promise<void> {
  await update($, contextNoted, () => null).catch(() => undefined)
}

async function noteFor(
  $: EngineInterface,
  awareness: Awareness.Awareness,
  isEveryTime: boolean,
): Promise<string | undefined> {
  try {
    const measured = await read($, contextWindow)
    const filled = await read($, contextFill)

    if (!measured || !filled) {
      return undefined
    }

    if (!Awareness.isActive(awareness, measured, filled)) {
      return undefined
    }

    let isNoted = false

    await update($, contextNoted, noted => {
      isNoted =
        isEveryTime || Awareness.isDue(awareness, measured, filled, noted)

      return isNoted ? Awareness.notedOf(measured, filled) : noted
    })

    return isNoted ? Awareness.noteTextOf(measured, filled) : undefined
  } catch (error) {
    $.ui.log(Names.noteFailedTextOf(messageOf(error)), { to: 'debug' })

    return undefined
  }
}

async function recheck(
  $: EngineInterface,
  hasBreakdown: boolean,
): Promise<void> {
  try {
    const { context } = hasBreakdown
      ? await usageOf($)
      : await $.session.usage()

    const measured = await read($, contextWindow)
    const filled = await read($, contextFill)

    if (!measured) {
      await loadHidden($)
    }

    if (Readings.isOutdated(context, measured, filled)) {
      await measure($)
    }
  } catch {
    return
  }
}
