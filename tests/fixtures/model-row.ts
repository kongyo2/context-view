import type { ConfigSetInput } from 'claude-code'

import { configOf } from './config-of.js'

export const MODEL_ROW: ConfigSetInput = configOf(
  'model',
  'claude-test-wide',
  'claude-test',
)
