// Runs a built BUSY Bar JS app in Node against a mock bar, printing every frame as text
// and feeding it scripted input. Catches logic bugs without a device; it does not emulate
// the device's memory limits, fonts or rendering.
//
// 1. Build the app pointed at the mock, as one readable file:
//      npx busy-cli build --addr 127.0.0.1:8765 --bundle --no-minify --emit dir --out /tmp/sim
// 2. Run it:
//      node simulate.mjs /tmp/sim/<app-id>/scripts/main.js \
//        --input '[[1000,"encoder",1],[500,"ok","short"],[2000,"back","short"]]' \
//        --settings '{"name":"Dylan"}'
//
// Options:
//   --input     JSON list of [delayMs, key, action]; for the encoder, action is the delta (1 or -1)
//   --settings  JSON object returned as the app's settings values
//   --storage   JSON object preloaded into localStorage (values are strings)
//   --port      mock bar port, default 8765; must match the --addr the app was built with
//
// Remote fetches go to the real network. Behind a TLS-intercepting proxy run Node with --use-system-ca.

import { createServer } from 'node:http'
import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    input: { type: 'string', default: '[]' },
    settings: { type: 'string', default: '{}' },
    storage: { type: 'string', default: '{}' },
    port: { type: 'string', default: '8765' },
  },
})
if (positionals.length !== 1) {
  console.error('usage: node simulate.mjs <path/to/scripts/main.js> [--input ...] [--settings ...] [--storage ...] [--port ...]')
  process.exit(2)
}

const t0 = Date.now()
const stamp = () => `[${((Date.now() - t0) / 1000).toFixed(1)}s]`
const screen = new Map()
let lastPrinted = ''

function printScreen() {
  const els = [...screen.values()].sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0))
  const out = els.map((e) => `${e.id}=${e.type === 'text' ? JSON.stringify(e.text) : `<${e.type}>`}`).join('  ')
  if (out !== lastPrinted) console.log(`${stamp()} screen: ${out || '(empty)'}`)
  lastPrinted = out
}

function json(res, body) {
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify(body))
}

createServer((req, res) => {
  let body = ''
  req.on('data', (c) => (body += c))
  req.on('end', () => {
    const url = new URL(req.url, 'http://bar')
    const route = `${req.method} ${url.pathname}`
    if (route === 'GET /api/version') return json(res, { api_semver: '27.16.0' })
    if (route === 'GET /api/apps/settings') return json(res, { version: 1, values: JSON.parse(opts.settings) })
    if (route === 'POST /api/display/draw') {
      const draw = JSON.parse(body)
      for (const e of draw.elements) screen.set(e.id, e)
      if (draw.led_notification_color) console.log(`${stamp()} led: ${draw.led_notification_color}`)
      printScreen()
      return json(res, { result: 'OK' })
    }
    if (route === 'DELETE /api/display/draw') {
      const ids = url.searchParams.get('element_ids')
      if (ids) for (const id of ids.split(',')) screen.delete(id)
      else screen.clear()
      printScreen()
      return json(res, { result: 'OK' })
    }
    console.log(`${stamp()} unhandled request: ${route}`)
    res.statusCode = 404
    json(res, { error: 'not mocked' })
  })
}).listen(Number(opts.port), async () => {
  const store = new Map(Object.entries(JSON.parse(opts.storage)))
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v))
      console.log(`${stamp()} localStorage.${k} = ${v}`)
    },
    removeItem: (k) => store.delete(k),
  }

  let handler = null
  globalThis.listen = (type, h) => {
    if (type !== 'input') throw new TypeError(`unknown event type ${type}`)
    if (handler) throw new TypeError('an input handler is already attached')
    handler = h
    return () => {
      handler = null
      console.log(`${stamp()} input unbound: the app exits once nothing else is pending`)
      setTimeout(() => process.exit(0), 500)
    }
  }

  await import(pathToFileURL(resolve(positionals[0])).href)

  for (const [delay, key, action] of JSON.parse(opts.input)) {
    await new Promise((r) => setTimeout(r, delay))
    console.log(`${stamp()} >> ${key} ${action}`)
    if (!handler) continue
    if (key === 'encoder') handler({ key, action: action > 0 ? 'clockwise' : 'counterclockwise', delta: action > 0 ? 1 : -1 })
    else handler({ key, action })
  }
  setTimeout(() => {
    console.log(`${stamp()} input script finished; the app is still running`)
    process.exit(0)
  }, 3000)
})
