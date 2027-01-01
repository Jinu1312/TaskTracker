import type { TaskActivity } from '../types'
import {
  ACTIVITY_TEXT,
  CHANGED_BY_OTHER,
  CHANGED_BY_YOU,
  OTHER_DETAILS_LABEL,
  STATUS_NAMES,
} from '../utility/constants/history.constants'

const formatTime = (at: string) =>
  new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

interface Props {
  /** Newest first, as the API sends them. */
  activities: TaskActivity[]
  currentUserId?: string
}

export function HistoryTimeline({ activities, currentUserId }: Props) {
  return (
    <ol className="timeline">
      {activities.map(({ id, action, details, userId, at }) => {
        // An action added to the API later still shows, in the API's own words.
        const text = ACTIVITY_TEXT.get(action) ?? { title: action, detailsLabel: OTHER_DETAILS_LABEL }
        const value = action === 'status changed' ? (STATUS_NAMES.get(details ?? '') ?? details) : details
        return (
          <li key={id} className="timeline-entry">
            <p className="timeline-title">{text.title}</p>
            {value && (
              <p className="timeline-details">
                {text.detailsLabel}: <strong>{value}</strong>
              </p>
            )}
            <p className="timeline-meta">
              {userId === currentUserId ? CHANGED_BY_YOU : CHANGED_BY_OTHER} ·{' '}
              <time dateTime={at}>{formatTime(at)}</time>
            </p>
          </li>
        )
      })}
    </ol>
  )
}
