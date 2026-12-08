import test from 'node:test'
import assert from 'node:assert/strict'
import { parseArchive } from '../lib/feed-episodes.mjs'
import { parseLatestEpisode } from '../lib/latest-feed.mjs'

const rss = items => `<?xml version="1.0"?><rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>Podcast</title>${items}</channel></rss>`
const item = (id, title, extra = '') => `<item><guid>${id}</guid><title>${title}</title><pubDate>2026-12-01</pubDate><description>Guest conversation.</description><enclosure url="https://example.com/${id}.mp3" type="audio/mpeg"/><itunes:duration>00:51:45</itunes:duration>${extra}</item>`
const now = Date.parse('2026-12-08')

test('imports Riverside-style episodes without publisher links in both consumers', async () => {
  const xml = rss(item('new-guest', 'Episode 192: New guest'))
  const archive = await parseArchive(xml, [], now)
  const latest = await parseLatestEpisode(xml, now)
  assert.equal(archive.episodes[0].url, 'https://example.com/new-guest.mp3')
  assert.equal(latest.id, archive.episodes[0].id)
  assert.equal(latest.slug, archive.episodes[0].slug)
  assert.equal(latest.duration, '00:51:45')
  assert.deepEqual(await parseArchive(xml, archive.episodes, now), archive)
})

test('preserves URLs when titles change and retains episodes omitted by a truncated feed', async () => {
  const old = await parseArchive(rss(item('first', 'Episode 1: Original', '<link>https://example.com/first</link>') + item('second', 'Episode 2: Second')), [], now)
  const updated = await parseArchive(rss(item('first', 'Episode 1: Renamed')), old.episodes, now)
  assert.equal(updated.episodes.length, 2)
  assert.equal(updated.episodes.find(x => x.id === 'first').slug, old.episodes.find(x => x.id === 'first').slug)
  assert.equal(updated.episodes.find(x => x.id === 'first').url, 'https://example.com/first')
})

test('a later publisher link updates the entry without changing its identity or slug', async () => {
  const old = await parseArchive(rss(item('first', 'Episode 1: Guest')), [], now)
  const updated = await parseArchive(rss(item('first', 'Episode 1: Revised', '<link>https://example.com/episode</link>')), old.episodes, now)
  assert.equal(updated.episodes[0].slug, old.episodes[0].slug)
  assert.equal(updated.episodes[0].url, 'https://example.com/episode')
})

test('rejects invalid, empty, duplicate, or unsafe feeds without mutating saved episodes', async () => {
  const old = (await parseArchive(rss(item('saved', 'Episode 1: Saved')), [], now)).episodes
  const unchanged = structuredClone(old)
  for (const xml of [rss(''), 'broken', rss(item('duplicate', 'Episode 2') + item('duplicate', 'Episode 3')), rss(item('bad', 'Episode 4', '<link>javascript:alert(1)</link>')), rss(item('bad', 'Episode 4').replace('00:51:45', 'bad'))]) {
    await assert.rejects(parseArchive(xml, old, now))
    assert.deepEqual(old, unchanged)
  }
})

test('excludes future episodes and retains distinct entries with the same episode number', async () => {
  const archive = await parseArchive(rss(item('one', 'Episode 123: One') + item('two', 'Episode 123: Two') + item('future', 'Episode 999: Future').replace('2026-12-01', '2027-01-01')), [], now)
  assert.equal(archive.episodes.length, 2)
  assert.ok(archive.episodes.every(x => x.number === 123))
})
