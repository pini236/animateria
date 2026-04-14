// animateria/next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/*': ['./components/**/*.{tsx,css}'],
  },
}

export default nextConfig
