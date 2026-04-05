import type { ReactNode } from 'react'
import { createDropZoneId, findNodePath, ROOT_DROP_ZONE } from '../lib/tree'
import type { BuilderNode } from '../lib/types'

type DropZoneProps = {
  id: string
  title: string
  hint: string
  children?: ReactNode
}

function DropZone({ id, title, hint, children }: DropZoneProps) {
  return (
    <div data-zone={id} className="drop-zone">
      <div className="drop-zone__head">
        <strong>{title}</strong>
        <span>{hint}</span>
      </div>
      {children}
    </div>
  )
}

type MoveDirection = -1 | 1

type NestedPreviewProps = {
  nodes: BuilderNode[]
  selectedId: string | null
  onSelect: (nodeId: string) => void
  depth?: number
}

function NestedPreview({ nodes, selectedId, onSelect, depth = 0 }: NestedPreviewProps) {
  if (nodes.length === 0) {
    return null
  }

  return (
    <div className={`nested-preview nested-preview--depth-${Math.min(depth, 3)}`}>
      <div className="nested-preview__grid">
        {nodes.map((child) => {
          const span = Math.max(1, Math.min(12, child.span))
          const rows = Math.max(1, child.adminRowSpan)
          const isContainer = ['group', 'repeater', 'flexible_content', 'layout'].includes(child.type)

          return (
            <button
              key={child.id}
              type="button"
              className={`nested-card nested-card--depth-${Math.min(depth + 1, 3)} ${isContainer ? 'nested-card--container' : 'nested-card--leaf'} ${selectedId === child.id ? 'is-selected' : ''}`}
              style={{
                gridColumn: `span ${span}`,
                gridRow: `span ${rows}`,
              }}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(child.id)
              }}
            >
              <div className="nested-card__head">
                <strong>{child.label || child.name}</strong>
                <span>{child.type}</span>
              </div>
              <div className="nested-card__meta">
                <small>span {span}</small>
                <small>rows {rows}</small>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

type GridCardProps = {
  node: BuilderNode
  selectedId: string | null
  onSelect: (nodeId: string) => void
  onDelete: (nodeId: string) => void
  depth?: number
}

function GridCard({ node, selectedId, onSelect, onDelete, depth = 0 }: GridCardProps) {
  const isContainer = ['group', 'repeater', 'flexible_content', 'layout'].includes(node.type)
  const span = Math.max(1, Math.min(12, node.span))
  const rows = Math.max(1, node.adminRowSpan)

  return (
    <div
      className={`grid-card grid-card--depth-${Math.min(depth, 3)} grid-card--${node.type} ${isContainer ? 'grid-card--container' : 'grid-card--leaf'} ${selectedId === node.id ? 'is-selected' : ''}`}
      style={{
        gridColumn: `span ${span}`,
        gridRow: `span ${rows}`,
      }}
      onClick={() => onSelect(node.id)}
    >
      <div className="grid-card__handle">
        <span>{node.type.replace(/_/g, ' ')}</span>
        <div className="grid-card__actions">
          <code>{node.name}</code>
          <button
            type="button"
            className="icon-button"
            onClick={(event) => {
              event.stopPropagation()
              onDelete(node.id)
            }}
            title="Remove node"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid-card__title">
        <strong>{node.label || node.name}</strong>
        <small>{node.type}</small>
      </div>

      <div className="grid-card__meta">
        <span>{span}</span>
        <span>{rows}</span>
        <span>flow</span>
      </div>

      {isContainer && node.children.length > 0 ? (
        <NestedPreview nodes={node.children} selectedId={selectedId} onSelect={onSelect} depth={depth} />
      ) : null}
    </div>
  )
}

type CanvasProps = {
  nodes: BuilderNode[]
  selectedId: string | null
  onSelect: (nodeId: string) => void
  adminGridColumns: number
  onDelete: (nodeId: string) => void
}

export function Canvas({ nodes, selectedId, onSelect, adminGridColumns, onDelete }: CanvasProps) {
  const selectedPath = findNodePath(nodes, selectedId)
  const selectedNode = selectedPath[selectedPath.length - 1] ?? null
  const parentNode = selectedPath.length > 1 ? selectedPath[selectedPath.length - 2] : null

  const focusedPreviewNodes =
    selectedNode && ['group', 'repeater', 'flexible_content', 'layout'].includes(selectedNode.type)
      ? selectedNode.children
      : parentNode
        ? parentNode.children
        : []

  const focusedPreviewTitle =
    selectedNode && ['group', 'repeater', 'flexible_content', 'layout'].includes(selectedNode.type)
      ? `${selectedNode.label || selectedNode.name} Contents`
      : parentNode
        ? `${parentNode.label || parentNode.name} Contents`
        : ''

  return (
    <section className="panel panel--canvas">
      <div className="panel__header panel__header--canvas">
        <div>
          <h2>Section Board</h2>
          <p>Blocks flow left to right. Width controls columns, and rows stay optional for taller fields.</p>
        </div>
        <div className="canvas-legend">
          <span>Span</span>
          <span>Rows</span>
          <span>Flow</span>
        </div>
      </div>

      <DropZone
        id={ROOT_DROP_ZONE}
        title="Admin Grid Preview"
        hint="Root level preview. Blocks flow automatically to the next row."
      >
          <div className="admin-grid" style={{ gridTemplateColumns: `repeat(${adminGridColumns}, minmax(0, 1fr))` }}>
          {Array.from({ length: adminGridColumns }).map((_, index) => (
            <div key={index} className="admin-grid__column-label">
              {index + 1}
            </div>
          ))}
          {nodes.map((node) => (
            <GridCard key={node.id} node={node} selectedId={selectedId} onSelect={onSelect} onDelete={onDelete} depth={0} />
          ))}
        </div>
      </DropZone>

      {focusedPreviewNodes.length > 0 ? (
        <DropZone
          id={parentNode ? createDropZoneId(parentNode.id) : selectedNode ? createDropZoneId(selectedNode.id) : ROOT_DROP_ZONE}
          title={focusedPreviewTitle}
          hint="Active container preview with automatic row flow."
        >
          <div className="admin-grid admin-grid--nested" style={{ gridTemplateColumns: `repeat(${adminGridColumns}, minmax(0, 1fr))` }}>
            {Array.from({ length: adminGridColumns }).map((_, index) => (
              <div key={index} className="admin-grid__column-label">
                {index + 1}
              </div>
            ))}
            {focusedPreviewNodes.map((node) => (
              <GridCard key={node.id} node={node} selectedId={selectedId} onSelect={onSelect} onDelete={onDelete} depth={1} />
            ))}
          </div>
        </DropZone>
      ) : null}
    </section>
  )
}
