import type { ContextViewWindow } from '../../types'

export function isSameWindow(
  one: ContextViewWindow,
  other: ContextViewWindow,
): boolean {
  return (
    one.window === other.window &&
    one.limit === other.limit &&
    one.buffer === other.buffer &&
    one.isAutoCompact === other.isAutoCompact
  )
}
