import type { SessionUsage } from 'claude-code'

export function plainOf(usage: SessionUsage): SessionUsage {
  const { breakdown: _, ...context } = usage.context

  return { ...usage, context }
}
