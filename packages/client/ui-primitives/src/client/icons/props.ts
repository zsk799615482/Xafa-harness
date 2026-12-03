/** Shared props for every product icon component. */
export interface IconProps {
  /** Rendered height in CSS pixels; XAFA product icons keep a non-scaling 1.5px line. */
  size?: number | undefined
  /** Extra class for layout placement; color rides currentColor.
   * (`| undefined` for exactOptionalPropertyTypes: callers forward their own optional prop.) */
  className?: string | undefined
}
