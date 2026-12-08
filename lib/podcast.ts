import archive from '@/data/archive.json'
import featured from '@/data/episodes.json'
import latest from '@/data/latest-episode.json'
import { editorial, descriptionParagraphs } from './podcast-shared'
export * from './podcast-shared'

const curated = [latest, ...featured]
export const episodes = archive.episodes.map(episode => {
  const selected = curated.find(item => item.url === episode.url)
  const info = selected ? editorial[selected.number] : undefined
  const paragraphs = descriptionParagraphs(episode.description)
  const name = info?.name || episode.title.replace(/^Episode\s+\d+\s*[:.\-]?\s*/i, '')
  const slug = info?.slug || episode.slug
  return {
    ...episode,
    name,
    role: info?.role || '',
    topic: info?.topic || '',
    category: info?.category || 'From the archive',
    searchTitle: info?.searchTitle || episode.title,
    image: selected?.image || episode.image,
    coverArt: episode.image.includes('podcast_uploaded_nologo') && !selected || episode.number === 191,
    label: episode.number ? `Episode ${episode.number}` : 'Trailer',
    slug, paragraphs, path: `/episodes/${slug}`,
  }
})

export function episodeDescription(episode: typeof episodes[number]) {
  const text = episode.paragraphs[0] || episode.title
  return text.length > 157 ? `${text.slice(0, 154).replace(/\s+\S*$/, '')}…` : text
}

// Daily feed imports automatically refresh the first three homepage cards.
const recent = episodes.filter(episode => episode.number !== null).slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 3)
export const homepageEpisodes = [...new Map([...recent, ...episodes.filter(episode => curated.some(item => item.url === episode.url))].map(episode => [episode.id, episode])).values()]
  .map(episode => ({
    id: episode.id, number: episode.number, name: episode.name, image: episode.image,
    path: episode.path, role: episode.role, category: episode.category,
    topic: episode.topic || episodeDescription(episode), duration: episode.duration,
    isLatest: episode.id === recent[0]?.id,
  }))
