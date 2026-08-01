import { useEffect, useRef, useState } from 'react'

/**
 * Animates a number from its previous value to `target` using
 * requestAnimationFrame with an ease-out cubic curve.
 */
export function useCountUp(target: number, duration = 1200): number {
  const [value, setValue] = useState(0)
  const previousRef = useRef(0)
  const frameRef = useRef(0)

  useEffect(() => {
    const from = previousRef.current
    if (from === target) return

    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = from + (target - from) * eased
      setValue(next)
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        previousRef.current = target
      }
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return value
}
