const contours = {
  primary: ['M0 100V0', 'M0 0H100', 'M100 0L78 100', 'M78 100H0'],
  schedule: ['M15 88L26 0', 'M26 0H100', 'M100 0V100', 'M100 100L15 88'],
  search: ['M2 100L15 4', 'M15 4L100 15', 'M100 15V100', 'M100 100H2'],
  panel: ['M0 100V0', 'M0 0H100', 'M100 0V100', 'M100 100H0'],
} as const

const maps = Object.entries(contours).map(([name, paths]) => {
  const colors = ['#eb8080', '#80eb80', '#158080', '#801580']
  const edges = paths.map((path, index) => `<path d="${path}" stroke="${colors[index]}"/>`).join('')
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1.3"/></filter></defs><rect width="100" height="100" fill="#808080"/><g fill="none" stroke-width="5" filter="url(#soft)">${edges}</g></svg>`
  return { name, map: `data:image/svg+xml,${encodeURIComponent(image)}` }
})

export function IslandOptics() {
  return <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute', pointerEvents: 'none' }}>
    <defs>{maps.map(({ name, map }) => <filter key={name} id={`xafa-shard-${name}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage href={map} width="100%" height="100%" preserveAspectRatio="none" result="rim" />
      <feDisplacementMap in="SourceGraphic" in2="rim" scale="20" xChannelSelector="R" yChannelSelector="G" />
    </filter>)}</defs>
  </svg>
}
