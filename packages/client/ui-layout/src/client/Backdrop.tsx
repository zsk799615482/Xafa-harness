/** Login and shell backgrounds follow the same resolved palette as the frame. */
import { useEffect, useState } from 'react'
import AeroShards from '@xafa/react-bits-backgrounds/shards'
import css from './Backdrop.module.css'

const glacierDrift = {
  placement: 'right', framing: 'down-left', material: 'glass', shardColor: '#5db1f8', accentColor: '#84cff1',
  count: 3100, shardSize: 0.5, spread: 1.2, billow: 2, speed: 0.8,
  depthOfField: 0.78, glow: 0.21, grain: 0.1, dpr: 2,
  mouseInteraction: false, mouseStrength: 0, parallax: 0, markers: 'none', pulseOnClick: false, holdToGather: false,
} as const

function settings() {
  return { light: !document.body.hasAttribute('data-ds-dark-theme'), enabled: 'gpu' in navigator && document.body.dataset.lightfield !== 'off' && !window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches, still: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false }
}

/** Frame notification for selecting the static field until the GPU has painted. */
export interface BackdropProps { onStatus?: (status: 'live' | 'fallback') => void }

/**
 * Keep one shard scene behind the columns and release it when disabled.
 * @param props - frame status listener.
 * @returns the decorative background layer.
 */
export function Backdrop({ onStatus }: BackdropProps) {
  const [view, setView] = useState(settings)
  const [painted, setPainted] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const sync = () => {
      const next = settings()
      setView(next)
      if (!next.enabled) { setPainted(false); setFailed(false) }
    }
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme', 'data-lightfield'] })
    const media = ['(prefers-reduced-transparency: reduce)', '(prefers-reduced-motion: reduce)'].map(query => window.matchMedia?.(query))
    media.forEach(query => query?.addEventListener('change', sync))
    sync()
    return () => { observer.disconnect(); media.forEach(query => query?.removeEventListener('change', sync)) }
  }, [])
  const status = view.enabled && painted && !failed ? 'live' : 'fallback'
  useEffect(() => { onStatus?.(status) }, [onStatus, status])
  return <div className={css.backdrop} aria-hidden="true" data-state={status}>
    {view.enabled && !failed && <AeroShards
      {...glacierDrift}
      lightMode={view.light}
      paused={view.still}
      onReady={() => setPainted(true)}
      onError={() => setFailed(true)}
    />}
  </div>
}
