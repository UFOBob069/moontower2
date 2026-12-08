'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Play } from 'lucide-react'
import { episodeMinutes } from '@/lib/podcast-shared'

type EpisodeCard = {
  id: string; number: number | null; name: string; image: string; path: string;
  role: string; category: string; topic: string; duration: string; isLatest: boolean;
}

const categories = ['All conversations', 'Building businesses', 'Austin & culture', 'Bitcoin & investing']
export default function EpisodeExplorer({ episodes }: { episodes: EpisodeCard[] }) {
  const [category, setCategory] = useState(categories[0])
  const [expanded, setExpanded] = useState(false)
  const matching = episodes.filter(episode => category === categories[0] || episode.category === category)
  const shown = expanded ? matching : matching.slice(0, 3)
  return <>
    <div className="episode-filters" role="group" aria-label="Filter conversations by topic">{categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => {setCategory(item); setExpanded(false)}}>{item}</button>)}</div>
    <p className="sr-only" role="status">Showing {shown.length} of {matching.length} selected conversations</p>
    <div className="episode-grid">{shown.map(episode => {
      return <article className="episode-card" key={episode.id}>
        <a href={episode.path} className="episode-image" aria-label={'Listen to ' + episode.name + ', episode ' + episode.number}><Image src={episode.image} alt={episode.name} fill sizes="(max-width: 480px) 100vw, (max-width: 760px) 50vw, 33vw" /><span className="episode-tag">{episode.isLatest ? 'LATEST · ' : ''}EP. {episode.number}</span><span className="play-disc"><Play size={22} fill="currentColor" aria-hidden="true" /></span></a>
        <div className="episode-meta"><span>{episode.isLatest ? 'Latest conversation' : episode.category}</span><span>{episodeMinutes(episode.duration)} MIN</span></div>
        <h3><a href={episode.path}>{episode.name}</a></h3>{episode.role && <p className="guest-role">{episode.role}</p>}<p className="episode-topic">{episode.topic}</p><a className="episode-listen" href={episode.path}><Play size={13} fill="currentColor" aria-hidden="true" /> Listen to the conversation</a>
      </article>
    })}</div>
    {matching.length > 3 && <button className="button more-button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show fewer conversations' : 'Meet more guests'}</button>}
  </>
}
