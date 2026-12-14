import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { tasksService, type WorkflowCommand } from '@/features/tasks/services/tasksService'
import type { CreateTaskRequest, TaskDetails, TaskQuery, UpdateTaskRequest } from '@/features/tasks/types'
import type { PageRequest } from '@/shared/types/api'
import { toast } from '@/shared/services/toast'

export const taskKeys = {
  all: ['tasks'] as const,
  list: (query: TaskQuery) => ['tasks', 'list', query] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['tasks', 'detail', id, part, args] as const,
}

export const useTaskList = (query: TaskQuery, enabled = true) =>
  useQuery({ queryKey: taskKeys.list(query), queryFn: ({ signal }) => tasksService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useTask = (id: string | undefined) => useQuery({ queryKey: taskKeys.detail(id ?? ''), queryFn: ({ signal }) => tasksService.get(id ?? '', signal), enabled: Boolean(id) })
export const useTaskHistory = (id: string, page: PageRequest, enabled = true) =>
  useQuery({ queryKey: taskKeys.sub(id, 'history', page), queryFn: ({ signal }) => tasksService.history(id, page, signal), enabled, placeholderData: keepPreviousData })
export const useTaskComments = (id: string, page: PageRequest) =>
  useQuery({ queryKey: taskKeys.sub(id, 'comments', page), queryFn: ({ signal }) => tasksService.comments(id, page, signal), placeholderData: keepPreviousData })
export const useTaskTimeSummary = (id: string, enabled = true) => useQuery({ queryKey: taskKeys.sub(id, 'time'), queryFn: ({ signal }) => tasksService.timeSummary(id, signal), enabled })

const useTaskInvalidation = () => {
  const queryClient = useQueryClient()
  return (task?: TaskDetails) => {
    if (task) queryClient.setQueryData(taskKeys.detail(task.id), task)
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ['tasks'], refetchType: 'active' }),
      queryClient.invalidateQueries({ queryKey: ['projects'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }
}

export const useSaveTask = (id?: string) => {
  const invalidate = useTaskInvalidation()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: CreateTaskRequest | UpdateTaskRequest) => (id ? tasksService.update(id, request as UpdateTaskRequest) : tasksService.create(request as CreateTaskRequest)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (task) => invalidate(task),
  })
}

export const useTaskWorkflow = () => {
  const invalidate = useTaskInvalidation()
  const { t } = useTranslation('tasks')
  return useMutation({
    mutationFn: ({ id, command }: { id: string; command: WorkflowCommand }) => tasksService.workflow(id, command),
    onSuccess: (task, { command }) => {
      toast.success(t(`workflow.success.${command.action}`))
      return invalidate(task)
    },
  })
}

export const useTaskAssignment = (id: string) => {
  const invalidate = useTaskInvalidation()
  const { t } = useTranslation('tasks')
  return {
    assign: useMutation({ mutationFn: (assigneeId: string | null) => tasksService.assign(id, assigneeId), meta: { successMessage: t('messages.assigned') }, onSuccess: (task) => invalidate(task) }),
    assignTeam: useMutation({ mutationFn: (teamId: string | null) => tasksService.assignTeam(id, teamId), meta: { successMessage: t('messages.teamAssigned') }, onSuccess: (task) => invalidate(task) }),
    archive: useMutation({ mutationFn: () => tasksService.archive(id), meta: { successMessage: t('messages.archived') }, onSuccess: () => invalidate() }),
  }
}

export const useTaskDependencies = (id: string) => {
  const invalidate = useTaskInvalidation()
  const { t } = useTranslation('tasks')
  return {
    add: useMutation({ mutationFn: (dependsOnTaskId: string) => tasksService.addDependency(id, dependsOnTaskId), meta: { successMessage: t('messages.dependencyAdded') }, onSuccess: () => invalidate() }),
    remove: useMutation({ mutationFn: (dependsOnTaskId: string) => tasksService.removeDependency(id, dependsOnTaskId), meta: { successMessage: t('messages.dependencyRemoved') }, onSuccess: () => invalidate() }),
  }
}

export const useTaskCommentActions = (id: string) => {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['tasks', 'detail', id] })
  return {
    add: useMutation({ mutationFn: ({ content, mentions }: { content: string; mentions: string[] }) => tasksService.addComment(id, content, mentions), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ commentId, content }: { commentId: string; content: string }) => tasksService.updateComment(id, commentId, content), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (commentId: string) => tasksService.deleteComment(id, commentId), onSuccess: invalidate }),
  }
}
