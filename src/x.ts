import type { Preset, Rule } from '@unocss/core'
import tokens from './generated/x-tokens.json'

const aliases = { primary: 'primary-6', success: 'success-main', warning: 'warning-main', danger: 'danger-main' } as const
export type WotXColor = keyof typeof tokens.light | keyof typeof aliases
export interface PresetWotOptions {
  prefix?: string
  colors?: Partial<Record<'light' | 'dark', Partial<Record<WotXColor, string>>>>
}

/** Static, single-class rules for uni-app x. Bind dark classes explicitly. */
export function presetWot(options: PresetWotOptions = {}): Preset {
  const { prefix = 'wot', colors } = options
  if (!/^[a-z][\w-]*$/i.test(prefix))
    throw new TypeError('Invalid Wot X class prefix')
  const rules: Rule[] = []
  for (const mode of ['light', 'dark'] as const) {
    const palette = { ...tokens[mode], ...colors?.[mode] }
    const base = mode === 'dark' ? `${prefix}-dark` : prefix
    for (const key of Object.keys(aliases) as (keyof typeof aliases)[])
      palette[key] = colors?.[mode]?.[key] ?? palette[aliases[key]]
    for (const [key, value] of Object.entries(palette)) {
      if (!/^(?:transparent|#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8}))$/i.test(value))
        throw new TypeError(`Expected a static hex color or transparent for ${mode}.${key}`)
      rules.push(
        [`${base}-text-${key}`, { color: value }],
        [`${base}-bg-${key}`, { 'background-color': value }],
        [`${base}-border-${key}`, { 'border-color': value }],
      )
    }
  }

  for (const [short, property, scale] of [['p', 'padding', tokens.padding], ['m', 'margin', tokens.spacing]] as const) {
    for (const [key, value] of Object.entries(scale)) {
      const rule = (suffix: string): string => `${prefix}-${short}${suffix}-${key}`
      rules.push(
        [rule(''), { [property]: value }],
        [rule('x'), { [`${property}-left`]: value, [`${property}-right`]: value }],
        [rule('y'), { [`${property}-top`]: value, [`${property}-bottom`]: value }],
      )
      for (const side of ['top', 'bottom', 'left', 'right'])
        rules.push([rule(side[0]), { [`${property}-${side}`]: value }])
    }
  }
  for (const [key, value] of Object.entries(tokens.radius))
    rules.push([`${prefix}-rounded-${key}`, { 'border-radius': value }])
  for (const [key, value] of Object.entries(tokens.typography))
    rules.push([`${prefix}-text-${key}`, value])
  return { name: '@wot-ui/unocss-preset/x', rules }
}
