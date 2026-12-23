import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// Versión de la app iOS (la misma que Xcode: MARKETING_VERSION). Se lee al compilar para
// que el aviso de "actualizar" siempre compare contra la versión real del binario.
function readIosVersion() {
  try {
    const pbx = readFileSync('./ios/App/App.xcodeproj/project.pbxproj', 'utf8')
    const m = pbx.match(/MARKETING_VERSION = ([0-9.]+);/)
    return m ? m[1] : ''
  } catch {
    return ''
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __IOS_APP_VERSION__: JSON.stringify(readIosVersion()),
  },
  build: {
    target: 'es2020',
  },
  server: {
    port: 5175,
    host: true,
    allowedHosts: true,
  },
})
