import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: [
    'docs/check-route-matrix.mjs',
    'src/components/ui/**',
    'src/tanstack-table.d.ts',
  ],
}

export default config