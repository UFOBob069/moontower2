import { getLatestEpisode } from '@/lib/latest-episode'

export const revalidate = 86400

export async function GET() {
  return Response.json(await getLatestEpisode())
}
