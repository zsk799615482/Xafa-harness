import { useEffect, useRef } from 'react'

/** An unshifted mid-grey centre with opposite red/green displacements along each pair of edges. */
function edgeMap(horizontalPercent: number, verticalPercent: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="x"><stop stop-color="#080000"/><stop offset="${horizontalPercent}%" stop-color="#800000"/><stop offset="${100 - horizontalPercent}%" stop-color="#800000"/><stop offset="1" stop-color="#f80000"/></linearGradient>
      <linearGradient id="y" x2="0" y2="1"><stop stop-color="#000800"/><stop offset="${verticalPercent}%" stop-color="#008000"/><stop offset="${100 - verticalPercent}%" stop-color="#008000"/><stop offset="1" stop-color="#00f800"/></linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#x)"/><rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const edges = [
  { id: 'xafa-glass-edge', map: edgeMap(1.8, 4.5), scale: 16 },
  { id: 'xafa-sidebar-edge', map: edgeMap(8, 7), scale: 32 },
]

/**
 * Shared displacement filter for fixed glass edges, without filtering text or controls.
 * @returns document-local SVG filter definitions.
 */
export function LiquidEdge() {
  const filter = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const body = filter.current?.ownerDocument.body
    if (!body) return
    body.dataset.xafaLiquidEdge = ''
    return () => { delete body.dataset.xafaLiquidEdge }
  }, [])
  return <svg ref={filter} width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <defs>{edges.map(({ id, map, scale }) => (
      <filter key={id} id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={map} width="100%" height="100%" preserveAspectRatio="none" result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}</defs>
  </svg>
}
