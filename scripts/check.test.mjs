import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { Context } from '@deepseek-ai/cordis'
import Gateway from '@deepseek-ai/dsh-api-gateway'
import RemoteAccess from '@deepseek-ai/dsh-api-remote-access'
import * as HostConnection from '@deepseek-ai/dsh-client-connection'
import { installConnection } from '@deepseek-ai/dsh-client-connection/client'
import Typert from '@deepseek-ai/dsh-typert-registry'
import { parse } from 'yaml'
import manifest from '../package.json' with { type: 'json' }

test('the built panel loads the configured graph through the DSH gateway', async t => {
  const root = new URL('../', import.meta.url)
  const [patch] = parse(await readFile(new URL(manifest.dsh.bundle.patch, root), 'utf8'))
  const [entry] = patch.insert
  assert.equal(entry.name, manifest.name)
  const host = new Context()
  const client = new Context()
  t.after(async () => { await client.fiber.dispose(); await host.fiber.dispose() })
  for (const plugin of [HostConnection, Typert, RemoteAccess, Gateway]) await host.plugin(plugin)
  const hostPlugin = await import(entry.name)
  const mounted = host.plugin(hostPlugin, entry.config)
  await mounted

  const shared = host.connection.createSharedFetchHandler('/api')
  installConnection(client, { transport: {
    fetch: (route, init) => shared.fetch(new Request(new URL(route, 'http://localhost/'), init), host.connection.browserPeer),
  } })
  const panels = new Map()
  client.provide('slots', {
    inject: (_name, register) => register(),
    register: (definition, component) => panels.set(definition.name, { definition, component }),
  })
  let registration
  const window = { __ModuleLoader__: { load: value => { registration = value } } }
  runInNewContext(await readFile(new URL(manifest.exports['./client'], root), 'utf8'), { window })
  assert.equal(registration.id, entry.name)
  await client.plugin(registration.factory(createRequire(import.meta.url)))
  const sidebar = panels.get('sidebar.panellist').definition
  const main = panels.get('main').definition
  assert.equal(sidebar.label, 'Canvas')
  assert.equal(sidebar.id, main.key)
  const { load } = main.inject()
  const signal = new AbortController().signal
  const graph = await load(signal)
  assert.equal(graph.title, entry.config.title)
  assert.ok(graph.nodes.length > 0 && graph.edges.length > 0)
  await mounted.dispose()
  await assert.rejects(load(signal), /404/)
  await host.plugin(hostPlugin, { title: 'A different host title' })
  assert.equal((await load(signal)).title, 'A different host title')
})
