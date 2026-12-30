/** Seconds in a "m:ss" or "h:mm:ss" length, or null when it cannot be read. */
function lengthSeconds(length: string) {
  const parts = length.split(':').map(Number)
  if (parts.some(Number.isNaN)) return null
  return parts.reduce((total, part) => total * 60 + part, 0)
}

/** "1:36" as an ISO 8601 duration, for <time dateTime>. */
export function isoDuration(length: string) {
  const seconds = lengthSeconds(length)
  if (seconds === null) return undefined
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${seconds % 60}S`
}

/** "1:49" as "1 min 49 sec"; under a minute, just "44 sec". */
export function readableDuration(length: string) {
  const seconds = lengthSeconds(length)
  if (seconds === null) return length
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h && `${h} hr`, m && `${m} min`, (s || !(h || m)) && `${s} sec`].filter(Boolean).join(' ')
}
