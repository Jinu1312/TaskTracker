import { LoaderCircle, Save } from 'lucide-react'

// aria-disabled rather than disabled: a disabled button drops keyboard focus,
// which would be lost if the save fails. The form itself ignores repeat submits.
export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button type="submit" aria-disabled={saving}>
      {saving ? <LoaderCircle className="spinner" size={20} /> : <Save size={20} />}
      {saving ? 'Saving…' : 'Save'}
    </button>
  )
}
