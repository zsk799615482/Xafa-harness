/** Host entry of the browser-only layout plugin: the Loader validates its Config; the browser face receives the volatile fields. */
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type { LayoutConfig } from './types.ts'

/** Deployment switches synced to the browser. */
export type Config = LayoutConfig

/** Deployment switches synced to the browser, which reads them when the plugin activates. */
export const Config = z.object({
  launchGate: z.boolean().default(true).volatile(),
})

/**
 * Register the browser plugin without Host behavior.
 * @param _ctx - Host context; unused.
 * @param _config - validated Config; unused on the Host.
 */
export function apply(_ctx: Context, _config: Config): void {}
