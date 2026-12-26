import type { TurnStepInput } from 'claude-code'

export function stepOf(agentId?: string, index = 0): TurnStepInput {
  return {
    turnId: agentId === undefined ? 't1' : 'a1',
    index,
    model: 'claude-test',
    messageCount: 1,
    ...(agentId !== undefined && { agentId }),
  }
}
