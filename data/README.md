# Homepage content sources

Verified on November 19, 2026.

- Public website: https://www.moontowerbusiness.com/
- Matching published source: https://github.com/UFOBob069/moontower2 (main, app/page.tsx). The local checkout still uses UFOBob069/moontower as origin; no remote was changed.
- Apple Podcasts US: https://podcasts.apple.com/us/podcast/moontower-business/id1507993317 — 5.0/5 from 17 ratings. Rating is a dated editorial snapshot, not a live API value.
- Official RSS: https://anchor.fm/s/140e55d8/podcast/rss — first episode February 18, 2020; 193 feed entries, latest numbered episode 191. Homepage conservatively says 190+ episodes and conversations began in 2020.
- Guest portraits, episode links, audio URL, and durations in episodes.json and latest-episode.json come from the official RSS feed. Display titles and summaries are editorial paraphrases in lib/podcast-shared.ts.
- Team biographies and profile links were adapted from the public website. Team photos and cover artwork were recovered from moontower2/public. The summit photograph was supplied by the user. The SpaceX groundbreaking photograph was restored from moontower2/public/spacex.jpg at the user’s request, with the original site’s identification of Joseph O’Bell and Elon Musk.

## Updating

The homepage begins with the three newest published numbered episodes from the synced archive, followed by curated favorites from episodes.json and lib/podcast-shared.ts. Its top latest-release banner and primary listening button link to the newest published episode page automatically. The homepage latest player and public `/api/latest-episode` endpoint refresh from the official RSS feed on demand, cached for one day. A failed refresh preserves the last successful cached result; a cold-start failure uses the newest saved archive episode. New episodes link to their publisher page until the archive is synced, so an update never points at a missing local page. Titles, descriptions, dates, audio, and duration update together. The daily archive workflow below publishes full episode pages; this request-time fallback requires no credentials. Recheck the Apple rating before publishing and update both the hero and footer if it changes.

Guest inquiries open the visitor's email client; the redesign does not use the legacy rental-related API routes. No messages are sent automatically.

## Episode pages

The full feed snapshot in `archive.json` contains 193 entries as of November 19, 2026, including the trailer. Every entry has a statically rendered `/episodes/[slug]` page. The seven curated pages retain their existing URLs, portraits, and editorial headings; other pages use the feed title, artwork, original description, audio, date, and duration.

Run `npm run sync:episodes` to fetch and validate the official RSS feed, then rebuild (`npm run build`) and deploy through the usual hosting workflow. This is also run automatically each day by the workflow below. The importer leaves the previous snapshot untouched if fetching or validation fails and preserves imported slugs by feed GUID when titles change. The automatic workflow validates the production build before publishing.

Feed GUIDs identify entries. Episode numbers come from published titles because some iTunes number fields disagree; both distinct entries titled Episode 123 are retained. The trailer has no invented episode number. The selected conversations stay curated; syncing the archive also refreshes the latest-player fallback. Eagan Ventures consumes the public latest-episode endpoint server-side.

The archive uses server-rendered GET search across titles and original descriptions, with 12 entries per page. Query and page state are shareable URLs. Empty results offer a reset, invalid page numbers are clamped, and search result URLs are marked noindex/follow. Normal archive pages and every episode appear in the sitemap. Original notes render as escaped text with clickable HTTP(S) links; no transcripts or new interview claims are generated.

Canonical URLs use https://www.moontowerbusiness.com. Update `siteUrl` in `lib/podcast-shared.ts` and `metadataBase` in `app/layout.tsx` if the production domain changes.

## Daily automatic publishing

The GitHub Actions workflow `.github/workflows/sync-episodes.yml` runs daily at **12:23 UTC** (6:23 a.m. Central standard time / 7:23 a.m. Central daylight time). GitHub may delay scheduled runs. You can also choose **Actions → Sync podcast episodes → Run workflow** on main to publish immediately.

The job installs locked dependencies, runs offline feed tests, imports the official RSS, and compares `data/archive.json`. An unchanged feed skips the build and deployment. A changed feed must pass a production build before the workflow commits the archive to main and waits for Vercel's deployment check. It uses GitHub's built-in workflow token, with no additional secrets. The automated commit identifies the bot as committer and the authorized project owner as author for Vercel Hobby compatibility. Pushes never overwrite concurrent changes.

The importer accepts episodes without publisher webpage links when their audio and description are valid. Those episodes get a local episode page and an accurately labeled direct-audio fallback. Feed GUIDs preserve identity when publisher links or titles change. Existing slugs and episodes omitted by a shortened feed are retained; future episodes are not imported early. Malformed/empty feeds fail without replacing the last successful archive. The homepage, full archive, episode pages, and sitemap update in the same deployment. Eagan Ventures picks up the shared latest-episode endpoint through its existing cache.

GitHub disables public-repository schedules after 60 days without repository activity. After 30 quiet days, a successful unchanged-feed run records a small `.github/podcast-sync-heartbeat` commit to keep daily checks active. Vercel's ignore script skips only commits changing that one file, so the heartbeat does not rebuild the site. Normal content and code commits still deploy.

If a run fails, check its Actions logs and rerun it after addressing the cause. The previous successful Vercel deployment remains online. Deliberate removal of an old episode requires an explicit archive edit; feed truncation alone never removes published pages.
