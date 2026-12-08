import { createHash } from 'node:crypto'
import Parser from 'rss-parser'

export const feedUrl = 'https://anchor.fm/s/140e55d8/podcast/rss'
export const webUrl = value => {
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid feed link')
  return url.href
}
const slugify = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function normalizeEpisode(item, existing) {
  const title = item.title?.trim()
  const audio = webUrl(item.enclosure?.url)
  const id = item.guid || item.link || audio
  if (!title || !id) throw new Error('Missing episode title or ID')
  const date = new Date(item.isoDate || item.pubDate).toISOString()
  const description = item.content || item.itunes?.summary || item.contentSnippet || ''
  if (!description.trim()) throw new Error(`Missing description: ${title}`)
  const parts = String(item.itunes?.duration || '').split(':').map(Number)
  const seconds = parts.reduce((total, part) => total * 60 + part, 0)
  if (parts.some(part => !Number.isFinite(part) || part < 0) || seconds <= 0) throw new Error('Invalid episode duration')
  // A publisher page is optional in RSS. Keep an existing one, or use the playable audio.
  const url = webUrl(item.link?.trim() || existing?.url || audio)
  const slug = existing?.slug || `${slugify(title).slice(0, 110).replace(/-$/, '')}-${createHash('sha256').update(id).digest('hex').slice(0, 8)}`
  return {
    id, slug, number: Number(title.match(/^Episode\s+(\d+)/i)?.[1]) || null,
    title, description, date,
    duration: [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(part => String(part).padStart(2, '0')).join(':'),
    url, audio, audioType: item.enclosure?.type || 'audio/mpeg',
    image: item.itunes?.image ? webUrl(item.itunes.image) : '/images/moontower-logo.jpg',
  }
}

export async function parseArchive(xml, previous = [], now = Date.now()) {
  const feed = await new Parser().parseString(xml)
  if (!feed.items.length) throw new Error('The feed is empty; the saved archive was not changed.')
  const merged = new Map(previous.map(episode => [episode.id, episode]))
  const usedIds = new Set()
  let published = 0
  for (const item of feed.items) {
    const date = Date.parse(item.isoDate || item.pubDate || '')
    if (!Number.isFinite(date)) throw new Error('Invalid episode publication date')
    if (date > now) continue
    const id = item.guid || item.link || item.enclosure?.url
    if (usedIds.has(id)) throw new Error('Duplicate feed ID; archive not changed.')
    usedIds.add(id)
    const episode = normalizeEpisode(item, merged.get(id))
    merged.set(episode.id, episode)
    published++
  }
  if (!published) throw new Error('No published episodes in feed')
  // RSS hosts can truncate feeds: never silently delete previously published pages.
  const episodes = [...merged.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.id.localeCompare(b.id))
  if (new Set(episodes.map(episode => episode.slug)).size !== episodes.length) throw new Error('Duplicate episode slug')
  return { feedUrl, episodes }
}
