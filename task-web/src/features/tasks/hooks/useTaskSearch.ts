import { useEffect, useRef, useState } from 'react'
import { SEARCH_DELAY_MS } from '../utility/constants/task-filter.constants'

/** Holds the text being typed, and passes on a trimmed term once typing stops. An empty term ends the search. */
export function useTaskSearch(onSearch: (term: string) => void) {
  const [text, setText] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const sentTerm = useRef('')

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function send(term: string) {
    sentTerm.current = term
    onSearch(term)
  }

  function changeText(next: string) {
    setText(next)
    window.clearTimeout(timer.current)

    const term = next.trim()
    // Adding a space, or undoing an edit before the wait is over, asks for nothing new.
    if (term === sentTerm.current) return
    if (term) timer.current = window.setTimeout(() => send(term), SEARCH_DELAY_MS)
    else send('')
  }

  return { text, changeText, clear: () => changeText('') }
}
