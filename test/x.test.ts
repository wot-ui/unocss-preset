import { createGenerator, defineConfig } from 'unocss'
import { describe, expect, it } from 'vitest'
import { presetWot as classic } from '../src'
import { presetWot } from '../src/x'

describe('uni-app x', () => {
  it('resolves both palettes without root selectors or variables', async () => {
    const uno = await createGenerator(defineConfig({ presets: [presetWot()] }))
    const { css, matched } = await uno.generate('wot-text-text-main wot-dark-bg-filled-oppo wot-border-border-main wot-text-primary wot-text-unknown')
    expect(matched.size).toBe(4)
    expect(css).toContain('color:#1D1F29')
    expect(css).toContain('background-color:#000000')
    expect(css).toContain('border-color:#E5E6EB')
    expect(css).toContain('color:#1C64FD')
    expect(css).not.toMatch(/var\(|:root|\[data-|@media|--wot/)
  })
  it('supports theme overrides, aliases and custom prefixes', async () => {
    const uno = await createGenerator({ presets: [presetWot({
      prefix: 'app',
      colors: { light: { 'primary-6': '#2047b8' }, dark: { primary: '#abcdef' } },
    })] })
    const { css } = await uno.generate('app-text-primary app-dark-text-primary wot-text-primary')
    expect(css).toContain('color:#2047b8')
    expect(css).toContain('color:#abcdef')
    expect(css).not.toContain('.wot-')
    expect(() => presetWot({ prefix: 'a.' })).toThrow()
    expect(() => presetWot({ colors: { dark: { primary: 'var(--brand)' } } })).toThrow()
  })
  it('maps X sizes and keeps the classic preset isolated', async () => {
    const uno = await createGenerator(defineConfig({ presets: [presetWot()] }))
    const { css } = await uno.generate('wot-text-body-main wot-rounded-md wot-px-main wot-mt-tight')
    for (const value of ['font-size:14px', 'line-height:20px', 'border-radius:4px', 'padding-left:10px', 'padding-right:10px', 'margin-top:8px'])
      expect(css).toContain(value)
    const legacy = await createGenerator(defineConfig({ presets: [classic()] }))
    expect((await legacy.generate('wot-text-primary')).css).toContain('var(--wot-primary-6)')
  })
})
