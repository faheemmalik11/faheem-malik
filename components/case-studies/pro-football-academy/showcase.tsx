'use client'

import { Bars, Checks, DetailList, Note, Stats, toneText } from '../showcase/primitives'
import { ShowcasePreview } from '../showcase/preview'
import { Showcase } from '../showcase/showcase'
import type { Mark, Row, Selection, ShowcaseConfig, Tone } from '../showcase/types'
import { jobs, linkCopy, players, progress, uploads, type JobState, type LinkState } from './data'

const linkTone: Record<LinkState, Tone> = { linked: 'positive', ready: 'accent', taken: 'muted', expired: 'warning' }
const jobCopy: Record<JobState, { label: string; mark: Mark; tone: Tone }> = {
  running: { label: 'Transcoding', mark: 'running', tone: 'accent' },
  done: { label: 'HLS ready', mark: 'done', tone: 'positive' },
  queued: { label: 'Queued', mark: 'open', tone: 'muted' },
  retrying: { label: 'Retrying', mark: 'review', tone: 'warning' },
}

const playerOf = (selection: Selection) => players.find((player) => player.id === selection.thread) ?? players[0]
const uploadById = new Map(uploads.map((upload) => [upload.id, upload]))
const jobOfUpload = (uploadId: string) => jobs.find((job) => job.upload === uploadId)

/** The row the visitor chose if it lives in this panel, otherwise the thread's first. */
function pick<T extends { id: string }>(items: T[], selection: Selection, inThread: (item: T) => boolean) {
  return items.find((item) => item.id === selection.focus) ?? items.find(inThread) ?? null
}

const playerRows: Row[] = players.map((player) => ({
  id: player.id,
  thread: player.id,
  title: player.name,
  meta: player.group,
  icon: 'user',
  status: { label: linkCopy[player.link].label, tone: linkTone[player.link] },
}))

const uploadRows: Row[] = uploads.map((upload) => ({
  id: upload.id,
  thread: upload.player,
  title: upload.file,
  titleMono: true,
  meta: upload.at,
  icon: 'film',
  ...(upload.blocked
    ? { status: { label: 'Refused before upload', tone: 'danger' as const } }
    : { subtitle: `${upload.size} · ${upload.device}` }),
  linkLabel: 'player',
}))

const jobRows: Row[] = jobs.map((job) => {
  const upload = uploadById.get(job.upload)!
  const copy = jobCopy[job.state]
  return {
    id: job.id,
    thread: upload.player,
    title: job.id,
    titleMono: true,
    meta:
      job.state === 'running'
        ? `${Math.round((job.progress ?? 0) * 100)}%`
        : job.state === 'done'
          ? job.took
          : job.state === 'retrying'
            ? job.attempts.replace(' of ', '/')
            : 'waiting',
    metaTone: copy.tone,
    mark: copy.mark,
    status: { label: `${copy.label} · ${upload.file}`, tone: copy.tone },
    progress: job.state === 'running' ? job.progress : undefined,
  }
})

export const proFootballAcademy: ShowcaseConfig = {
  description:
    'An interactive illustration of the Pro Football Academy platform with fictional players: an academy account is linked, training videos are uploaded, transcoded by background jobs, and turned into player progress.',
  window: {
    title: 'pfa.platform',
    context: { label: 'Academy', value: 'Riverside FC' },
    status: { label: '3 workers online', tone: 'positive' },
  },
  theme: { accent: '#1f55d6' },
  intro:
    'One family account, several academy players. Their drills become streamable sessions in the background. Choose a stage, a player, a video or a job.',
  stages: [
    {
      id: 'link',
      command: 'account.link',
      summary: 'Email, code, player',
      icon: 'link',
      detail:
        'A parent signs up once, verifies an email code, and links each child’s academy profile. A profile that cannot be linked says why instead of disappearing.',
    },
    {
      id: 'upload',
      command: 'video.upload',
      summary: 'Drills from iOS and Android',
      icon: 'upload',
      detail:
        'The app sends video straight to storage with a signed URL. The API only records it, so a large file never holds a request open.',
    },
    {
      id: 'transcode',
      command: 'job.transcode',
      summary: 'BullMQ · Redis · FFmpeg',
      icon: 'queue',
      detail:
        'Every upload becomes a BullMQ job in Redis. Workers run FFmpeg to HLS renditions outside the request cycle, and a failed job retries with backoff.',
    },
    {
      id: 'progress',
      command: 'player.progress',
      summary: 'Sessions and match data',
      icon: 'chart',
      detail:
        'Finished sessions feed the player’s progress next to live scores and results from Highlightly. Each academy sees only its own players.',
    },
  ],
  initialFocus: 'p-john',
  panels: [
    {
      stage: 'link',
      title: 'Academy players',
      rows: playerRows,
      detail: (selection) => {
        const player = playerOf(selection)
        return (
          <>
            <DetailList
              items={[
                { label: 'Academy ID', value: player.academyId },
                { label: 'Group', value: `${player.group} · ${player.position}`, mono: false },
                { label: 'Email', value: player.email },
              ]}
            />
            <div className="mt-2">
              <Note lead={`${linkCopy[player.link].label}.`} tone={linkTone[player.link]}>
                {linkCopy[player.link].meaning}
              </Note>
            </div>
          </>
        )
      },
    },
    {
      stage: 'upload',
      title: 'Uploads',
      rows: uploadRows,
      detail: (selection) => {
        const upload = pick(uploads, selection, (item) => item.player === selection.thread)
        if (!upload) return <Note>No uploads from {playerOf(selection).name} yet.</Note>
        const job = jobOfUpload(upload.id)
        return (
          <DetailList
            items={[
              { label: 'Size', value: `${upload.size} · ${upload.device}`, mono: false },
              { label: 'Stored at', value: upload.blocked ? 'Never sent' : `raw/${upload.id}/${upload.file}` },
              upload.blocked
                ? { label: 'Outcome', value: upload.blocked, tone: 'danger', mono: false }
                : { label: 'Job', value: job?.id ?? '—', tone: 'accent' },
            ]}
          />
        )
      },
    },
    {
      stage: 'transcode',
      title: 'Processing queue',
      tag: 'BullMQ',
      rows: jobRows,
      detail: (selection) => {
        const job = pick(jobs, selection, (item) => uploadById.get(item.upload)?.player === selection.thread)
        if (!job) return <Note>No jobs for {playerOf(selection).name}.</Note>
        return (
          <>
            <Checks items={job.steps} />
            <div className="mt-2">
              <DetailList
                items={[
                  { label: 'Worker', value: job.worker ?? 'not picked up yet' },
                  { label: 'Attempts', value: job.attempts },
                ]}
              />
            </div>
          </>
        )
      },
    },
    {
      stage: 'progress',
      title: 'Player progress',
      count: 'last 8 weeks',
      view: (selection) => <ProgressView selection={selection} />,
    },
  ],
  trace: (selection) => {
    const player = playerOf(selection)
    const latest = uploads.find((upload) => upload.player === player.id && !upload.blocked)
    const job = latest ? jobOfUpload(latest.id) : undefined
    const ready = uploads.some(
      (upload) => upload.player === player.id && jobOfUpload(upload.id)?.state === 'done',
    )
    return {
      title: `Trace · ${player.name}`,
      events: [
        {
          name: player.link === 'linked' ? 'account.linked' : `account.${player.link}`,
          note: player.academyId,
          done: player.link === 'linked',
          tone: linkTone[player.link],
        },
        { name: latest ? 'video.uploaded' : 'video.none', note: latest?.file ?? 'nothing yet', done: Boolean(latest) },
        {
          name: job ? `job.${job.state}` : 'job.none',
          note: job ? job.id : 'no job',
          done: job?.state === 'done',
          tone: job ? jobCopy[job.state].tone : undefined,
        },
        { name: ready ? 'session.ready' : 'session.pending', note: ready ? 'streamable' : 'waiting', done: ready },
      ],
    }
  },
}

const outcomeTone = { W: 'positive', D: 'muted', L: 'danger' } as const

function ProgressView({ selection }: { selection: Selection }) {
  const player = playerOf(selection)
  const record = progress.find((item) => item.player === player.id)
  if (!record) {
    return (
      <div className="px-4 py-3.5 @xl:px-5">
        <Note lead={player.name}>
          has no sessions here.{' '}
          {player.link === 'linked' ? 'They appear after the first finished upload.' : 'Progress starts once the profile is linked.'}
        </Note>
      </div>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-3.5 @xl:px-5">
      <p className="text-[13px] font-medium text-ink">
        {player.name} <span className="font-normal text-ink-subtle">· {player.group}</span>
      </p>
      <Stats
        items={[
          { label: 'Sessions', value: String(record.sessions) },
          { label: 'Drill success', value: record.drillSuccess, tone: record.drillSuccess.startsWith('+') ? 'positive' : 'muted' },
          { label: 'Coach rating', value: record.rating },
        ]}
      />
      <Bars
        values={record.weekly}
        labels={record.weekly.map((_, i) => `W${i + 1}`)}
        caption={`Sessions per week for ${player.name}, last eight weeks`}
      />
      <div className="mt-auto">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-subtle">Matches · Highlightly</p>
        <ul className="mt-1.5 space-y-1">
          {record.results.map((result) => (
            <li key={result.opponent} className="flex items-baseline justify-between gap-3 text-[12px]">
              <span className="truncate text-ink-muted">{result.opponent}</span>
              <span className="shrink-0 font-mono tabular-nums text-ink">
                {result.score}{' '}
                <span className={toneText[outcomeTone[result.outcome]]}>{result.outcome}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function ProFootballAcademyShowcase() {
  return <Showcase config={proFootballAcademy} />
}

export function ProFootballAcademyPreview({ ratio }: { ratio?: string }) {
  return <ShowcasePreview config={proFootballAcademy} ratio={ratio} />
}
