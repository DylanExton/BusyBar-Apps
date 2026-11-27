// `npm run bar` in an exercise: build the app, install it on the bar, start it.
//
// The same as running these three yourself:
//   busy-cli build                  compile src/ into dist/<id>.tgz, the app package
//   busy-cli app install [options]  upload dist/<id>.tgz to the bar and install it
//   busy-cli app run [options]      start it on the bar
//
// Options after `npm run bar --` go to install and run, e.g. over Wi-Fi:
//   npm run bar -- --addr 192.168.1.50
//   npm run bar -- --addr busybar.local --password secret
// Without --addr it uses 10.0.4.20, the bar's address over USB.
//
// Installing sometimes fails with UND_ERR_RES_CONTENT_LENGTH_MISMATCH (a firmware quirk), so a failed
// install is tried once more. See the learning-path README if it keeps failing.

import { spawnSync } from 'node:child_process'

const options = process.argv.slice(2)

function busyCli(args) {
  console.log(`\n> busy-cli ${args.join(' ')}`)
  // shell: true so Windows finds busy-cli.cmd. npm puts node_modules/.bin on the PATH for scripts.
  const result = spawnSync('busy-cli', args, { stdio: 'inherit', shell: true })
  return result.status === 0
}

if (!busyCli(['build'])) process.exit(1)

if (!busyCli(['app', 'install', ...options])) {
  console.log('\nInstall failed, trying once more...')
  if (!busyCli(['app', 'install', ...options])) process.exit(1)
}

if (!busyCli(['app', 'run', ...options])) process.exit(1)
