import { useId } from 'react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'

interface SparklineProps {
  data: Array<{ value: number }>
  color?: string
  height?: number
}

export function Sparkline({ data, color = '#6366f1', height = 40 }: SparklineProps) {
  const id = `spark-${useId()}`
  if (data.length === 0) return <div style={{ height }} className="w-full" />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive animationDuration={800} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
