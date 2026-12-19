import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const root = process.argv[2] ?? 'node_modules/@wot-ui/x'
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'))
const { name, version } = read('package.json')
const { tokens } = read('styles/theme-schema.json')

function resolve(key, mode, seen = new Set()) {
  if (seen.has(key) || !tokens[key])
    throw new Error(`Invalid theme reference: ${key}`)
  seen.add(key)
  const token = tokens[key]
  const value = token.modes?.[mode] ?? token.value
  if (typeof value === 'string')
    return value.replace(/^(#[a-f0-9]{6})ff$/i, '$1')
  return resolve(value.ref, mode, seen)
}

const light = {}
const dark = {}
const padding = {}
const spacing = {}
const radius = {}
const typography = {}
const aliases = { 'small': 'sm', 'main': 'md', 'large': 'lg', 'extra-large': 'xl', 'super-large': '2xl', 'ultra-large': '3xl' }
for (const [key, token] of Object.entries(tokens)) {
  if (token.layer !== 'semantic')
    continue
  if (token.valueType === 'color') {
    light[key] = resolve(key, 'light')
    dark[key] = resolve(key, 'dark')
  }
  if (key.startsWith('padding-'))
    padding[key.slice(8)] = resolve(key)
  if (key.startsWith('spacing-'))
    spacing[key.slice(8)] = resolve(key)
  if (key.startsWith('radius-')) {
    const suffix = key.slice(7)
    radius[aliases[suffix] ?? suffix] = resolve(key)
  }
  const match = key.match(/^typography-(body|title|label)-size-(.+)$/)
  if (match) {
    typography[`${match[1]}-${match[2]}`] = {
      'font-size': resolve(key),
      'line-height': resolve(key.replace('-size-', '-line-height-size-')),
    }
  }
}

const output = { source: `${name}@${version}`, light, dark, padding, spacing, radius, typography }
writeFileSync(new URL('../src/generated/x-tokens.json', import.meta.url), `${JSON.stringify(output, null, 2)}\n`)
