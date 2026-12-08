import Parser from 'rss-parser'
import { normalizeEpisode } from './feed-episodes.mjs'

const parser = new Parser()

// Keep this parser independent of Next so feed failures can be tested offline.
export async function parseLatestEpisode(xml, now = Date.now()) {
  const feed = await parser.parseString(xml)
  const candidates = feed.items.filter(item => {
    const published = Date.parse(item.isoDate || item.pubDate || '')
    return item.title?.trim() && item.enclosure?.url && Number.isFinite(published) && published <= now && item.itunes?.episodeType !== 'trailer'
  }).sort((a, b) => Date.parse(b.isoDate || b.pubDate) - Date.parse(a.isoDate || a.pubDate))
  const item = candidates[0]
  if (!item) throw new Error('No published audio episode in feed')
  return normalizeEpisode(item)
}
