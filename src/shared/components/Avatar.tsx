import { cn } from '@/shared/utils/cn'
import { initials } from '@/shared/utils/format'
import { useAttachmentObjectUrl } from '@/shared/hooks/useAttachmentObjectUrl'

const palette = [
  'bg-[#e0e7ff] text-[#3730a3] dark:bg-[#2b3170] dark:text-[#c7ccff]',
  'bg-[#ccfbf1] text-[#0f766e] dark:bg-[#123c39] dark:text-[#99f6e4]',
  'bg-[#dbeafe] text-[#1d4ed8] dark:bg-[#172f57] dark:text-[#bfdbfe]',
  'bg-[#fef3c7] text-[#92400e] dark:bg-[#43320f] dark:text-[#fde68a]',
  'bg-[#fce7f3] text-[#9d174d] dark:bg-[#4a1a33] dark:text-[#fbcfe8]',
  'bg-[#dcfce7] text-[#166534] dark:bg-[#173a24] dark:text-[#bbf7d0]',
]

const hash = (value: string) => [...value].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7)

const sizes = { xs: 'size-6 text-[0.625rem]', sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg', xl: 'size-20 text-2xl' }

export interface AvatarProps {
  name: string | null | undefined
  fileId?: string | null
  size?: keyof typeof sizes
  className?: string
}

export const Avatar = ({ name, fileId, size = 'md', className }: AvatarProps) => {
  const imageUrl = useAttachmentObjectUrl(fileId ?? null)
  const label = name ?? ''
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold', sizes[size], !imageUrl && palette[hash(label) % palette.length], className)}
      title={label}
    >
      {imageUrl ? <img src={imageUrl} alt={label} className="size-full object-cover" /> : <span aria-hidden>{initials(label)}</span>}
    </span>
  )
}

export const AvatarWithName = ({ name, subtitle, fileId, size = 'sm' }: { name: string | null | undefined; subtitle?: string | null; fileId?: string | null; size?: AvatarProps['size'] }) => (
  <span className="flex min-w-0 items-center gap-2.5">
    <Avatar name={name} fileId={fileId} size={size} />
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-sm font-medium text-foreground">{name ?? '—'}</span>
      {subtitle && <span className="truncate text-2xs text-muted">{subtitle}</span>}
    </span>
  </span>
)
