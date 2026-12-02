import { clientBundle } from '../tsdown.client.ts'

export default clientBundle(
  import.meta.dirname,
  ['lib/types/index.js'],
  {
    lib: {
      copy: [{
        from: 'src/styles/{brand-font.css,harmonyos-sans-sc-*.woff2,geist-*.woff2,jetbrains-mono-*.woff2,HarmonyOS-Sans-LICENSE.txt,Geist-OFL.txt,JetBrains-Mono-OFL.txt}',
        to: 'lib/styles',
      }],
    },
  },
)
