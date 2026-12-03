/** Layout plugin configuration shared by the Host and Client faces; types only. */
import type { Volatile } from '@deepseek-ai/cordis'

/** Deployment switches; the browser receives each field through its synced Config and reads it when the plugin activates. */
export interface LayoutConfig {
  /** Whether the launch gate occupies the `shell.launch` seat; `false` composes the shell without splash or sign-in. */
  launchGate: Volatile<boolean>
}
