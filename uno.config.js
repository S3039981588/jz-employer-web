import { defineConfig, presetMini } from 'unocss'
import presetRemToPx from '@unocss/preset-rem-to-px';
import presetIcons from '@unocss/preset-icons';
export default defineConfig({
    presets: [
        presetMini(),
        presetRemToPx(),
        presetIcons(),
    ]
})