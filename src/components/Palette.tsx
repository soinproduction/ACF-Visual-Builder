import type { DragPaletteData } from '../lib/types'

type PaletteProps = {
  onAddField: (type: DragPaletteData['type']) => void
  onOpenPicker: () => void
}

export function Palette({ onAddField, onOpenPicker }: PaletteProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Field Palette</h2>
        <p>Open the component picker to add fields faster. Quick actions below cover the most common blocks.</p>
      </div>

      <div className="quick-actions">
        <button type="button" className="primary" onClick={onOpenPicker}>
          Open Component Picker
        </button>
        <button type="button" onClick={() => onAddField('wysiwyg')}>
          + Editor
        </button>
        <button type="button" onClick={() => onAddField('image')}>
          + Image
        </button>
        <button type="button" onClick={() => onAddField('repeater')}>
          + Repeater
        </button>
        <button type="button" onClick={() => onAddField('flexible_content')}>
          + Flexible
        </button>
      </div>
    </section>
  )
}
