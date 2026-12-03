import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// Release policy uses stable numeric SemVer. Prerelease/tag publishing is separate.
function stableParts(value) {
  if (
    typeof value !== 'string' ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)
  ) {
    return null
  }
  return value.split('.').map(BigInt)
}

export function isReleaseIncrease(before, after) {
  const base = stableParts(before)
  const next = stableParts(after)
  if (!base || !next) return false
  for (let i = 0; i < base.length; i++) {
    if (next[i] !== base[i]) return next[i] > base[i]
  }
  return false
}

export function checkRelease(base) {
  if (!/^[a-f0-9]{40}$/.test(base ?? ''))
    throw new Error('Expected exact base commit SHA')
  const before = JSON.parse(
    execFileSync('git', ['show', `${base}:package.json`], { encoding: 'utf8' }),
  )
  const after = JSON.parse(readFileSync('package.json', 'utf8'))
  if (!isReleaseIncrease(before.version, after.version)) {
    throw new Error(
      `Same-PR release bump required: ${before.version} -> ${after.version}`,
    )
  }
  console.log(`Release version: ${before.version} -> ${after.version}`)
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    checkRelease(process.argv[2])
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
