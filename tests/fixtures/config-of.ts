import type { ConfigSetInput, ConfigValue } from 'claude-code'

export const configOf = (
  key: string,
  value: ConfigValue,
  previous: ConfigValue,
): ConfigSetInput => ({
  key,
  value,
  previous,
  provider: { plugin: 'engine', tier: 'core' },
  origin: { kind: 'composer' },
})
