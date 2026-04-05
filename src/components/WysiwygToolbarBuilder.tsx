import { DndContext, DragEndEvent, DragStartEvent, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { useState } from 'react'

type WysiwygToolbarBuilderProps = {
  activeTools: string[]
  availableTools: string[]
  onChange: (tools: string[]) => void
}

function AvailableTool({ tool, disabled }: { tool: string; disabled: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `available:${tool}`,
    data: {
      source: 'available',
      tool,
    },
    disabled,
  })

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`chip ${disabled ? 'is-disabled' : ''}`}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.55 : disabled ? 0.45 : 1,
      }}
      {...listeners}
      {...attributes}
    >
      {tool}
    </button>
  )
}

function ActiveTool({ tool, onRemove }: { tool: string; onRemove: (tool: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `active:${tool}`,
    data: {
      source: 'active',
      tool,
    },
  })

  return (
    <button
      ref={setNodeRef}
      type="button"
      className="chip is-active"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.55 : 1,
      }}
      onDoubleClick={() => onRemove(tool)}
      title="Drag to reorder, double click to remove"
      {...listeners}
      {...attributes}
    >
      {tool}
    </button>
  )
}

function DropArea({ id, title, hint, children }: { id: string; title: string; hint: string; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div ref={setNodeRef} className={`toolbar-dropzone ${isOver ? 'is-over' : ''}`}>
      <div className="toolbar-dropzone__head">
        <strong>{title}</strong>
        <span>{hint}</span>
      </div>
      {children}
    </div>
  )
}

export function WysiwygToolbarBuilder({ activeTools, availableTools, onChange }: WysiwygToolbarBuilderProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const [draggingTool, setDraggingTool] = useState<string | null>(null)

  const handleDragStart = (event: DragStartEvent) => {
    const tool = event.active.data.current?.tool
    setDraggingTool(typeof tool === 'string' ? tool : null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingTool(null)
    const activeTool = event.active.data.current?.tool as string | undefined
    const overId = event.over?.id ? String(event.over.id) : null

    if (!activeTool || !overId) {
      return
    }

    if (overId === 'toolbar-active-drop' && !activeTools.includes(activeTool)) {
      onChange([...activeTools, activeTool])
      return
    }

    if (overId === 'toolbar-available-drop') {
      onChange(activeTools.filter((tool) => tool !== activeTool))
      return
    }

    if (overId.startsWith('active:')) {
      const overTool = overId.replace('active:', '')
      const activeIndex = activeTools.indexOf(activeTool)
      const overIndex = activeTools.indexOf(overTool)

      if (activeIndex === -1) {
        onChange([...activeTools.slice(0, Math.max(overIndex, 0)), activeTool, ...activeTools.slice(Math.max(overIndex, 0))])
        return
      }

      if (overIndex !== -1 && activeIndex !== overIndex) {
        onChange(arrayMove(activeTools, activeIndex, overIndex))
      }
    }
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="toolbar-builder">
        <DropArea id="toolbar-active-drop" title="Active Toolbar" hint="Drag here to add tools. Drag inside to reorder.">
          <SortableContext items={activeTools.map((tool) => `active:${tool}`)} strategy={horizontalListSortingStrategy}>
            <div className="chip-list">
              {activeTools.length > 0 ? activeTools.map((tool) => <ActiveTool key={tool} tool={tool} onRemove={(item) => onChange(activeTools.filter((toolName) => toolName !== item))} />) : <div className="toolbar-empty">Drop tools here</div>}
            </div>
          </SortableContext>
        </DropArea>

        <DropArea id="toolbar-available-drop" title="Available Tools" hint="Drag into Active Toolbar or click a tool to add it.">
          <div className="chip-list">
            {availableTools.map((tool) => (
              <span key={tool} onClick={() => (!activeTools.includes(tool) ? onChange([...activeTools, tool]) : undefined)}>
                <AvailableTool tool={tool} disabled={activeTools.includes(tool)} />
              </span>
            ))}
          </div>
        </DropArea>

        {draggingTool ? <div className="toolbar-status">Dragging: {draggingTool}</div> : null}
      </div>
    </DndContext>
  )
}
