import type { BuilderNode, FieldType, GridSpan, SectionSchema } from './types'

const makeId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `field_${Math.random().toString(36).slice(2, 10)}`
}

const labelFromType: Record<FieldType, string> = {
  text: 'Text',
  textarea: 'Textarea',
  number: 'Number',
  range: 'Range',
  email: 'Email',
  url: 'URL',
  password: 'Password',
  wysiwyg: 'Editor',
  oembed: 'Oembed',
  image: 'Image',
  file: 'File',
  gallery: 'Gallery',
  select: 'Select',
  checkbox: 'Checkbox',
  radio: 'Radio',
  true_false: 'Toggle',
  link: 'Link',
  post_object: 'Post Object',
  page_link: 'Page Link',
  relationship: 'Relationship',
  taxonomy: 'Taxonomy',
  user: 'User',
  google_map: 'Google Map',
  date_picker: 'Date Picker',
  date_time_picker: 'Date Time Picker',
  time_picker: 'Time Picker',
  color_picker: 'Color Picker',
  message: 'Message',
  accordion: 'Accordion',
  tab: 'Tab',
  repeater: 'Repeater',
  group: 'Group',
  flexible_content: 'Flexible Content',
  layout: 'Layout',
}

export const fieldCatalog = [
  { type: 'text', label: 'Text', category: 'Basic', description: 'Single-line text input' },
  { type: 'textarea', label: 'Textarea', category: 'Basic', description: 'Multiline plain text' },
  { type: 'number', label: 'Number', category: 'Basic', description: 'Numeric value' },
  { type: 'range', label: 'Range', category: 'Basic', description: 'Slider-like numeric field' },
  { type: 'email', label: 'Email', category: 'Basic', description: 'Email address input' },
  { type: 'url', label: 'URL', category: 'Basic', description: 'URL input' },
  { type: 'password', label: 'Password', category: 'Basic', description: 'Password input' },
  { type: 'wysiwyg', label: 'Wysiwyg', category: 'Content', description: 'Rich text editor' },
  { type: 'oembed', label: 'Oembed', category: 'Content', description: 'Embedded media URL' },
  { type: 'image', label: 'Image', category: 'Content', description: 'Single image field' },
  { type: 'file', label: 'File', category: 'Content', description: 'Single file field' },
  { type: 'gallery', label: 'Gallery', category: 'Content', description: 'Multiple images field' },
  { type: 'select', label: 'Select', category: 'Choice', description: 'Dropdown choices' },
  { type: 'checkbox', label: 'Checkbox', category: 'Choice', description: 'Multiple choice checkboxes' },
  { type: 'radio', label: 'Radio', category: 'Choice', description: 'Single radio choice' },
  { type: 'true_false', label: 'True / False', category: 'Choice', description: 'Boolean switch' },
  { type: 'link', label: 'Link', category: 'Relational', description: 'ACF link array' },
  { type: 'post_object', label: 'Post Object', category: 'Relational', description: 'Single post relation' },
  { type: 'page_link', label: 'Page Link', category: 'Relational', description: 'Page or archive link' },
  { type: 'relationship', label: 'Relationship', category: 'Relational', description: 'Multiple related posts' },
  { type: 'taxonomy', label: 'Taxonomy', category: 'Relational', description: 'Taxonomy selector' },
  { type: 'user', label: 'User', category: 'Relational', description: 'User selector' },
  { type: 'google_map', label: 'Google Map', category: 'jQuery', description: 'Map field' },
  { type: 'date_picker', label: 'Date Picker', category: 'jQuery', description: 'Date picker' },
  { type: 'date_time_picker', label: 'Date Time Picker', category: 'jQuery', description: 'Date time picker' },
  { type: 'time_picker', label: 'Time Picker', category: 'jQuery', description: 'Time picker' },
  { type: 'color_picker', label: 'Color Picker', category: 'jQuery', description: 'Color picker' },
  { type: 'message', label: 'Message', category: 'Layout', description: 'Admin message / helper block' },
  { type: 'accordion', label: 'Accordion', category: 'Layout', description: 'Admin accordion control' },
  { type: 'tab', label: 'Tab', category: 'Layout', description: 'Admin tab control' },
  { type: 'group', label: 'Group', category: 'Layout', description: 'Nested field container' },
  { type: 'repeater', label: 'Repeater', category: 'Layout', description: 'Repeatable row set' },
  { type: 'flexible_content', label: 'Flexible Content', category: 'Layout', description: 'Layouts with nested fields' },
] as const

export const palette = fieldCatalog

export const isContainerType = (type: FieldType) =>
  type === 'group' || type === 'repeater' || type === 'flexible_content' || type === 'layout'

export const containerAllowsChild = (containerType: FieldType, childType: FieldType) => {
  if (containerType === 'flexible_content') {
    return childType === 'layout'
  }

  if (containerType === 'layout') {
    return childType !== 'layout' && childType !== 'flexible_content'
  }

  return childType !== 'layout'
}

const defaultConfigByType: Partial<Record<FieldType, Record<string, unknown>>> = {
  text: { default_value: '', placeholder: '', prepend: '', append: '', maxlength: '' },
  textarea: { default_value: '', placeholder: '', maxlength: '', rows: 4, new_lines: '' },
  number: { default_value: '', placeholder: '', prepend: '', append: '', min: '', max: '', step: '' },
  range: { default_value: '', min: '', max: '', step: '', prepend: '', append: '' },
  email: { default_value: '', placeholder: '', prepend: '', append: '' },
  url: { default_value: '', placeholder: '', prepend: '', append: '' },
  password: { placeholder: '', prepend: '', append: '' },
  wysiwyg: { tabs: 'all', toolbar: 'full', media_upload: 1, delay: 0 },
  oembed: { width: '', height: '' },
  image: { return_format: 'array', preview_size: 'thumbnail', library: 'all' },
  file: { return_format: 'array', library: 'all' },
  gallery: { return_format: 'array', min: '', max: '', insert: 'append', library: 'all' },
  select: { choices: {}, default_value: [], allow_null: 0, multiple: 0, ui: 0, ajax: 0, return_format: 'value', placeholder: '' },
  checkbox: { choices: {}, allow_custom: 0, save_custom: 0, default_value: [], layout: 'vertical', toggle: 0, return_format: 'value' },
  radio: { choices: {}, other_choice: 0, save_other_choice: 0, default_value: '', layout: 'vertical', allow_null: 0, return_format: 'value' },
  true_false: { message: '', default_value: 0, ui: 1, ui_on_text: 'Yes', ui_off_text: 'No' },
  link: { return_format: 'array' },
  post_object: { post_type: [], taxonomy: [], allow_null: 0, multiple: 0, return_format: 'object', ui: 1 },
  page_link: { post_type: [], taxonomy: [], allow_null: 0, allow_archives: 1, multiple: 0 },
  relationship: { post_type: [], taxonomy: [], filters: ['search', 'post_type', 'taxonomy'], elements: '', min: '', max: '', return_format: 'object' },
  taxonomy: { taxonomy: 'category', field_type: 'checkbox', allow_null: 0, add_term: 1, save_terms: 0, load_terms: 0, return_format: 'id', multiple: 0 },
  user: { role: '', allow_null: 0, multiple: 0 },
  google_map: { center_lat: '', center_lng: '', zoom: '', height: '' },
  date_picker: { display_format: 'd/m/Y', return_format: 'd/m/Y', first_day: 1 },
  date_time_picker: { display_format: 'd/m/Y g:i a', return_format: 'd/m/Y g:i a', first_day: 1 },
  time_picker: { display_format: 'g:i a', return_format: 'g:i a' },
  color_picker: { default_value: '', enable_opacity: 0, return_format: 'string' },
  message: { new_lines: 'wpautop', esc_html: 0 },
  accordion: { open: 0, multi_expand: 0, endpoint: 0 },
  tab: { placement: 'top', endpoint: 0 },
  group: { layout: 'block' },
  repeater: { collapsed: '', min: 0, max: 0, layout: 'table', button_label: 'Add row' },
  flexible_content: { button_label: 'Add layout' },
}

const defaultHelperByType: Partial<Record<FieldType, string>> = {
  image: 'display_image',
  gallery: 'display_gallery',
  link: 'display_link',
  wysiwyg: 'display_editor_blocks',
}

export const createNode = (type: FieldType): BuilderNode => {
  const label = labelFromType[type] ?? String(type).replace(/_/g, ' ')
  const baseName = String(type).replace(/_/g, ' ')
  const config = defaultConfigByType[type] ?? {}

  return {
    id: makeId(),
    type,
    name: `${baseName.toLowerCase().replace(/\s+/g, '_')}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    instructions: '',
    required: false,
    span: isContainerType(type) ? 12 : 6,
    adminColumnStart: 1,
    adminRowSpan: isContainerType(type) ? 2 : 1,
    wrapperClass: '',
    wrapperStyle: '',
    extraConfig: JSON.stringify(config, null, 2),
    renderMode: type === 'message' || type === 'accordion' || type === 'tab' ? 'none' : defaultHelperByType[type] ? 'helper' : 'native',
    helperFunction: defaultHelperByType[type] ?? '',
    helperArgs: '',
    message: type === 'message' ? '<div class="builder-message">Message</div>' : '',
    children: [],
  }
}

export const createLayoutNode = (): BuilderNode => ({
  ...createNode('layout'),
  name: `layout_${Math.random().toString(36).slice(2, 6)}`,
  label: 'Layout',
  span: 12,
  renderMode: 'none',
  extraConfig: JSON.stringify({ display: 'block' }, null, 2),
})

export const createDefaultSchema = (): SectionSchema => ({
  sectionName: 'section-builder-demo',
  sectionTitle: 'Builder Demo',
  sectionClassName: 'section-builder-demo',
  sectionBackground: '#ffffff',
  adminGridColumns: 12,
  outputMode: 'helpers',
  nodes: [
    {
      ...createNode('group'),
      name: 'content_group',
      label: 'Content Group',
      children: [
        {
          ...createNode('wysiwyg'),
          name: 'editor',
          label: 'Editor',
          span: 6,
          adminColumnStart: 1,
          adminRowSpan: 2,
          wrapperClass: 'mini-editor',
          wrapperStyle: '',
        },
        {
          ...createNode('image'),
          name: 'image',
          label: 'Image',
          span: 6,
          adminColumnStart: 7,
          adminRowSpan: 2,
          wrapperStyle: '',
        },
      ],
    },
  ],
})

export const spanToPercent = (span: GridSpan): string => {
  const width = Math.round((span / 12) * 100)
  return `${width}`
}
