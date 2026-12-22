#!/usr/bin/env node
/**
 * Download the primaryImage of every painting shown on / into a folder
 * outside the repo, named <slug>.<ext>, at 1200 px or less on the long edge.
 *
 * Uses the same series allowlist as lib/siteSeries.ts.
 *
 *   node scripts/download-painting-images.mjs [OUT_DIR]
 *
 * Default OUT_DIR: ../tmp/ach-accent-images (sibling of the repo).
 * Reads PAYLOAD_API_URL from the environment or .env.local. Never prints it.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_OUT = resolve(ROOT, '..', 'tmp', 'ach-accent-images')
const MAX_EDGE = 1200
const UA = 'Mozilla/5.0'

function loadEnvLocal() {
  const path = join(ROOT, '.env.local')
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq < 1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

function siteSeriesSlugs() {
  const source = readFileSync(join(ROOT, 'lib', 'siteSeries.ts'), 'utf8')
  const block = source.match(/SITE_SERIES_SLUGS\s*=\s*\[([\s\S]*?)\]/)
  if (!block) throw new Error('Could not read SITE_SERIES_SLUGS from lib/siteSeries.ts')
  return [...block[1].matchAll(/'([^']+)'/g)].map((match) => match[1])
}

function payloadBaseUrl() {
  const base = (process.env.PAYLOAD_API_URL || process.env.NEXT_PUBLIC_PAYLOAD_API_URL || '')
    .replace(/\/$/, '')
  if (!base) throw new Error('PAYLOAD_API_URL is not set')
  return base
}

function mediaUrl(media, baseUrl) {
  if (!media) return undefined
  const raw = typeof media === 'string' ? media : media.url
  if (!raw) return undefined
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  if (raw.startsWith('/')) return `${baseUrl}${raw}`
  return raw
}

function extensionFor(url, contentType) {
  const fromUrl = extname(new URL(url).pathname).toLowerCase()
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(fromUrl)) {
    return fromUrl === '.jpeg' ? '.jpg' : fromUrl
  }
  if (contentType?.includes('png')) return '.png'
  if (contentType?.includes('webp')) return '.webp'
  return '.jpg'
}

function constrainLongEdge(filePath) {
  const probe = spawnSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', filePath], {
    encoding: 'utf8',
  })
  if (probe.status !== 0) {
    throw new Error(`sips could not read ${filePath}`)
  }
  const width = Number((probe.stdout.match(/pixelWidth:\s*(\d+)/) || [])[1])
  const height = Number((probe.stdout.match(/pixelHeight:\s*(\d+)/) || [])[1])
  if (!width || !height) throw new Error(`sips returned no size for ${filePath}`)
  if (Math.max(width, height) <= MAX_EDGE) return
  const resized = spawnSync('sips', ['-Z', String(MAX_EDGE), filePath], { encoding: 'utf8' })
  if (resized.status !== 0) {
    throw new Error(`sips could not resize ${filePath}`)
  }
}

async function fetchJson(url) {
  const headers = { Accept: 'application/json', 'User-Agent': UA }
  if (process.env.PAYLOAD_API_KEY) {
    headers.Authorization = `users API-Key ${process.env.PAYLOAD_API_KEY}`
  }
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`Payload fetch failed: ${res.status}`)
  return res.json()
}

async function fetchBytes(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`Image fetch failed: ${res.status} ${url}`)
  return {
    bytes: Buffer.from(await res.arrayBuffer()),
    contentType: res.headers.get('content-type') || '',
  }
}

async function main() {
  loadEnvLocal()
  const outDir = resolve(process.argv[2] || DEFAULT_OUT)
  mkdirSync(outDir, { recursive: true })

  const baseUrl = payloadBaseUrl()
  const params = new URLSearchParams({
    'where[status][equals]': 'published',
    limit: '500',
    depth: '1',
  })
  siteSeriesSlugs().forEach((slug, index) => {
    params.set(`where[seriesSlug][in][${index}]`, slug)
  })

  const payload = await fetchJson(`${baseUrl}/api/artworks?${params}`)
  const docs = payload.docs ?? []
  let saved = 0
  let skipped = 0

  for (const doc of docs) {
    const slug = doc.slug
    const url = mediaUrl(doc.primaryImage ?? doc.image, baseUrl)
    if (!slug || !url) {
      skipped += 1
      console.log(`skip ${slug || '(no slug)'}: no primaryImage`)
      continue
    }
    const { bytes, contentType } = await fetchBytes(url)
    const filePath = join(outDir, `${slug}${extensionFor(url, contentType)}`)
    writeFileSync(filePath, bytes)
    constrainLongEdge(filePath)
    saved += 1
    console.log(`saved ${slug}`)
  }

  console.log(`done saved=${saved} skipped=${skipped} dir=${outDir}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
