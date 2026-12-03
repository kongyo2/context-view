import type { ConfigSetInput } from 'claude-code'

import { configOf } from './config-of.js'

export const WINDOW_ROW: ConfigSetInput = configOf(
  'autoCompactWindow',
  '150000',
  'auto',
)
