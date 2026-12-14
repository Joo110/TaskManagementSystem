export interface Role {
  id: string
  name: string
  description: string | null
  isSystemRole: boolean
  userCount: number
  permissions: string[]
}

export interface PermissionGroup {
  module: string
  permissions: string[]
}

export interface SaveRoleRequest {
  name: string
  description: string | null
  permissions: string[]
}

export interface UserAccount {
  userId: string
  employeeId: string | null
  email: string
  isActive: boolean
  emailConfirmed: boolean
  lockoutEnd: string | null
  roles: string[]
}
