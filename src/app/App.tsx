import { RouterProvider } from 'react-router'
import { router } from '@/app/router/router'
import { AppProviders } from '@/app/providers/AppProviders'

export const App = () => (
  <AppProviders>
    <RouterProvider router={router} />
  </AppProviders>
)
