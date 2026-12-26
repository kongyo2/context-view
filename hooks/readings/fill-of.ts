import type { SessionContextUsage } from 'claude-code'

import type { ContextViewFill } from '../../types'

export function fillOf(context: SessionContextUsage): ContextViewFill | null {
  if (context.tokens !== undefined) {
    return {
      tokens: context.tokens,
      isEstimate: false,
      output: context.breakdown?.apiUsage?.output_tokens ?? 0,
    }
  }

  const estimate = context.breakdown?.totalTokens

  if (estimate === undefined || estimate <= 0) {
    return null
  }

  return {
    tokens: estimate,
    isEstimate: true,
  }
}
