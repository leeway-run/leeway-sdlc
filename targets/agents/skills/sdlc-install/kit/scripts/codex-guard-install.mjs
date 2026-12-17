// Run from the trusted, installed kit before enabling its Codex hook.
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { userInfo } from 'node:os'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const files = ['adapters/guard.mjs', 'git-guard.mjs', 'leeway-guard.mjs']
const hooks = fileURLToPath(new URL('../hooks/', import.meta.url))
const sources = files.map(file => readFileSync(join(hooks, file)))
const hash = createHash('sha256')
for (const [i, file] of files.entries()) hash.update(file).update('\0').update(sources[i]).update('\0')
export const guardDirectory = '.codex/leeway-sdlc/guards/' + hash.digest('hex')

// Bash expands ~ from the OS account database when HOME is absent. Neither the checkout
// nor inherited PATH, BASH_ENV or NODE_OPTIONS supplies an executable or imported code.
export const codexGuardCommand = '/usr/bin/env -i /bin/bash --noprofile --norc -c \'guard=~/' +
  guardDirectory + '; exec "$guard/node" "$guard/adapters/guard.mjs" codex\' || exit 2'

export function installGuard(checkout, accountHome = userInfo().homedir) {
  const root = realpathSync(checkout)
  const node = realpathSync(process.execPath)
  const destination = join(realpathSync(accountHome), guardDirectory)
  function requireOutside(path) {
    const rel = relative(root, path)
    if (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel)) {
      throw new Error('Expected trusted guard dependencies outside the consumer checkout')
    }
  }
  for (const path of [destination, node, realpathSync(fileURLToPath(import.meta.url)),
    ...files.map(file => realpathSync(join(hooks, file)))]) requireOutside(path)

  const parent = dirname(destination)
  mkdirSync(parent, {recursive: true, mode: 0o700})
  if (realpathSync(parent) !== parent) throw new Error('Unexpected symlink in guard installation path')
  const staging = mkdtempSync(join(parent, '.install-'))
  try {
    mkdirSync(join(staging, 'adapters'))
    for (const [i, file] of files.entries()) writeFileSync(join(staging, file), sources[i], {mode: 0o400})
    symlinkSync(node, join(staging, 'node'))
    try {
      renameSync(staging, destination)
    } catch (error) {
      if (!['EEXIST','ENOTEMPTY'].includes(error.code)) throw error
      if (realpathSync(destination) !== destination || !files.every((file, i) => realpathSync(join(destination, file)) === join(destination, file) &&
            readFileSync(join(destination, file)).equals(sources[i]))) throw new Error('Existing guard installation differs')
      // Reinstall also refreshes the trusted interpreter after a machine-local Node upgrade.
      renameSync(join(staging, 'node'), join(destination, 'node'))
    }
  } finally {
    rmSync(staging, {recursive: true, force: true})
  }
  return destination
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  if (process.argv.length !== 3) throw new Error('Supply the consumer checkout path')
  console.log(installGuard(process.argv[2]))
}
