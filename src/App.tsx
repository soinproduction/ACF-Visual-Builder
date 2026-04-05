import { useMemo, useState } from 'react'
import { Canvas } from './components/Canvas'
import { ComponentPickerModal } from './components/ComponentPickerModal'
import { ExportPanel } from './components/ExportPanel'
import { Inspector } from './components/Inspector'
import { Palette } from './components/Palette'
import { createDefaultSchema, createLayoutNode } from './lib/schema'
import { generateFiles } from './lib/php'
import { appendNode, createNodeForPalette, deleteNode, findNode, moveNodeToEdge, moveNodeWithinSiblings, updateNode } from './lib/tree'
import type { BuilderNode, DragPaletteData, SectionSchema } from './lib/types'

export default function App() {
  const [schema, setSchema] = useState<SectionSchema>(() => createDefaultSchema())
  const [selectedId, setSelectedId] = useState<string | null>(schema.nodes[0]?.id ?? null)
  const [pickerOpen, setPickerOpen] = useState(false)

  const selectedNode = findNode(schema.nodes, selectedId)
  const files = useMemo(() => generateFiles(schema), [schema])

  const handleAddField = (type: DragPaletteData['type']) => {
    const node = createNodeForPalette(type)
    if (schema.outputMode === 'native' && node.renderMode === 'helper') {
      node.renderMode = 'native'
    }

    setSchema((current) => ({
      ...current,
      nodes: [...current.nodes, node],
    }))
    setSelectedId(node.id)
  }

  const handleNodeChange = (nodeId: string, patch: Partial<BuilderNode>) => {
    setSchema((current) => ({
      ...current,
      nodes: updateNode(current.nodes, nodeId, patch),
    }))
  }

  const handleNodeDelete = (nodeId: string) => {
    setSchema((current) => ({
      ...current,
      nodes: deleteNode(current.nodes, nodeId),
    }))

    if (selectedId === nodeId) {
      setSelectedId(null)
    }
  }

  const handleAddChild = (nodeId: string, type: DragPaletteData['type']) => {
    const node = createNodeForPalette(type)
    if (schema.outputMode === 'native' && node.renderMode === 'helper') {
      node.renderMode = 'native'
    }
    setSchema((current) => ({
      ...current,
      nodes: appendNode(current.nodes, nodeId, node),
    }))
    setSelectedId(node.id)
  }

  const handleAddLayout = (nodeId: string) => {
    const layout = createLayoutNode()
    setSchema((current) => ({
      ...current,
      nodes: appendNode(current.nodes, nodeId, layout),
    }))
    setSelectedId(layout.id)
  }

  const handleMoveNode = (nodeId: string, direction: -1 | 1) => {
    setSchema((current) => ({
      ...current,
      nodes: moveNodeWithinSiblings(current.nodes, nodeId, direction),
    }))
  }

  const handleMoveNodeToEdge = (nodeId: string, edge: 'start' | 'end') => {
    setSchema((current) => ({
      ...current,
      nodes: moveNodeToEdge(current.nodes, nodeId, edge),
    }))
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero__meta form-stack">
          <label>
            <span>Section Folder</span>
            <input
              value={schema.sectionName}
              onChange={(event) =>
                setSchema((current) => ({
                  ...current,
                  sectionName: event.target.value,
                  sectionClassName: event.target.value,
                }))
              }
            />
          </label>

          <label>
            <span>Section Title</span>
            <input
              value={schema.sectionTitle}
              onChange={(event) => setSchema((current) => ({ ...current, sectionTitle: event.target.value }))}
            />
          </label>

          <label>
            <span>Background</span>
            <input
              value={schema.sectionBackground}
              onChange={(event) => setSchema((current) => ({ ...current, sectionBackground: event.target.value }))}
            />
          </label>

          <label>
            <span>Output Mode</span>
            <select
              value={schema.outputMode}
              onChange={(event) =>
                setSchema((current) => ({
                  ...current,
                  outputMode: event.target.value as SectionSchema['outputMode'],
                }))
              }
            >
              <option value="helpers">Helpers first</option>
              <option value="native">Native first</option>
            </select>
          </label>

          <label>
            <span>Admin Grid Columns</span>
            <input
              type="number"
              min={6}
              max={24}
              value={schema.adminGridColumns}
              onChange={(event) =>
                setSchema((current) => ({
                  ...current,
                  adminGridColumns: Number(event.target.value) || 12,
                }))
              }
            />
          </label>
        </div>
      </header>

      <main className="workspace">
        <div className="workspace__column">
          <Canvas
            nodes={schema.nodes}
            selectedId={selectedId}
            onSelect={setSelectedId}
            adminGridColumns={schema.adminGridColumns}
            onDelete={handleNodeDelete}
          />
        </div>

        <div className="workspace__sidebar">
          <Palette onAddField={handleAddField} onOpenPicker={() => setPickerOpen(true)} />
          <Inspector
            node={selectedNode}
            onChange={handleNodeChange}
            onDelete={handleNodeDelete}
            onAddChild={handleAddChild}
            onAddLayout={handleAddLayout}
            onMove={handleMoveNode}
            onMoveToEdge={handleMoveNodeToEdge}
          />
        </div>
      </main>

      <section className="workspace-footer">
        <ExportPanel files={files} schema={schema} />
      </section>

      <ComponentPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={handleAddField} />
    </div>
  )
}
