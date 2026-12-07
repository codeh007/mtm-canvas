import type { Context } from '@deepseek-ai/cordis'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import Schema from '@deepseek-ai/schemastery'
import type { CanvasSnapshot } from './snapshot'

export const name = 'mtm-canvas'
export const Config = Schema.object({ title: Schema.string().default('Canvas') })

class Canvas extends TypertRemoteService {
  constructor(ctx: Context, private readonly title: string) {
    super(ctx, 'mtmCanvas')
  }

  @Remote('snapshot')
  snapshot(): CanvasSnapshot {
    return {
      title: this.title,
      nodes: [
        { id: 'bundle', label: 'Plugin bundle', x: 0, y: 80 },
        { id: 'host', label: 'Host service', x: 190, y: 20 },
        { id: 'client', label: 'Web client', x: 190, y: 140 },
        { id: 'panel', label: 'Canvas panel', x: 380, y: 80 },
      ],
      edges: [
        { source: 'bundle', target: 'host' },
        { source: 'bundle', target: 'client' },
        { source: 'host', target: 'panel' },
        { source: 'client', target: 'panel' },
      ],
    }
  }
}

export function apply(ctx: Context, config: { title: string }): void {
  new Canvas(ctx, config.title)
}
