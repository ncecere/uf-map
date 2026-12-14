import { correct } from './corrections.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { buildRoofs } from './pitch.mjs'
const campus = JSON.parse(await readFile('public/campus.json'))
correct(campus)
buildRoofs(campus.buildings)
await writeFile('public/campus.json', JSON.stringify(campus))
