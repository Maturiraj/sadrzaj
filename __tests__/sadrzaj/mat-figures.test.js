import { readdirSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { cpus } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'

// Every figure of every maths exam must render. Each exam runs in its own
// process, because a figure with an endless loop would hang the test runner.
const EXAMS = path.resolve('content/simulator/mat/exams')

const RENDER = `
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
console.error = () => {}
const failed = []
let count = 0
const { qImages = {} } = await import(process.argv[1])
for (const [id, figure] of Object.entries(qImages)) {
  try { renderToStaticMarkup(React.createElement(figure)); count++ } catch (e) { failed.push(id + ': ' + e.message) }
}
process.stdout.write(JSON.stringify({ count, failed }))
`

function render(file) {
  return new Promise((resolve) => {
    const args = ['--max-old-space-size=512', '--input-type=module', '-e', RENDER, pathToFileURL(path.join(EXAMS, file)).href]
    execFile(process.execPath, args, { timeout: 20_000 }, (error, stdout) => {
      if (error) resolve({ count: 0, failed: [`${file}: ${error.killed ? 'no result after 20 s' : error.message.slice(0, 200)}`] })
      else resolve(JSON.parse(stdout))
    })
  })
}

it('renders every figure of every maths exam', async () => {
  const files = readdirSync(EXAMS).filter((f) => f.endsWith('.mjs'))
  const results = []
  const queue = [...files]
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => {
    while (queue.length) results.push(await render(queue.shift()))
  }))
  expect(results.flatMap((r) => r.failed)).toEqual([])
  expect(results.reduce((sum, r) => sum + r.count, 0)).toBeGreaterThan(500)
}, 120_000)
