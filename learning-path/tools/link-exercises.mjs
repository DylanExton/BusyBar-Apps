// Runs after `npm install` in learning-path/. Gives every exercise a `node_modules` link to the
// shared install, so each exercise builds like a standalone app without its own 60 MB copy.
// (busy-cli looks for font data in <app>/node_modules, not in parent folders.)

import { existsSync, lstatSync, readdirSync, symlinkSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const shared = resolve(root, 'node_modules')
const tracks = ['exercises', 'primitives'].map((track) => resolve(root, track)).filter((track) => existsSync(track))

let linked = 0
for (const dir of tracks.flatMap((track) => readdirSync(track).sort().map((name) => resolve(track, name)))) {
  if (!existsSync(resolve(dir, 'package.json'))) continue
  const link = resolve(dir, 'node_modules')
  let exists = false
  try {
    lstatSync(link)
    exists = true
  } catch {}
  if (exists) continue
  // Windows needs a junction with an absolute target; elsewhere a relative symlink survives moving the folder.
  if (process.platform === 'win32') symlinkSync(shared, link, 'junction')
  else symlinkSync(relative(dir, shared), link)
  linked++
}
console.log(`learning-path: linked node_modules into ${linked} exercise(s)`)
