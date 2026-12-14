import { describe, expect, it } from 'vitest'
import { resolveTransition } from '@/features/tasks/components/TaskBoard'
import type { TaskDetails } from '@/features/tasks/types'
import type { WorkTaskStatus } from '@/shared/constants/enums'

const task = (status: WorkTaskStatus, allowedActions: string[] = []) => ({ status, allowedActions }) as unknown as TaskDetails

describe('Kanban drag transitions', () => {
  it.each([
    ['ToDo', 'InProgress', 'start'],
    ['InProgress', 'ToDo', 'move-to-todo'],
    ['InProgress', 'InReview', 'submit-review'],
    ['InReview', 'Testing', 'approve-review'],
    ['InReview', 'InProgress', 'reject-review'],
    ['Testing', 'InProgress', 'reject-testing'],
    ['InProgress', 'Blocked', 'block'],
    ['Blocked', 'InProgress', 'unblock'],
    ['Completed', 'ToDo', 'reopen'],
  ] as const)('%s → %s uses %s', (from, to, action) => {
    expect(resolveTransition(task(from), to)).toBe(action)
  })

  it('completes from testing only when the backend allows a direct completion', () => {
    expect(resolveTransition(task('Testing', ['complete']), 'Completed')).toBe('complete')
    expect(resolveTransition(task('Testing', ['approve-testing']), 'Completed')).toBe('approve-testing')
  })

  it('refuses workflow shortcuts', () => {
    expect(resolveTransition(task('ToDo'), 'Completed')).toBeNull()
    expect(resolveTransition(task('ToDo'), 'Testing')).toBeNull()
    expect(resolveTransition(task('InProgress'), 'Completed')).toBeNull()
  })
})
