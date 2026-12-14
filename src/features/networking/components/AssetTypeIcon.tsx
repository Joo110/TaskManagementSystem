import { Cpu, HardDrive, Laptop, Monitor, Package, Printer, Router, Server, ShieldCheck, Wifi } from 'lucide-react'
import type { AssetType } from '@/shared/constants/enums'

const icons: Record<AssetType, typeof Router> = {
  Router,
  Switch: Cpu,
  Server,
  Computer: Monitor,
  Laptop,
  Printer,
  AccessPoint: Wifi,
  Firewall: ShieldCheck,
  Other: Package,
}

export const AssetTypeIcon = ({ type, className = 'size-5' }: { type: AssetType; className?: string }) => {
  const Icon = icons[type] ?? HardDrive
  return <Icon className={className} aria-hidden />
}
