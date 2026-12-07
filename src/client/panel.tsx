import { useEffect, useId, useState } from 'react'
import type { CanvasSnapshot } from '../snapshot'

type PanelState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; snapshot: CanvasSnapshot }

function Graph({ snapshot }: { snapshot: CanvasSnapshot }) {
  const arrow = useId()
  const { nodes, edges } = snapshot
  if (!nodes.length) return <p>This canvas has no nodes.</p>

  const byId = new Map(nodes.map(node => [node.id, node]))
  const xs = nodes.map(node => node.x)
  const ys = nodes.map(node => node.y)
  const left = Math.min(...xs) - 88
  const top = Math.min(...ys) - 52
  const width = Math.max(...xs) - left + 88
  const height = Math.max(...ys) - top + 52

  return <div className="mtm-canvas-graph">
    <svg viewBox={`${left} ${top} ${width} ${height}`} role="img" aria-label={`${snapshot.title} graph`}>
      <desc>{nodes.map(node => node.label).join(', ')}. {edges.map(edge => `${byId.get(edge.source)!.label} to ${byId.get(edge.target)!.label}`).join('. ')}</desc>
      <defs>
        <marker id={arrow} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8Z" fill="currentColor" />
        </marker>
      </defs>
      {edges.map(({ source, target }, index) => {
        const start = byId.get(source)!
        const end = byId.get(target)!
        const direction = end.x >= start.x ? 1 : -1
        const x1 = start.x + direction * 67
        const x2 = end.x - direction * 67
        const mid = (x1 + x2) / 2
        return <path key={index} className="mtm-canvas-edge" d={`M${x1} ${start.y} C${mid} ${start.y}, ${mid} ${end.y}, ${x2} ${end.y}`} markerEnd={`url(#${arrow})`} />
      })}
      {nodes.map(node => <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
        <rect className="mtm-canvas-node" x="-65" y="-20" width="130" height="40" rx="9" />
        <text textAnchor="middle" dominantBaseline="central">{node.label}</text>
      </g>)}
    </svg>
  </div>
}

export function CanvasPanel({ load }: { load: (signal: AbortSignal) => Promise<CanvasSnapshot> }) {
  const [state, setState] = useState<PanelState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    load(controller.signal).then(snapshot => {
      if (!controller.signal.aborted) setState({ status: 'ready', snapshot })
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setState({ status: 'error', message: error instanceof Error ? error.message : String(error) })
    })
    return () => controller.abort()
  }, [load, attempt])

  return <section className="mtm-canvas-page" aria-label="Canvas">
    <header>
      <h1>{state.status === 'ready' ? state.snapshot.title : 'Canvas'}</h1>
      {state.status === 'ready' && <span>{state.snapshot.nodes.length} nodes · {state.snapshot.edges.length} edges</span>}
    </header>
    {state.status === 'loading' && <p role="status">Loading canvas…</p>}
    {state.status === 'error' && <div role="alert"><p>{state.message}</p><button type="button" onClick={() => setAttempt(attempt => attempt + 1)}>Retry</button></div>}
    {state.status === 'ready' && <Graph snapshot={state.snapshot} />}
  </section>
}
