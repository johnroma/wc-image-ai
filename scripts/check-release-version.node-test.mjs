import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { isReleaseIncrease } from './check-release-version.mjs'

for (const [before, after, expected] of [
  ['0.7.0', '0.7.1', true],
  ['0.7.9', '0.7.10', true],
  ['0.7.0', '0.8.0', true],
  ['0.7.0', '1.0.0', true],
  ['0.7.0', '0.7.0', false],
  ['0.7.10', '0.7.9', false],
  ['0.7.0', '0.6.99', false],
  ['0.7.0', '0.7.1-beta.1', false],
  ['0.7.0', '0.07.1', false],
  ['broken', '0.7.1', false],
]) {
  test(`${before} -> ${after}: ${expected}`, () => {
    assert.equal(isReleaseIncrease(before, after), expected)
  })
}

test('CLI compares real base commit against current package and fails without a bump', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wc-version-'))
  const script = fileURLToPath(
    new URL('./check-release-version.mjs', import.meta.url),
  )
  try {
    execFileSync('git', ['init', '-q', dir])
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ version: '0.7.0' }),
    )
    execFileSync('git', ['add', 'package.json'], { cwd: dir })
    execFileSync(
      'git',
      [
        '-c',
        'user.name=Fixture',
        '-c',
        'user.email=fixture@example.invalid',
        'commit',
        '-qm',
        'base',
      ],
      { cwd: dir },
    )
    const base = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: dir,
      encoding: 'utf8',
    }).trim()
    assert.equal(
      spawnSync(process.execPath, [script, base], { cwd: dir }).status,
      1,
    )
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ version: '0.7.1' }),
    )
    assert.equal(
      spawnSync(process.execPath, [script, base], { cwd: dir }).status,
      0,
    )
    assert.equal(
      spawnSync(process.execPath, [script, '--bad-ref'], { cwd: dir }).status,
      1,
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
