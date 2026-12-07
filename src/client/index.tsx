import type { Context } from '@deepseek-ai/cordis'
import type { ConnectionHandle } from '@deepseek-ai/dsh-client-connection/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { SidebarPanelIconOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import { snapshotSchema } from '../snapshot'
import { CanvasPanel } from './panel'

export const inject = ['slots', 'connection']

function CanvasIcon({ size }: SidebarPanelIconOwnerProps) {
  return <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M5 10 14 5M5 10l9 5" />
    <circle cx="4" cy="10" r="2" fill="currentColor" />
    <circle cx="15" cy="4.5" r="2" />
    <circle cx="15" cy="15.5" r="2" />
  </svg>
}

export function apply(ctx: Context): void {
  const connection = ctx.get('connection') as ConnectionHandle
  const load = async (signal: AbortSignal) => {
    const result = await connection.rpc.call('/api', 'mtmCanvas/snapshot', { args: {} }, signal)
    if (!result.ok) throw new Error(result.error.message)
    const snapshot = snapshotSchema.safeParse(result.value)
    if (!snapshot.success) throw new Error('The host returned an invalid canvas snapshot.')
    return snapshot.data
  }

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: 'mtm-canvas', label: 'Canvas',
  }, CanvasIcon))
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: 'mtm-canvas', inject: () => ({ load }),
  }, CanvasPanel))
}
