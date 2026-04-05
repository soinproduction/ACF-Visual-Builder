import { palette } from '../lib/schema'
import type { DragPaletteData } from '../lib/types'

type ComponentPickerModalProps = {
  open: boolean
  onClose: () => void
  onPick: (type: DragPaletteData['type']) => void
}

export function ComponentPickerModal({ open, onClose, onPick }: ComponentPickerModalProps) {
  if (!open) {
    return null
  }

  const groups = palette.reduce<Record<string, Array<(typeof palette)[number]>>>((acc, item) => {
    acc[item.category] = acc[item.category] || []
    acc[item.category].push(item)
    return acc
  }, {})

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-window" onClick={(event) => event.stopPropagation()}>
        <div className="modal-window__header">
          <div>
            <p className="eyebrow">Component Picker</p>
            <h2>Add Field Or Layout Component</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-window__body">
          {Object.entries(groups).map(([category, items]) => (
            <section key={category} className="modal-group">
              <h3>{category}</h3>
              <div className="modal-grid">
                {items.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    className="modal-card"
                    onClick={() => {
                      onPick(item.type)
                      onClose()
                    }}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.description}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
