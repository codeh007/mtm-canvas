import { z } from 'zod'

const node = z.object({
  id: z.string(),
  label: z.string(),
  x: z.number(),
  y: z.number(),
})
const edge = z.object({ source: z.string(), target: z.string() })

export const snapshotSchema = z.object({
  title: z.string(),
  nodes: z.array(node),
  edges: z.array(edge),
}).refine(({ nodes, edges }) => {
  const ids = new Set(nodes.map(node => node.id))
  return ids.size === nodes.length && edges.every(edge => ids.has(edge.source) && ids.has(edge.target))
}, { message: 'The graph contains duplicate or missing nodes' })

export type CanvasSnapshot = z.infer<typeof snapshotSchema>
