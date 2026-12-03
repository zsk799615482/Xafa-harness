import { useEffect, useRef } from 'react'

/** An unshifted mid-grey centre with opposite red/green displacements along each pair of edges. */
const edgeMap = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="x"><stop stop-color="#080000"/><stop offset=".018" stop-color="#800000"/><stop offset=".982" stop-color="#800000"/><stop offset="1" stop-color="#f80000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#000800"/><stop offset=".045" stop-color="#008000"/><stop offset=".955" stop-color="#008000"/><stop offset="1" stop-color="#00f800"/></linearGradient></defs><rect width="100" height="100" fill="url(#x)"/><rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/></svg>')}`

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
    <defs><filter id="xafa-glass-edge" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage href={edgeMap} width="100%" height="100%" preserveAspectRatio="none" result="edge" />
      <feDisplacementMap in="SourceGraphic" in2="edge" scale={16} xChannelSelector="R" yChannelSelector="G" />
    </filter></defs>
  </svg>
}
