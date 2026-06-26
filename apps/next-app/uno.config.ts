import { defineConfig, presetUno, presetAttributify } from 'unocss'
import { mymindPreset } from '@mymind/ui/preset'

export default defineConfig({
  content: {
    filesystem: ['./src/**/*.{tsx,ts,jsx,js}'],
  },
  presets: [
    presetUno(),
    presetAttributify({ prefix: 'un-', prefixedOnly: false }),
    mymindPreset(),
  ],
})
