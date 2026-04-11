import { copyFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

copyFileSync(join(__dirname, 'db.seed.json'), join(__dirname, 'db.json'))
console.log('✓ db.json reset to seed state')