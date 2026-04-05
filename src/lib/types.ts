export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'range'
  | 'email'
  | 'url'
  | 'password'
  | 'wysiwyg'
  | 'oembed'
  | 'image'
  | 'file'
  | 'gallery'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'true_false'
  | 'link'
  | 'post_object'
  | 'page_link'
  | 'relationship'
  | 'taxonomy'
  | 'user'
  | 'google_map'
  | 'date_picker'
  | 'date_time_picker'
  | 'time_picker'
  | 'color_picker'
  | 'message'
  | 'accordion'
  | 'tab'
  | 'repeater'
  | 'group'
  | 'flexible_content'
  | 'layout'

export type GridSpan = 3 | 4 | 6 | 8 | 12

export type BuilderNode = {
  id: string
  type: FieldType
  name: string
  label: string
  instructions: string
  required: boolean
  span: GridSpan
  adminColumnStart: number
  adminRowSpan: number
  wrapperClass: string
  wrapperStyle: string
  extraConfig: string
  renderMode: 'none' | 'empty' | 'native' | 'helper'
  helperFunction: string
  helperArgs: string
  message: string
  children: BuilderNode[]
}

export type SectionSchema = {
  sectionName: string
  sectionTitle: string
  sectionClassName: string
  sectionBackground: string
  adminGridColumns: number
  outputMode: 'native' | 'helpers'
  nodes: BuilderNode[]
}

export type GeneratedFile = {
  path: string
  content: string
}

export type DragPaletteData = {
  source: 'palette'
  type: Exclude<FieldType, 'layout'>
}

export type DragNodeData = {
  source: 'node'
  nodeId: string
}
