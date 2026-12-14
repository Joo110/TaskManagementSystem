import { useMemo, type ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTranslation } from 'react-i18next'
import { usePreferences } from '@/shared/hooks/usePreferences'
import { formatNumber } from '@/shared/utils/format'

export interface ChartPalette {
  series: string[]
  grid: string
  axis: string
  surface: string
  border: string
  foreground: string
}

const readVar = (style: CSSStyleDeclaration, name: string) => style.getPropertyValue(name).trim()

const readPalette = (_theme: 'light' | 'dark'): ChartPalette => {
  const style = getComputedStyle(document.documentElement)
  return {
    series: [1, 2, 3, 4, 5, 6, 7].map((index) => readVar(style, `--chart-${index}`)),
    grid: readVar(style, '--chart-grid'),
    axis: readVar(style, '--chart-axis'),
    surface: readVar(style, '--surface'),
    border: readVar(style, '--border'),
    foreground: readVar(style, '--foreground'),
  }
}

export const useChartPalette = (): ChartPalette => {
  const theme = usePreferences((state) => state.resolvedTheme)
  return useMemo(() => readPalette(theme), [theme])
}

const ChartTooltip = ({ active, payload, label, valueFormatter }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string | number; valueFormatter?: (value: number) => string }) => {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-2xs shadow-[var(--shadow-raised)]">
      {label !== undefined && label !== '' && <p className="mb-1 font-semibold text-foreground">{label}</p>}
      {payload.map((item, index) => (
        <p key={index} className="flex items-center gap-2 text-muted">
          <span className="size-2 rounded-full" style={{ background: item.color }} />
          <span>{item.name}</span>
          <span className="num ms-auto font-semibold text-foreground">{valueFormatter ? valueFormatter(item.value ?? 0) : formatNumber(item.value ?? 0, 1)}</span>
        </p>
      ))}
    </div>
  )
}

export interface SeriesDef {
  key: string
  label: string
  color?: string
  stackId?: string
}

type ChartRow = Record<string, unknown>

interface CartesianProps {
  data: object[]
  xKey: string
  series: SeriesDef[]
  height?: number
  xFormatter?: (value: string) => string
  valueFormatter?: (value: number) => string
  layout?: 'horizontal' | 'vertical'
}

const useDirection = () => {
  const { i18n } = useTranslation()
  return i18n.dir() === 'rtl'
}

export function BarChartCard({ data, xKey, series, height = 280, xFormatter, valueFormatter, layout = 'horizontal' }: CartesianProps) {
  const rows = data as ChartRow[]
  const palette = useChartPalette()
  const rtl = useDirection()
  const vertical = layout === 'vertical'
  return (
    <div style={{ height }} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout={layout} margin={{ top: 8, right: 12, left: vertical ? 8 : -12, bottom: 0 }}>
          <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={vertical} horizontal={!vertical} />
          {vertical ? (
            <>
              <XAxis type="number" tick={{ fill: palette.axis, fontSize: 12 }} axisLine={false} tickLine={false} reversed={rtl} />
              <YAxis type="category" dataKey={xKey} width={120} tick={{ fill: palette.axis, fontSize: 12 }} axisLine={false} tickLine={false} orientation={rtl ? 'right' : 'left'} tickFormatter={xFormatter} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tick={{ fill: palette.axis, fontSize: 12 }} axisLine={{ stroke: palette.grid }} tickLine={false} reversed={rtl} tickFormatter={xFormatter} interval="preserveStartEnd" />
              <YAxis tick={{ fill: palette.axis, fontSize: 12 }} axisLine={false} tickLine={false} orientation={rtl ? 'right' : 'left'} allowDecimals={false} />
            </>
          )}
          <Tooltip cursor={{ fill: palette.grid, opacity: 0.4 }} content={<ChartTooltip valueFormatter={valueFormatter} />} labelFormatter={xFormatter as never} />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: palette.axis }} />}
          {series.map((item, index) => (
            <Bar key={item.key} dataKey={item.key} name={item.label} fill={item.color ?? palette.series[index % palette.series.length]} radius={item.stackId ? 0 : vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]} stackId={item.stackId} maxBarSize={36} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LineChartCard({ data, xKey, series, height = 280, xFormatter, valueFormatter }: CartesianProps) {
  const rows = data as ChartRow[]
  const palette = useChartPalette()
  const rtl = useDirection()
  return (
    <div style={{ height }} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fill: palette.axis, fontSize: 12 }} axisLine={{ stroke: palette.grid }} tickLine={false} reversed={rtl} tickFormatter={xFormatter} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={{ fill: palette.axis, fontSize: 12 }} axisLine={false} tickLine={false} orientation={rtl ? 'right' : 'left'} allowDecimals={false} />
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} labelFormatter={xFormatter as never} />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: palette.axis }} />}
          {series.map((item, index) => (
            <Line key={item.key} type="monotone" dataKey={item.key} name={item.label} stroke={item.color ?? palette.series[index % palette.series.length]} strokeWidth={2.25} dot={false} activeDot={{ r: 4 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export interface DonutDatum {
  key: string
  label: string
  value: number
  color?: string
}

export const DonutChart = ({ data, height = 240, centerLabel, centerValue }: { data: DonutDatum[]; height?: number; centerLabel?: ReactNode; centerValue?: ReactNode }) => {
  const palette = useChartPalette()
  const visible = data.filter((item) => item.value > 0)
  return (
    <div className="@container">
    <div className="flex flex-col items-center gap-4 @sm:flex-row">
      <div className="relative w-full max-w-[200px] shrink-0" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={visible} dataKey="value" nameKey="label" innerRadius="64%" outerRadius="92%" paddingAngle={visible.length > 1 ? 2 : 0} stroke={palette.surface} strokeWidth={2}>
              {visible.map((item, index) => (
                <Cell key={item.key} fill={item.color ?? palette.series[index % palette.series.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {(centerValue !== undefined || centerLabel) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="num text-2xl font-bold">{centerValue}</span>
            <span className="text-2xs text-muted">{centerLabel}</span>
          </div>
        )}
      </div>
      <ul className="grid w-full min-w-0 gap-2 text-sm">
        {data.map((item, index) => (
          <li key={item.key} className="flex items-center gap-2.5">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: item.color ?? palette.series[index % palette.series.length] }} />
            <span className="flex-1 truncate text-muted">{item.label}</span>
            <span className="num font-semibold">{formatNumber(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
    </div>
  )
}
