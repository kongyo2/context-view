import type { ContextViewFill } from '../../types'

export const fillAt = (
  tokens: number,
  isEstimate = false,
): ContextViewFill => ({
  tokens,
  isEstimate,
})
