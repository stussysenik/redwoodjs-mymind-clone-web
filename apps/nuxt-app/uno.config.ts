import { defineConfig, presetUno, presetAttributify } from 'unocss'
import { mymindPreset } from '@mymind/ui/preset'

export default defineConfig({
  presets: [
    presetUno(),
    presetAttributify({ prefix: 'un-', prefixedOnly: false }),
    mymindPreset(),
  ],
})
