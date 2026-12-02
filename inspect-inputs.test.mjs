import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadInputs } from './inspect-inputs.mjs'

test('读取设备来件，保持收件顺序和原始载荷', async () => {
  const { site, events } = await loadInputs()
  assert.deepEqual(Object.keys(site), ["feeders", "turbines", "storage", "curves"])
  assert.deepEqual(events.map(event => event.receivedAt), [112, 113, 114, 122, 138, 142, 148, 153, 156, 164, 172, 183, 196])
  assert.deepEqual(events.filter(event => event.type === "forecast").map(event => event.payload), [{"kw": [78, 93], "at": 112, "through": 190}, {"kw": [63, 79], "at": 112, "through": 188}, {"kw": [22, 29], "at": 113, "through": 196}, {"kw": [92, 106], "at": 162, "through": 203}])
})

test('换工作目录仍可查看配套资料', async () => {
  const entry = fileURLToPath(new URL('./inspect-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [entry], { cwd: tmpdir(), encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).frames, 13)
})

test('坏的设备来件报告具体文件和序号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'device-input-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(join(directory, 'site.json'), '{}')
  await writeFile(join(directory, 'telemetry.json'), '{"events":[{"type":"no-device"}]}')
  await assert.rejects(loadInputs(directory), /telemetry\.json.*第 1 条/u)
})
