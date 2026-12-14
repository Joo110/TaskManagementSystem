import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/services/apiError'
import { describeError } from '@/shared/services/errorMessages'
import { toast } from '@/shared/services/toast'

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError
    mutationMeta: { silent?: boolean; successMessage?: string }
    queryMeta: { silent?: boolean }
  }
}

const shouldRetry = (failureCount: number, error: ApiError) => {
  if (['validation', 'unauthorized', 'forbidden', 'notFound', 'conflict', 'business', 'canceled'].includes(error.kind)) return false
  return failureCount < 2
}

export const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.meta?.silent || error.kind === 'canceled' || error.kind === 'unauthorized') return
        if (query.state.data !== undefined) {
          const { title, description } = describeError(error)
          toast.error(title, description)
        }
      },
    }),
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => {
        if (mutation.meta?.successMessage) toast.success(mutation.meta.successMessage)
      },
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent || error.kind === 'canceled') return
        const { title, description } = describeError(error)
        toast.error(title, description)
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: { retry: false },
    },
  })

export const queryClient = createQueryClient()
