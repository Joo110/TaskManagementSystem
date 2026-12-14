import { useTranslation } from 'react-i18next'

export const splitPermission = (permission: string) => {
  const [module, action] = permission.split('.')
  return { module, action: action ?? permission }
}

export const usePermissionText = () => {
  const { t } = useTranslation('permissions')
  return {
    module: (module: string) => t(`modules.${module}`, { defaultValue: module }),
    action: (permission: string) => t(`actions.${permission}`, { defaultValue: splitPermission(permission).action }),
    description: (permission: string) => t(`descriptions.${permission}`, { defaultValue: '' }),
  }
}
