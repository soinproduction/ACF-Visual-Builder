import { useEffect, useState } from 'react'
import { containerAllowsChild, palette } from '../lib/schema'
import { WysiwygToolbarBuilder } from './WysiwygToolbarBuilder'
import { getConfigValue, patchNodeConfig } from '../lib/config'
import type { BuilderNode, GridSpan } from '../lib/types'
import type { DragPaletteData } from '../lib/types'

type InspectorProps = {
  node: BuilderNode | null
  onChange: (nodeId: string, patch: Partial<BuilderNode>) => void
  onDelete: (nodeId: string) => void
  onAddChild: (nodeId: string, type: DragPaletteData['type']) => void
  onAddLayout: (nodeId: string) => void
  onMove: (nodeId: string, direction: -1 | 1) => void
  onMoveToEdge: (nodeId: string, edge: 'start' | 'end') => void
}

const spans: GridSpan[] = [3, 4, 6, 8, 12]
const toolPresets = [
  'formatselect',
  'bold',
  'italic',
  'strikethrough',
  'blockquote',
  'alignleft',
  'aligncenter',
  'alignright',
  'alignjustify',
  'bullist',
  'numlist',
  'outdent',
  'indent',
  'link',
  'unlink',
  'removeformat',
  'charmap',
  'hr',
  'undo',
  'redo',
  'forecolor',
  'table',
  'font_family_select',
  'tag_style_selector',
  'textcase_elem',
  'underline_toggle_elem',
  'small_toggle',
  'icon_list',
  'label_list',
  'shortcode_button',
  'aosanimate',
  'smart_lists',
]

function updateConfigField(
  node: BuilderNode,
  onChange: InspectorProps['onChange'],
  key: string,
  value: unknown,
) {
  onChange(node.id, {
    extraConfig: patchNodeConfig(node, { [key]: value }),
  })
}

function CommonConfig({ node, onChange }: { node: BuilderNode; onChange: InspectorProps['onChange'] }) {
  const placeholder = getConfigValue(node, 'placeholder', '')
  const defaultValue = getConfigValue(node, 'default_value', '')
  const min = getConfigValue(node, 'min', '')
  const max = getConfigValue(node, 'max', '')
  const step = getConfigValue(node, 'step', '')
  const prepend = getConfigValue(node, 'prepend', '')
  const append = getConfigValue(node, 'append', '')
  const rows = getConfigValue(node, 'rows', '')
  const maxlength = getConfigValue(node, 'maxlength', '')

  const textLike = ['text', 'textarea', 'email', 'url', 'password', 'number', 'range'].includes(node.type)
  const hasRows = node.type === 'textarea'
  const hasMinMax = ['number', 'range'].includes(node.type)

  if (!textLike) {
    return null
  }

  return (
    <div className="settings-block">
      <h3>Field Settings</h3>
      <div className="form-grid">
        <label>
          <span>Placeholder</span>
          <input value={String(placeholder)} onChange={(event) => updateConfigField(node, onChange, 'placeholder', event.target.value)} />
        </label>

        <label>
          <span>Default Value</span>
          <input value={String(defaultValue)} onChange={(event) => updateConfigField(node, onChange, 'default_value', event.target.value)} />
        </label>

        <label>
          <span>Prepend</span>
          <input value={String(prepend)} onChange={(event) => updateConfigField(node, onChange, 'prepend', event.target.value)} />
        </label>

        <label>
          <span>Append</span>
          <input value={String(append)} onChange={(event) => updateConfigField(node, onChange, 'append', event.target.value)} />
        </label>

        <label>
          <span>Max Length</span>
          <input value={String(maxlength)} onChange={(event) => updateConfigField(node, onChange, 'maxlength', event.target.value)} />
        </label>

        {hasRows ? (
          <label>
            <span>Rows</span>
            <input value={String(rows)} onChange={(event) => updateConfigField(node, onChange, 'rows', Number(event.target.value) || '')} />
          </label>
        ) : null}

        {hasMinMax ? (
          <>
            <label>
              <span>Min</span>
              <input value={String(min)} onChange={(event) => updateConfigField(node, onChange, 'min', event.target.value)} />
            </label>

            <label>
              <span>Max</span>
              <input value={String(max)} onChange={(event) => updateConfigField(node, onChange, 'max', event.target.value)} />
            </label>

            <label>
              <span>Step</span>
              <input value={String(step)} onChange={(event) => updateConfigField(node, onChange, 'step', event.target.value)} />
            </label>
          </>
        ) : null}
      </div>
    </div>
  )
}

function WysiwygConfig({ node, onChange }: { node: BuilderNode; onChange: InspectorProps['onChange'] }) {
  if (node.type !== 'wysiwyg') {
    return null
  }

  const tabs = getConfigValue(node, 'tabs', 'all')
  const mediaUpload = getConfigValue(node, 'media_upload', 1)
  const delay = getConfigValue(node, 'delay', 0)
  const toolbarTools = getConfigValue<string[]>(node, 'toolbar_tools', [])
  const activeTools = Array.isArray(toolbarTools) ? toolbarTools : []

  return (
    <div className="settings-block">
      <h3>Editor Settings</h3>
      <div className="form-grid">
        <label>
          <span>Tabs</span>
          <select value={String(tabs)} onChange={(event) => updateConfigField(node, onChange, 'tabs', event.target.value)}>
            <option value="all">All</option>
            <option value="visual">Visual</option>
            <option value="text">Text</option>
          </select>
        </label>

        <label>
          <span>Media Upload</span>
          <select
            value={String(mediaUpload)}
            onChange={(event) => updateConfigField(node, onChange, 'media_upload', Number(event.target.value))}
          >
            <option value="1">Enabled</option>
            <option value="0">Disabled</option>
          </select>
        </label>

        <label>
          <span>Delay</span>
          <input value={String(delay)} onChange={(event) => updateConfigField(node, onChange, 'delay', Number(event.target.value) || 0)} />
        </label>
      </div>

      <WysiwygToolbarBuilder
        activeTools={activeTools}
        availableTools={toolPresets}
        onChange={(tools) => updateConfigField(node, onChange, 'toolbar_tools', tools)}
      />
    </div>
  )
}

function ChoiceConfig({ node, onChange }: { node: BuilderNode; onChange: InspectorProps['onChange'] }) {
  if (!['select', 'checkbox', 'radio', 'true_false'].includes(node.type)) {
    return null
  }

  const choices = getConfigValue(node, 'choices', {})
  const allowNull = getConfigValue(node, 'allow_null', 0)
  const multiple = getConfigValue(node, 'multiple', 0)
  const ui = getConfigValue(node, 'ui', node.type === 'true_false' ? 1 : 0)

  return (
    <div className="settings-block">
      <h3>Choice Settings</h3>
      {node.type !== 'true_false' ? (
        <label>
          <span>Choices JSON</span>
          <textarea
            rows={5}
            value={JSON.stringify(choices, null, 2)}
            onChange={(event) => {
              try {
                updateConfigField(node, onChange, 'choices', JSON.parse(event.target.value || '{}'))
              } catch {
                onChange(node.id, { extraConfig: node.extraConfig })
              }
            }}
          />
        </label>
      ) : null}

      <div className="form-grid">
        <label>
          <span>Allow Null</span>
          <select value={String(allowNull)} onChange={(event) => updateConfigField(node, onChange, 'allow_null', Number(event.target.value))}>
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </label>

        {node.type !== 'true_false' ? (
          <label>
            <span>Multiple</span>
            <select value={String(multiple)} onChange={(event) => updateConfigField(node, onChange, 'multiple', Number(event.target.value))}>
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>
          </label>
        ) : null}

        <label>
          <span>UI</span>
          <select value={String(ui)} onChange={(event) => updateConfigField(node, onChange, 'ui', Number(event.target.value))}>
            <option value="0">Off</option>
            <option value="1">On</option>
          </select>
        </label>
      </div>
    </div>
  )
}

function DisplayConfig({ node, onChange }: { node: BuilderNode; onChange: InspectorProps['onChange'] }) {
  const supportsLayoutSetting = node.type === 'group' || node.type === 'repeater'
  const supportsDisplaySetting = node.type === 'layout'

  if (!supportsLayoutSetting && !supportsDisplaySetting) {
    return null
  }

  const configKey = supportsDisplaySetting ? 'display' : 'layout'
  const value = getConfigValue(node, configKey, 'block')

  return (
    <div className="settings-block">
      <h3>{supportsDisplaySetting ? 'Display' : 'Layout Display'}</h3>
      <div className="form-grid">
        <label>
          <span>{supportsDisplaySetting ? 'Display' : 'Layout'}</span>
          <select value={String(value)} onChange={(event) => updateConfigField(node, onChange, configKey, event.target.value)}>
            <option value="block">Block</option>
            <option value="table">Table</option>
            <option value="row">Row</option>
          </select>
        </label>
      </div>
    </div>
  )
}

export function Inspector({ node, onChange, onDelete, onAddChild, onAddLayout, onMove, onMoveToEdge }: InspectorProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'layout' | 'output' | 'field' | 'nested' | 'advanced'>('basic')

  useEffect(() => {
    setActiveTab('basic')
  }, [node?.id])

  if (!node) {
    return (
      <section className="panel">
        <div className="panel__header">
          <h2>Inspector</h2>
          <p>Select a node to edit its settings and nested structure.</p>
        </div>
      </section>
    )
  }

  const canNestFields = node.type === 'group' || node.type === 'repeater' || node.type === 'layout'
  const canNestLayouts = node.type === 'flexible_content'
  const hasFieldTab =
    ['text', 'textarea', 'email', 'url', 'password', 'number', 'range'].includes(node.type) ||
    ['select', 'checkbox', 'radio', 'true_false'].includes(node.type) ||
    ['wysiwyg', 'group', 'repeater', 'layout', 'message'].includes(node.type)
  const availableNestedFields = canNestFields
    ? palette.filter((item) => containerAllowsChild(node.type, item.type))
    : []

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Inspector</h2>
        <p>Focused settings for layout, output, and field config.</p>
      </div>

      <div className="inspector-tabs" role="tablist" aria-label="Inspector sections">
        <button type="button" className={`inspector-tab ${activeTab === 'basic' ? 'is-active' : ''}`} onClick={() => setActiveTab('basic')}>
          Basic
        </button>
        <button type="button" className={`inspector-tab ${activeTab === 'layout' ? 'is-active' : ''}`} onClick={() => setActiveTab('layout')}>
          Layout
        </button>
        <button type="button" className={`inspector-tab ${activeTab === 'output' ? 'is-active' : ''}`} onClick={() => setActiveTab('output')}>
          Output
        </button>
        {hasFieldTab ? (
          <button type="button" className={`inspector-tab ${activeTab === 'field' ? 'is-active' : ''}`} onClick={() => setActiveTab('field')}>
            Field
          </button>
        ) : null}
        {(canNestFields || canNestLayouts) ? (
          <button type="button" className={`inspector-tab ${activeTab === 'nested' ? 'is-active' : ''}`} onClick={() => setActiveTab('nested')}>
            Nested
          </button>
        ) : null}
        <button type="button" className={`inspector-tab ${activeTab === 'advanced' ? 'is-active' : ''}`} onClick={() => setActiveTab('advanced')}>
          Advanced
        </button>
      </div>

      <div className="form-stack">
        {activeTab === 'basic' ? (
          <>
            <div className="form-grid">
              <label>
                <span>Label</span>
                <input value={node.label} onChange={(event) => onChange(node.id, { label: event.target.value })} />
              </label>

              <label>
                <span>Name</span>
                <input value={node.name} onChange={(event) => onChange(node.id, { name: event.target.value })} />
              </label>
            </div>

            <label>
              <span>Instructions</span>
              <textarea rows={3} value={node.instructions} onChange={(event) => onChange(node.id, { instructions: event.target.value })} />
            </label>

            {node.type === 'message' ? (
              <div className="settings-block">
                <h3>Message</h3>
                <label>
                  <span>Message HTML</span>
                  <textarea rows={4} value={node.message} onChange={(event) => onChange(node.id, { message: event.target.value })} />
                </label>
              </div>
            ) : null}
          </>
        ) : null}

        {activeTab === 'layout' ? (
          <>
            <div className="settings-block">
              <h3>Layout</h3>
              <div className="form-grid">
                <label>
                  <span>Columns</span>
                  <select value={node.span} onChange={(event) => onChange(node.id, { span: Number(event.target.value) as GridSpan })}>
                    {spans.map((span) => (
                      <option key={span} value={span}>
                        {span} / 12
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Rows</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={node.adminRowSpan}
                    onChange={(event) => onChange(node.id, { adminRowSpan: Math.max(1, Number(event.target.value) || 1) })}
                  />
                </label>
              </div>
            </div>

            <div className="settings-block">
              <h3>Wrapper</h3>
              <div className="form-grid">
                <label>
                  <span>Wrapper Class</span>
                  <input value={node.wrapperClass} onChange={(event) => onChange(node.id, { wrapperClass: event.target.value })} />
                </label>

                <label>
                  <span>Manual Wrapper Style</span>
                  <input value={node.wrapperStyle} onChange={(event) => onChange(node.id, { wrapperStyle: event.target.value })} />
                </label>
              </div>
            </div>

            <div className="settings-block">
              <h3>Move Selected</h3>
              <div className="move-actions">
                <button type="button" className="move-button" onClick={() => onMoveToEdge(node.id, 'start')}>
                  To Start
                </button>
                <button type="button" className="move-button" onClick={() => onMove(node.id, -1)}>
                  Previous
                </button>
                <button type="button" className="move-button" onClick={() => onMove(node.id, 1)}>
                  Next
                </button>
                <button type="button" className="move-button" onClick={() => onMoveToEdge(node.id, 'end')}>
                  To End
                </button>
              </div>
            </div>
          </>
        ) : null}

        {activeTab === 'output' ? (
          <div className="settings-block">
            <h3>Output</h3>
            <div className="form-grid">
              <label>
                <span>Render Mode</span>
                <select
                  value={node.renderMode}
                  onChange={(event) => onChange(node.id, { renderMode: event.target.value as BuilderNode['renderMode'] })}
                >
                  <option value="none">No output</option>
                  <option value="empty">Empty div</option>
                  <option value="native">Native output</option>
                  <option value="helper">Helper function</option>
                </select>
              </label>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={node.required}
                  onChange={(event) => onChange(node.id, { required: event.target.checked })}
                />
                <span>Required</span>
              </label>
            </div>

            {node.renderMode === 'helper' ? (
              <div className="form-grid">
                <label>
                  <span>Helper Function</span>
                  <input value={node.helperFunction} onChange={(event) => onChange(node.id, { helperFunction: event.target.value })} />
                </label>

                <label>
                  <span>Helper Args</span>
                  <input
                    value={node.helperArgs}
                    onChange={(event) => onChange(node.id, { helperArgs: event.target.value })}
                    placeholder="0, 0, 'builder-image'"
                  />
                </label>
              </div>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'field' ? (
          <>
            <CommonConfig node={node} onChange={onChange} />
            <DisplayConfig node={node} onChange={onChange} />
            <ChoiceConfig node={node} onChange={onChange} />
            <WysiwygConfig node={node} onChange={onChange} />
          </>
        ) : null}

        {activeTab === 'nested' ? (
          <>
            {canNestFields ? (
              <div className="settings-block">
                <h3>Nested Fields</h3>
                <div className="nested-builder__actions">
                  {availableNestedFields.map((item) => (
                    <button key={item.type} type="button" onClick={() => onAddChild(node.id, item.type)}>
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {canNestLayouts ? (
              <div className="settings-block">
                <h3>Flexible Layouts</h3>
                <div className="nested-builder__actions">
                  <button type="button" onClick={() => onAddLayout(node.id)}>
                    + Layout
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {activeTab === 'advanced' ? (
          <>
            <details open>
              <summary>Advanced Config JSON</summary>
              <textarea rows={10} value={node.extraConfig} onChange={(event) => onChange(node.id, { extraConfig: event.target.value })} />
            </details>

            <button type="button" className="danger" onClick={() => onDelete(node.id)}>
              Remove Node
            </button>
          </>
        ) : null}
      </div>
    </section>
  )
}
