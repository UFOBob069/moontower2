import { readFile, writeFile, rename } from 'node:fs/promises'
import { feedUrl, parseArchive } from '../lib/feed-episodes.mjs'

const destination = new URL('../data/archive.json', import.meta.url)
const previous = await readFile(destination, 'utf8').then(JSON.parse)
const response = await fetch(feedUrl, { signal: AbortSignal.timeout(30000) })
if (!response.ok) throw new Error(`Podcast feed returned ${response.status}`)
const archive = await parseArchive(await response.text(), previous.episodes)
const content = JSON.stringify(archive, null, 2) + '\n'
if (content === JSON.stringify(previous, null, 2) + '\n') {
  console.log('Podcast archive is already up to date.')
} else {
  // Validate the entire response before replacing the previous successful snapshot.
  const temporary = new URL('../data/archive.json.tmp', import.meta.url)
  await writeFile(temporary, content)
  await rename(temporary, destination)
  console.log(`Saved ${archive.episodes.length} episodes. Rebuild to publish the refreshed archive.`)
}
