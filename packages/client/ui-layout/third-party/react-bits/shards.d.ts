import type { ComponentType } from 'react'

declare const AeroShards: ComponentType<{
  shardColor: string
  accentColor: string
  placement: 'right'
  framing?: 'down-left'
  material: 'glass'
  count: number
  spread: number
  speed: number
  glow: number
  mouseStrength: number
  billow: number
  shardSize: number
  depthOfField: number
  grain: number
  parallax: number
  lightMode: boolean
  markers: 'none'
  pulseOnClick: false
  holdToGather: false
  paused: boolean
  mouseInteraction: boolean
  dpr: number
  onReady: () => void
  onError: (error: Error) => void
}>
export default AeroShards
