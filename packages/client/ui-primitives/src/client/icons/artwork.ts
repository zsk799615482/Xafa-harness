/** XAFA product artwork and the independently replaceable symbols published by ui-theme. */

/** Default non-scaling stroke width, in CSS pixels. */
export const ICON_REGULAR_STROKE = 1.5

/** The emphasized theme slot uses the same fine stroke in XAFA. */
export const ICON_MEDIUM_STROKE = ICON_REGULAR_STROKE

/** Shield contour shared by permission and browser indicators. */
export const SHIELD_OUTLINE_PATH = 'M8 1.8 13.6 4v3.6c0 3.1-2.2 5.2-5.6 6.8-3.4-1.6-5.6-3.7-5.6-6.8V4Z'

interface IconArtwork {
  size: number
  aspect?: readonly [number, number]
  viewBox: string
  path: string
  svg: (strokeWidth: number) => string
}

function line(path: string, size = 16, aspect?: readonly [number, number]): IconArtwork {
  const viewBox = `0 0 ${aspect?.join(' ') ?? '16 16'}`
  return {
    size, ...(aspect && { aspect }), viewBox, path,
    svg: strokeWidth => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${strokeWidth}"><path vector-effect="non-scaling-stroke" d="${path}"/></svg>`,
  }
}

const ring = 'M8 1.8a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Z'
const page = 'M3.6 2h5.7l3.3 3.3V13a1 1 0 0 1-1 1H4.4a1 1 0 0 1-1-1V3a1 1 0 0 1 .2-1ZM9 2.5v3.2h3.1'
const thumbUp = 'M2 7h2.5v6H2ZM4.5 8l3.4-5.3c.4-.6 1.4-.4 1.4.4v3.2h3.2c.8 0 1.4.7 1.2 1.5l-1 4.5c-.1.6-.6 1-1.2 1H7.3l-2.8-1'
const thumbDown = 'M2 3h2.5v6H2ZM4.5 8l3.4 5.3c.4.6 1.4.4 1.4-.4V9.7h3.2c.8 0 1.4-.7 1.2-1.5l-1-4.5c-.1-.6-.6-1-1.2-1H7.3l-2.8 1'
const archive = 'M2 2.7h12v3H2ZM3.1 6v6.5a.9.9 0 0 0 .9.9h8a.9.9 0 0 0 .9-.9V6'
const pin = 'M6.3 2.5h5.6l-1 1.5v3.4l1.6 2.5H5.6l1.7-2.5V4ZM9 10v3.8'

/** Original line drawings keyed by stable glyph name. */
export const ICON_ARTWORK = {
  'mail-unread-outline': line('M12 5.6 8 8.6 2.1 4.3M9 3.3H3.2A1.2 1.2 0 0 0 2 4.5v6.9a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2V8M12.7 1.6a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z'),
  'mail-read-outline': line('M2 6.3 7.3 2.4q.7-.5 1.4 0L14 6.3v6q0 1-1 1H3q-1 0-1-1ZM2.4 6.5l5.6 4 5.6-4'),
  'remote-connection-outline': line('M7.8 10.3H2.7q-.9 0-.9-.9V3.7q0-.9.9-.9h9q.9 0 .9.9v2M5.5 13h2M6.5 10.5V13M10 9.6l1.2-1.2a1.7 1.7 0 0 1 2.4 2.4l-1.3 1.3M12 11l-1.4 1.5a1.7 1.7 0 0 1-2.4-2.4'),
  'layers-outline': line('M1.8 5.4 8 2.1l6.2 3.3L8 8.7ZM2.1 8.5 8 11.6l5.9-3.1M2.1 11.4 8 14.3l5.9-2.9'),
  'save-outline': line('M3 2.2h8.2l2.6 2.6v8.1q0 .9-.9.9H3.1q-.9 0-.9-.9V3.1q0-.9.8-.9ZM5 2.5v3.2h5.3V2.5M5 13.4V9h6v4.4'),
  'new-chat-outline': line('M8.7 2.6H4q-1.8 0-1.8 1.8v5.2q0 1.6 1.6 1.6h.7v2.2l3.2-2.2h3q1.8 0 1.8-1.8V7.8M11.7 1.8v4.4M9.5 4h4.4'),
  'search-outline': line('M7 2a4.8 4.8 0 1 0 0 9.6A4.8 4.8 0 0 0 7 2ZM10.6 10.6l3.3 3.3'),
  'eye-outline': line('M1.4 8q2.8-4.6 6.6-4.6T14.6 8q-2.8 4.6-6.6 4.6T1.4 8ZM8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'),
  'eye-off-outline': line('M2 2l12 12M6.8 3.5q4.6-.8 7.8 4.5-.7 1.2-1.7 2.2M3.5 5.5 1.4 8q3 4.7 6.6 4.7 1.4 0 2.7-.6M6.3 7.1a2.1 2.1 0 0 0 2.6 2.6'),
  'globe-outline': line(`${ring}M2.1 8h11.8M8 2.1C4.2 5.8 4.2 10.2 8 13.9c3.8-3.7 3.8-8.1 0-11.8Z`, 14),
  'settings-outline': line('M6.9 2h2.2l.5 1.7 1.2.7 1.8-.3 1 1.9-1.3 1.4v1.3l1.3 1.3-1 1.9-1.8-.3-1.2.7-.5 1.7H6.9l-.5-1.7-1.2-.7-1.8.3-1-1.9 1.3-1.3V7.4L2.4 6l1-1.9 1.8.3 1.2-.7ZM8 5.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z'),
  'panel-left-outline': line('M3.2 2.8h9.6Q14 2.8 14 4v8q0 1.2-1.2 1.2H3.2Q2 13.2 2 12V4q0-1.2 1.2-1.2ZM6 3v10M3.8 5.4h.1'),
  'ellipsis-outline': line('M3.5 7.9v.2M8 7.9v.2M12.5 7.9v.2'),
  'plus-outline': line('M8 3v10M3 8h10'),
  'check-outline': line('M2.6 8.2 6.1 11.7 13.4 4.5'),
  'branch-outline': line('M4.4 1.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM4.4 11.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM11.6 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM4.4 5v6m.2-1.6c4.8 0 7-1 7-3.4'),
  'chevron-down-outline': line('M3.2 5.8 8 10.3l4.8-4.5', 14),
  'chevron-left-outline': line('M10.3 3.2 5.8 8l4.5 4.8', 14),
  'chevron-right-outline': line('M5.7 3.2 10.2 8l-4.5 4.8', 14),
  'triangle-right-fill': line('M5.3 3.4 11.7 8l-6.4 4.6Z', 14),
  'chevron-up-outline': line('M3.2 10.2 8 5.7l4.8 4.5', 14),
  'close-outline': line('M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4'),
  'close-fill': line('M4.8 4.8l6.4 6.4M11.2 4.8l-6.4 6.4', 14),
  'close-circle-fill': line(`${ring}M5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2`),
  'copy-outline': line('M5.6 5.9q0-.9.9-.9h6.2q.9 0 .9.9v7q0 .9-.9.9H6.5q-.9 0-.9-.9ZM3.7 10.6h-.8q-.9 0-.9-.9V2.9q0-.9.9-.9H9q.9 0 .9.9v.6'),
  'refresh-outline': line('M13.4 5.9A5.7 5.7 0 1 0 13.3 10M13.5 2.6v3.7H9.8'),
  'like-outline': line(thumbUp),
  'like-fill': line(`${thumbUp}M7.4 10.3l1.2 1.1 2.2-2.5`),
  'dislike-outline': line(thumbDown),
  'dislike-fill': line(`${thumbDown}M7.4 5.7l1.2 1.1 2.2-2.5`),
  'share-outline': line('M7.9 9.6V1.8M5 4.7l2.9-2.9 2.9 2.9M4.5 6.8H3q-.8 0-.8.8v5.3q0 .9.9.9h9.8q.9 0 .9-.9V7.6q0-.8-.8-.8h-1.5'),
  'deliver-doc': line(`${page}M5.6 10.3l1.3 1.3 2.6-2.8`),
  'edit-outline': line('M2.5 13.5l1-3.9 7.3-7.3q.8-.8 1.6 0l1.3 1.3q.8.8 0 1.6l-7.3 7.3ZM9.8 3.8l2.5 2.5'),
  'think-outline': line('M6.2 12h4M6.8 14h2.8M5.9 10.2c0-1.6-2.4-2.1-2.4-4.6a4.5 4.5 0 0 1 9 0c0 2.5-2.4 3.1-2.4 4.6M6.8 6.1 8 7.3l1.2-1.2'),
  'agent-preset-outline': line('M3.4 4.8h9.2q1.2 0 1.2 1.2v5.9q0 1.2-1.2 1.2H3.4q-1.2 0-1.2-1.2V6q0-1.2 1.2-1.2ZM8 2v2.5M5.5 7.8v1M10.5 7.8v1M6.4 10.9h3.2'),
  'hub-outline': line('M8 1.5l1.7 1.7L8 4.9 6.3 3.2ZM3.2 10.5l1.8 1.8-1.8 1.8-1.8-1.8ZM12.8 10.5l1.8 1.8-1.8 1.8-1.8-1.8ZM8 5v3m0 0-3.5 3M8 8l3.5 3'),
  'browse-outline': line('M3.2 2h9.6v12H3.2ZM5.8 5.5h4.4M5.8 8.4h4.4M5.8 11h2.3'),
  'context-injection-outline': line('M7 3h5.7q1 0 1 1v8q0 1-1 1H7M1.8 8h7m-2.7-2.8L8.9 8l-2.8 2.8'),
  'link-outline': line('M6.4 5.5l2.4-2.4a3 3 0 0 1 4.2 4.2l-2.4 2.4M9.5 10.6l-2.3 2.3A3 3 0 0 1 3 8.7l2.3-2.3M5.8 10.2l4.4-4.4'),
  'right-up-outline': line('M3.4 12.6l9.2-9.2M6.2 3.4h6.4v6.4'),
  'enhance-outline': line('M2.2 12.3 9 5.5l1.8 1.8L4 14.1ZM7.6 6.9l1.8 1.8M12 1.8l.5 1.6 1.7.6-1.7.6-.5 1.6-.6-1.6L9.8 4l1.6-.6ZM4.2 2.4v2.4M3 3.6h2.4'),
  'trash-outline': line('M2.4 4.1h11.2M6 4.1V2.2h4v1.9M4 4.5l.5 8.2q0 1 .9 1h5.2q.9 0 1-1l.4-8.2M6.7 6.8v4.2M9.3 6.8v4.2'),
  'warning-outline': line(`${ring}M8 4.8v3.7m0 2.7v.1`),
  'check-circle-fill': line('M13.6 5.3a6.1 6.1 0 1 1-3.5-3.1M5.1 7.9l2.3 2.4 6.3-6.6'),
  'warning-triangle-outline': line('M7.1 2.8q.9-1.6 1.8 0l5.1 9.3q.8 1.4-.8 1.4H2.8q-1.6 0-.8-1.4ZM8 6v3m0 2v.1'),
  'user-outline': line('M8 2.1a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4ZM2.7 13.4c.4-2.7 2.4-4.1 5.3-4.1s4.9 1.4 5.3 4.1'),
  'users-outline': line('M6.3 2.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8ZM1.8 13c.2-2.5 1.9-3.7 4.5-3.7s4.3 1.2 4.5 3.7M10.6 3.1a2.3 2.3 0 0 1 .1 4.3M12 9.5q2 1 2.2 3.5'),
  'paper-plane-outline': line('M1.9 7.3 14 2.1l-4 12-2.6-4.6ZM7.4 9.5l4.1-4.4', 14),
  'stop-fill': line('M4.8 3.3h6.4q1.5 0 1.5 1.5v6.4q0 1.5-1.5 1.5H4.8q-1.5 0-1.5-1.5V4.8q0-1.5 1.5-1.5Z'),
  'paperclip-outline': line('M6.1 9.1l4.7-4.7a1.6 1.6 0 0 1 2.3 2.3l-6.2 6.2a2.9 2.9 0 0 1-4.1-4.1l6-6a2 2 0 0 1 1-.6'),
  'loading-outline': line('M8 1.8 14 12.8H2ZM8 1.8v7.3M2 12.8l6-3.7 6 3.7'),
  'download-outline': line('M8 1.9v7.6M5.2 6.9 8 9.7l2.8-2.8M2.3 10.4v2q0 1.1 1.1 1.1h9.2q1.1 0 1.1-1.1v-2'),
  'upload-outline': line('M8 9.7V2.1M5.2 4.9 8 2.1l2.8 2.8M2.3 10.6v1.8q0 1.1 1.1 1.1h9.2q1.1 0 1.1-1.1v-1.8'),
  'play-outline': line('M4 2.7q0-.7.7-.3l8.5 5.1q.7.5 0 1l-8.5 5.1q-.7.4-.7-.4Z'),
  'pause-outline': line('M4.4 3h1.8v10H4.4ZM9.8 3h1.8v10H9.8Z'),
  'speaker-outline': line('M2 6.2h2.5l3.8-3.6v10.8l-3.8-3.6H2ZM10.6 5.5a4 4 0 0 1 0 5M12.5 3.6a6.7 6.7 0 0 1 0 8.8'),
  'fullscreen-outline': line('M2.5 6.2V2.5h3.7M9.8 2.5h3.7v3.7M13.5 9.8v3.7H9.8M6.2 13.5H2.5V9.8'),
  'code-outline': line('M2.2 3h11.6v10H2.2ZM4.7 6.4 6.5 8l-1.8 1.6M8.4 10h2.8'),
  'cordis-plugin-outline': line('M2.2 5.7h3V4.4a1.6 1.6 0 1 1 3.2 0v1.3h3v2.6h1a1.6 1.6 0 1 1 0 3.2h-1V14H2.2Z', 14),
  'api-outline': line('M3.5 2.2h4.8M3.5 2.2v3.1m1.7 0h5.6M8 5.6v4.2M3.3 13.6v-3.4h9.4v3.4M6.7 13.6h2.6', 14),
  'personalization-outline': line('M8.3 2a6.1 6.1 0 1 0 .4 12.1q1.3-.3.6-1.7c-.8-1.7.2-2.5 2.2-2.3C15.7 10.7 15.2 2 8.3 2ZM4.6 7v.1M6.9 4.8v.1M10.6 5.3v.1'),
  'project-add-outline': line('M7.1 12.9H2.9q-.9 0-.9-.9V3.9q0-.9.9-.9h3l2 2h5.2q.9 0 .9.9v1.3M11.5 8.9v5M9 11.4h5'),
  'folder-open-outline': line('M2 11.7V4q0-1 .9-1h3.4l1.8 1.7h4.8q1 0 1 1v.8M2.2 12.9l1.9-5.2H14l-1.6 5.2Z'),
  'folder-open': line('M2 10.3V4.1q0-.9.9-.9h3.3L8 4.8h4.3M1.8 12.8l2.3-5.6h10.5l-2.2 5.6ZM5.2 10h4.9'),
  'folder-close': line('M1.9 4q0-.9.9-.9h3.3l1.8 1.8h5.3q.9 0 .9.9v6q0 1.1-1.1 1.1H3q-1.1 0-1.1-1.1ZM2.1 6.9h5'),
  'tree-corner': line('M1.4 1.3v4.5q0 1.6 1.6 1.6h3.6', 10, [8, 10]),
  'light-outline': line('M8 4.9a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2ZM8 1.3v1.3m0 10.8v1.3M1.3 8h1.3m10.8 0h1.3M3.1 3.1l.9.9m8 8 .9.9M3.1 12.9l.9-.9m8-8 .9-.9'),
  'dark-outline': line('M12.9 10.4a5.1 5.1 0 0 1-6.7-7.6A5.9 5.9 0 1 0 13.7 10ZM11.9 2.1v2.4m-1.2-1.2h2.4'),
  'followsystem-outline': line('M3.2 2.7h9.6q1.1 0 1.1 1.1v6.3q0 1.1-1.1 1.1H3.2q-1.1 0-1.1-1.1V3.8q0-1.1 1.1-1.1ZM8 11.2v2.3M5.4 13.6h5.2'),
  'data-outline': line('M2.3 2.3v11.4h11.4M5.3 10V7.3M8.6 10V4.2M11.9 10V6'),
  'database-outline': line('M13.4 4.1c0 1.3-2.4 2.2-5.4 2.2s-5.4-.9-5.4-2.2S5 1.9 8 1.9s5.4.9 5.4 2.2ZM2.6 4.2v7.5c0 1.3 2.4 2.3 5.4 2.3s5.4-1 5.4-2.3V4.2M2.8 8c.3 1.2 2.5 2 5.2 2s4.9-.8 5.2-2'),
  'clock-outline': line(`${ring}M8 4.3v3.9l2.7 1.6`),
  'gauge-outline': line('M3.3 12.7a6.1 6.1 0 1 1 9.4 0M5.4 12.8h5.2M8 9l3.2-3.7M3.9 7.7l.9.1M7.5 4v.8'),
  'send-outline': line('M8 13.7V2.4M3.4 7 8 2.4 12.6 7', 14),
  'queue-outline': line('M3.5 2.5h9q1.5 0 1.5 1.5v6q0 1.5-1.5 1.5H7l-3.6 2.2v-2.2H3q-1 0-1-1.3V4q0-1.5 1.5-1.5ZM5.1 5.9h5.8M5.1 8.6h3.5', 14),
  'checklist-outline': line('M1.7 4.7l1.2 1.2 2.4-2.6M7.3 4.8H14M2.2 10.5h2.6v2.6H2.2ZM7.3 11.8H14', 14),
  'list-pen-outline': line('M7.8 13.6h-4q-1 0-1-1V3.4q0-1 1-1h7.4q1 0 1 1v2M5.3 5.7h4.3M5.3 8.6h2.2M8.5 13.7l.5-2.4 3.9-4 1.7 1.6-3.9 4.1Z'),
  'files-diff-outline': line('M5.9 3V2h7.9v8.2h-1.5M2.3 5h8v9h-8ZM4.6 8.1h3.4M6.3 6.5v3.2M4.6 11.8h3.4'),
  'goal-outline': line('M13.5 7.6a5.7 5.7 0 1 1-5.1-5.3M10.6 8a2.8 2.8 0 1 1-2.7-2.7M8.1 8.1l4.3-4.3M11.3 1.6v3.2h3.2'),
  sparkle: line('M6.7 3.2l1.4 3.9L12 8.5l-3.9 1.4-1.4 3.9-1.5-3.9L1.4 8.5l3.8-1.4ZM12.1 1.9v2.8m-1.4-1.4h2.8'),
  'inspect-outline': line('M4.7 4.7 1.8 8l2.9 3.3M11.3 4.7 14.2 8l-2.9 3.3M9.2 3.3l-2.4 9.4', 12),
  'skill-outline': line('M8 13.6H3V2.4h9.4v4.4M5.5 5.7h4.1M5.5 8.6h2M11.7 8.4l.8 2.1 2 .8-2 .8-.8 2.1-.8-2.1-2-.8 2-.8Z'),
  'question-outline': line(`${ring}M6.1 6a2 2 0 0 1 4 .2c0 1.5-2.1 1.5-2.1 3m0 2v.1`, 14),
  'info-outline': line(`${ring}M7.2 7.4H8v3.8m-.9 0H9M8 4.6v.1`, 14),
  'plugin-pinwheel-outline': line('M7.8 7.5C5.8 5.7 5.9 3 8.2 1.6c2 1.7 2.1 3.9.5 5.7M8.5 7.9c1.9-2 4.6-1.9 5.9.5-1.6 2.1-3.9 2.1-5.7.5M8.1 8.6c2 1.9 1.9 4.5-.5 5.8-2-1.6-2.1-3.8-.5-5.6M7.4 8.1c-1.9 2-4.5 1.9-5.8-.4 1.6-2.1 3.8-2.2 5.6-.6'),
  'alarm-clock-outline': line('M8 3.2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM8 5.5v2.8l2 1.2M1.8 4.3l2.6-2.5M11.6 1.8l2.6 2.5M4.4 12.1l-1.2 1.8m8.4-1.8 1.2 1.8'),
  'archive-outline': line(`${archive}M6.3 8.4h3.4`, 20),
  'wrap-lines-outline': line('M2 3.5h12M2 7.5h9.4a2.1 2.1 0 0 1 0 4.2H8.1M9.6 10.1l-1.7 1.6 1.7 1.6M2 11.7h3'),
  'nowrap-fill': line('M2.2 3.6h9.4M2.2 8h11.6M11.4 5.7 13.8 8l-2.4 2.3M2.2 12.4h5.7'),
  'wrap-fill': line('M2.3 3.4h8.3q3.1 0 3.1 3t-3.1 3H6M8 7.4l-2.2 2L8 11.6M2.3 13h2.9'),
  'compare-split-outline': line('M2.1 3h11.8v10H2.1ZM8 3.2v9.6M4 6h1.8M10.2 9.8H12'),
  'plan-outline': line('M2.7 2.8h10.6v10.4H2.7ZM5 5.6h1.3v1.3H5ZM8.2 6.3H11M5.2 10h5.6', 14),
  'compact-outline': line('M2.3 2h11.4M2.3 14h11.4M8 3.9v3m-1.8-1.6L8 7.1l1.8-1.8M8 12.1v-3m-1.8 1.6L8 8.9l1.8 1.8'),
  'shield-outline': line(SHIELD_OUTLINE_PATH),
  'check-circle-outline': line(`${ring}M5.1 8l1.8 1.9 4-4.1`),
  'unarchive-outline': line(`${archive}M8 11.5V7.2M6.4 8.8 8 7.2l1.6 1.6`, 20),
  'pin-outline': line(pin),
  'pin-fill': line(`${pin}M7.8 6.1h2.7`),
  'flat-list-outline': line('M2.4 4v.1m0 3.9v.1m0 3.9v.1M5.2 4H14M5.2 8H14M5.2 12H14'),
  'workspace-tree-outline': line('M2.3 2.3h4v3.1h-4ZM4.2 5.6v6.3h3M4.3 7.3h3M8.6 6h5.1v2.7H8.6ZM8.6 10.6h5.1v2.7H8.6Z'),
  'chevrons-up-down-outline': line('M4.3 6.1 8 2.7l3.7 3.4M4.3 9.9 8 13.3l3.7-3.4'),
  'drag-handle-outline': line('M3.8 5.1h8.4M3.8 8h8.4M3.8 10.9h8.4'),
  'drag-dots-fill': line('M2.2 2.3v.2m0 4.4v.2m0 4.4v.2M5.8 2.3v.2m0 4.4v.2m0 4.4v.2', 14, [8, 14]),
  'archive-off-outline': line('M1.9 2l12.2 12M5.5 2.7H14v3H8.6M3 5.7H2V4.6M3.1 7.8v5.6h7.8M12.9 6.1v3.6'),
  'archive-check-outline': line(`${archive}M5.7 9.5l1.5 1.6 3.2-3.3`),
  'sliders-two-outline': line('M2 4.8h3.1m3.4 0H14M5.2 3.2h3.2v3.2H5.2ZM2 11.2h6.1m3.4 0H14M8.2 9.6h3.2v3.2H8.2Z'),
  'microphone-outline': line('M5.8 4.2a2.2 2.2 0 1 1 4.4 0v3.6a2.2 2.2 0 0 1-4.4 0ZM3.6 7.4v.5a4.4 4.4 0 0 0 8.8 0v-.5M8 12.5v1.7M6.1 14.2h3.8'),
  'apps-add-outline': line('M2 2.3h4.7V7H2ZM2 9.2h4.7v4.7H2ZM9.3 9.2H14v4.7H9.3ZM11.7 2v4.7m-2.4-2.3H14'),
  'apps-add-compact-outline': line('M2.8 2.8h4.1v4.1H2.8ZM2.8 9.1h4.1v4.1H2.8ZM9.1 9.1h4.1v4.1H9.1ZM11.2 2.8v4m-2-2h4'),
  'wifi-outline': line('M1.6 5.9a9.1 9.1 0 0 1 12.8 0M4 8.5a5.8 5.8 0 0 1 8 0M6.4 11.1a2.3 2.3 0 0 1 3.2 0M8 13.2v.1'),
  'wifi-off-outline': line('M1.8 2l12.4 12M6.8 3.5c2.8-.3 5.4.6 7.6 2.4M1.6 5.9l1.7-1.1M9.7 7q1.4.5 2.3 1.5M4 8.5l1.7-1M6.4 11.1a2.3 2.3 0 0 1 2.5-.4M8 13.2v.1'),
} satisfies Record<string, IconArtwork>

/** Glyph name accepted by {@link iconSymbolId}. */
export type IconGlyph = keyof typeof ICON_ARTWORK

/** Independent theme substitution slots retained for both product icon weights. */
export type IconWeight = 'regular' | 'medium'

/** Sprite symbol id of one product glyph weight. */
export type IconSymbolId = `dsw-icon-${IconGlyph}-${IconWeight}`

/**
 * Identify one independently replaceable symbol.
 * @param glyph - Product glyph name.
 * @param weight - Theme slot.
 * @returns The document sprite id.
 */
export function iconSymbolId(glyph: IconGlyph, weight: IconWeight): IconSymbolId {
  return `dsw-icon-${glyph}-${weight}`
}

/** Default standalone SVG document for each theme icon key. */
export const ICON_SYMBOLS = Object.freeze(Object.fromEntries(
  (Object.entries(ICON_ARTWORK) as [IconGlyph, IconArtwork][]).flatMap(([glyph, artwork]) =>
    (['regular', 'medium'] as const).map(weight => [iconSymbolId(glyph, weight), artwork.svg(ICON_REGULAR_STROKE)])),
)) as Readonly<Record<IconSymbolId, string>>
