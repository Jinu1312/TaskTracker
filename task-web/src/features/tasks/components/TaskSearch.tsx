import { useRef } from 'react'
import { ClearIcon, SearchIcon } from '../../../assets/icons'
import { SEARCH_CLEAR_LABEL, SEARCH_LABEL, SEARCH_MAX_LENGTH } from '../utility/constants/task-filter.constants'

interface Props {
  text: string
  onTextChange: (text: string) => void
  onClear: () => void
}

export function TaskSearch({ text, onTextChange, onClear }: Props) {
  const input = useRef<HTMLInputElement>(null)

  function handleClear() {
    onClear()
    // The clear button is about to disappear, and would take keyboard focus with it.
    input.current?.focus()
  }

  return (
    <div className="field" role="search">
      <label htmlFor="task-search">{SEARCH_LABEL}</label>
      <div className="input-with-icon task-search">
        <SearchIcon />
        <input
          ref={input}
          id="task-search"
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          maxLength={SEARCH_MAX_LENGTH}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
        />
        {text && (
          <button type="button" className="button-icon" aria-label={SEARCH_CLEAR_LABEL} onClick={handleClear}>
            <ClearIcon />
          </button>
        )}
      </div>
    </div>
  )
}
