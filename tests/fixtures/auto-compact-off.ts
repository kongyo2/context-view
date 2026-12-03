import type { ConfigSetInput } from 'claude-code'

import { configOf } from './config-of.js'

export const AUTO_COMPACT_OFF: ConfigSetInput = configOf(
  'autoCompact',
  false,
  true,
)
