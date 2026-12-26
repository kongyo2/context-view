import type { ContextViewWindow } from '../../types'
import { AUTO_WINDOW_TOKENS } from './auto-window-tokens.js'
import { RESERVE_TOKENS } from './reserve-tokens.js'
import { WIDE_WINDOW_TOKENS } from './wide-window-tokens.js'

export const AUTO_WINDOW: ContextViewWindow = {
  window: WIDE_WINDOW_TOKENS,
  limit: AUTO_WINDOW_TOKENS,
  buffer: RESERVE_TOKENS,
  isAutoCompact: true,
}
