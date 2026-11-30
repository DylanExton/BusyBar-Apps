// A pretend Busy Bar for testing apps on your computer. `npm run sim` in an exercise uses it.
//
// It builds nothing itself: `npm run sim` first builds the app pointed at this simulator
// (--addr 127.0.0.1:8765), then runs the result here. The simulator answers the app's requests
// like the bar would, prints every screen change as text, and turns your keys into button presses:
//
//   ← / →  or  a / d     turn the encoder
//   Enter  or  o         tap OK            O  (shift+o)   hold OK
//   Space  or  s         tap Start         S  (shift+s)   hold Start
//   Backspace  or  b     tap Back
//   q  or  Ctrl+C        stop the simulator
//
// What it can't do: show real pixels, fonts or colours, or limit memory like the bar does.
// Always try the finished app on the real bar too.
//
// Options (after `npm run sim --`):
//   --input '[[1000,"encoder",1],[500,"ok","short"]]'   scripted input instead of the keyboard: [waitMs, key, action]
//   --settings '{"name":"Dylan"}'                       what the app's settings contain
//   --storage '{"best":"250"}'                          what localStorage starts with

import { createServer } from 'node:http'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    input: { type: 'string' },
    settings: { type: 'string', default: '{}' },
    storage: { type: 'string', default: '{}' },
    port: { type: 'string', default: '8765' },
  },
})

function findMain(path) {
  const full = resolve(path ?? '.sim')
  if (existsSync(full) && statSync(full).isFile()) return full
  for (const name of existsSync(full) ? readdirSync(full) : []) {
    const main = resolve(full, name, 'scripts/main.js')
    if (existsSync(main)) return main
  }
  console.error(`No built app found in ${full}. Run it through "npm run sim" so the app is built first.`)
  process.exit(2)
}

const mainPath = findMain(positionals[0])
const t0 = Date.now()
const stamp = () => `[${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s]`
const screen = new Map()
let lastPrinted = ''

// XPM2: "! XPM2", then "width height ncolors cpp", then ncolors colour lines, then the pixel rows.
function xpm(data) {
  const lines = String(data).split('\n')
  const [width, height, colors] = (lines[1] ?? '').trim().split(/\s+/).map(Number)
  return { width, height, rows: lines.slice(2 + colors, 2 + colors + height) }
}

function describe(e) {
  const where = `@${e.x ?? 0},${e.y ?? 0}`
  if (e.type === 'text') return `${e.id}${where}=${JSON.stringify(e.text)}`
  if (e.type === 'rectangle') return `${e.id}${where}=<rect ${e.width}x${e.height}${e.fill === 'solid' ? ' filled' : ''}>`
  if (e.type === 'xpmbitmap') {
    const { width, height } = xpm(e.data)
    return `${e.id}${where}=<xpmbitmap ${width}x${height}>`
  }
  return `${e.id}${where}=<${e.type}>`
}

function printScreen() {
  const els = [...screen.values()].sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0))
  const bitmaps = els.filter((e) => e.type === 'xpmbitmap')
  const out = els.map(describe).join('  ')
  const key = out + bitmaps.map((e) => e.data).join('\n')
  if (key !== lastPrinted) {
    console.log(`${stamp()} screen: ${out || '(empty)'}`)
    // Bitmaps are printed as their pixel rows, one character per pixel, as the app wrote them.
    for (const e of bitmaps) for (const row of xpm(e.data).rows) console.log(`         | ${row}`)
  }
  lastPrinted = key
}

function json(res, body, status = 200) {
  res.statusCode = status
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
      if (draw.led_notification_color) console.log(`${stamp()} LED blinks ${draw.led_notification_color}`)
      printScreen()
      return json(res, { result: 'OK' })
    }
    if (route === 'DELETE /api/display/draw') {
      // busy-lib sends the ids in the JSON body; a query string is accepted too.
      const ids = (body ? JSON.parse(body).element_ids : undefined) ?? url.searchParams.get('element_ids')?.split(',')
      if (ids) for (const id of ids) screen.delete(id)
      else screen.clear()
      printScreen()
      return json(res, { result: 'OK' })
    }
    if (route === 'POST /api/display/brightness') {
      console.log(`${stamp()} brightness set to ${url.searchParams.get('value') ?? body}`)
      return json(res, { result: 'OK' })
    }
    console.log(`${stamp()} (the simulator doesn't know ${route})`)
    json(res, { error: 'not simulated' }, 404)
  })
}).listen(Number(opts.port), async () => {
  const store = new Map(Object.entries(JSON.parse(opts.storage)))
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v))
      console.log(`${stamp()} localStorage["${k}"] = ${v}`)
    },
    removeItem: (k) => store.delete(k),
  }

  let handler = null
  globalThis.listen = (type, h) => {
    if (type !== 'input') throw new TypeError(`listen: unknown event type "${type}"`)
    if (handler) throw new TypeError('listen: an input handler is already attached')
    handler = h
    return () => {
      handler = null
      console.log(`${stamp()} input handler detached`)
      checkExit()
    }
  }

  // The real bar closes an app once it has no input handler, timers or requests left.
  // Track the app's own timers and fetches to do the same here.
  const real = { setTimeout, clearTimeout, setInterval, clearInterval, fetch }
  const timers = new Set()
  let requests = 0
  // Node's own HTTP client uses the same global timers; those don't belong to the app.
  const fromNode = () => /\(node:internal/.test(new Error().stack.split('\n')[3] ?? '')
  globalThis.setTimeout = (fn, ms, ...args) => {
    if (fromNode()) return real.setTimeout(fn, ms, ...args)
    const id = real.setTimeout(() => {
      timers.delete(id)
      fn(...args)
      checkExit()
    }, ms)
    timers.add(id)
    return id
  }
  globalThis.clearTimeout = (id) => {
    timers.delete(id)
    real.clearTimeout(id)
    checkExit()
  }
  globalThis.setInterval = (fn, ms, ...args) => {
    if (fromNode()) return real.setInterval(fn, ms, ...args)
    const id = real.setInterval(fn, ms, ...args)
    timers.add(id)
    return id
  }
  globalThis.clearInterval = (id) => {
    timers.delete(id)
    real.clearInterval(id)
    checkExit()
  }
  globalThis.fetch = (...args) => {
    requests++
    const done = () => {
      requests--
      checkExit()
    }
    return real.fetch(...args).then(
      (res) => {
        done()
        return res
      },
      (err) => {
        done()
        throw err
      },
    )
  }

  let exitCheck = null
  function checkExit() {
    if (exitCheck) return
    exitCheck = real.setTimeout(() => {
      exitCheck = null
      if (handler || timers.size > 0 || requests > 0) return
      console.log(`${stamp()} nothing left running: on the bar, the app would now close`)
      process.exit(0)
    }, 300)
  }

  console.log(`Simulating ${mainPath}`)
  await import(pathToFileURL(mainPath).href)
  if (!handler) checkExit()

  const send = (key, action) => {
    if (!handler) {
      console.log(`${stamp()} (no input handler attached, ${key} ${action} ignored)`)
      return
    }
    if (key === 'encoder') handler({ key, action: action > 0 ? 'clockwise' : 'counterclockwise', delta: action > 0 ? 1 : -1 })
    else handler({ key, action })
  }
  const tap = (key) => {
    console.log(`${stamp()} >> tap ${key}`)
    send(key, 'press')
    send(key, 'short')
    send(key, 'release')
  }
  const hold = (key) => {
    console.log(`${stamp()} >> hold ${key}`)
    send(key, 'press')
    send(key, 'long')
    send(key, 'release')
  }

  if (opts.input) {
    for (const [delay, key, action] of JSON.parse(opts.input)) {
      await new Promise((r) => real.setTimeout(r, delay))
      if (key === 'encoder') {
        console.log(`${stamp()} >> encoder ${action > 0 ? '+1' : '-1'}`)
        send(key, action)
      } else if (action === 'short') tap(key)
      else if (action === 'long') hold(key)
      else {
        console.log(`${stamp()} >> ${key} ${action}`)
        send(key, action)
      }
    }
    real.setTimeout(() => {
      console.log(`${stamp()} input script finished (the app is still running)`)
      process.exit(0)
    }, 3000)
    return
  }

  if (!process.stdin.isTTY) return
  console.log('Keys: ←/→ encoder · Enter tap OK · O hold OK · Space tap Start · S hold Start · Backspace tap Back · q quit\n')
  process.stdin.setRawMode(true)
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', (key) => {
    if (key === 'q' || key === '\u0003') process.exit(0)
    else if (key === '\u001b[C' || key === 'd') {
      console.log(`${stamp()} >> encoder +1`)
      send('encoder', 1)
    } else if (key === '\u001b[D' || key === 'a') {
      console.log(`${stamp()} >> encoder -1`)
      send('encoder', -1)
    } else if (key === '\r' || key === 'o') tap('ok')
    else if (key === 'O') hold('ok')
    else if (key === ' ' || key === 's') tap('start')
    else if (key === 'S') hold('start')
    else if (key === '\u007f' || key === 'b') tap('back')
  })
})
