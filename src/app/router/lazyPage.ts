import type { ComponentType } from 'react'

export const lazyPage = (load: () => Promise<{ default: ComponentType }>) => async () => {
  const module = await load()
  return { Component: module.default }
}
