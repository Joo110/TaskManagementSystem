const routes: Record<string, (id: string) => string> = {
  WorkTask: (id) => `/tasks/${id}`,
  Project: (id) => `/projects/${id}`,
  Meeting: (id) => `/meetings/${id}`,
  SupportTicket: (id) => `/support/${id}`,
  LeaveRequest: (id) => `/leave-requests/${id}`,
  Timesheet: () => `/time?tab=timesheets`,
  Employee: (id) => `/employees/${id}`,
  ItAsset: (id) => `/assets/${id}`,
  Client: (id) => `/clients/${id}`,
  Department: (id) => `/departments/${id}`,
  Team: (id) => `/teams/${id}`,
  CodeRepository: (id) => `/repositories/${id}`,
}

export const entityRoute = (entityType: string | null | undefined, entityId: string | null | undefined): string | null => {
  if (!entityType || !entityId) return null
  const build = routes[entityType]
  return build ? build(entityId) : null
}
