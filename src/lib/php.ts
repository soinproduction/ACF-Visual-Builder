import { spanToPercent } from './schema'
import type { BuilderNode, GeneratedFile, SectionSchema } from './types'

const indent = (value: string, level = 1) => {
  const pad = '\t'.repeat(level)
  return value
    .split('\n')
    .map((line) => (line.length ? `${pad}${line}` : line))
    .join('\n')
}

const quoted = (value: string) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
const translatable = (value: string) => `__('${value.replace(/'/g, "\\'")}', 'ACF Fields')`

const parseExtraConfig = (raw: string) => {
  if (!raw.trim()) {
    return {}
  }

  try {
    return JSON.parse(raw)
  } catch {
    return { __raw_config_error__: raw }
  }
}

const toPhp = (value: unknown, level = 0): string => {
  if (value === null) {
    return 'null'
  }

  if (typeof value === 'string') {
    return quoted(value)
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(Number.isNaN(value) ? 0 : value)
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return '[]'
    }

    return `[\n${value.map((item) => `${'\t'.repeat(level + 1)}${toPhp(item, level + 1)}`).join(',\n')}\n${'\t'.repeat(level)}]`
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value)
    if (entries.length === 0) {
      return '[]'
    }

    return `[\n${entries
      .map(([key, item]) => `${'\t'.repeat(level + 1)}${quoted(key)} => ${toPhp(item, level + 1)}`)
      .join(',\n')}\n${'\t'.repeat(level)}]`
  }

  return "''"
}

const buildWrapper = (node: BuilderNode) => {
  const wrapper: Record<string, unknown> = {
    width: spanToPercent(node.span),
  }

  if (node.wrapperClass.trim()) {
    wrapper.class = node.wrapperClass.trim()
  }

  const styleParts: string[] = []

  if (node.adminRowSpan > 1) {
    styleParts.push(`grid-row: span ${node.adminRowSpan};`)
  }

  if (node.wrapperStyle.trim()) {
    styleParts.push(node.wrapperStyle.trim())
  }

  if (styleParts.length) {
    wrapper.style = styleParts.join(' ')
  }

  return wrapper
}

const buildConfigObject = (node: BuilderNode) => {
  const config = parseExtraConfig(node.extraConfig)
  const merged: Record<string, unknown> = {
    label: node.label ? node.label : false,
    required: node.required ? 1 : 0,
    wrapper: buildWrapper(node),
    ...config,
  }

  if (node.instructions.trim()) {
    merged.instructions = node.instructions.trim()
  }

  if (node.type === 'message' && node.message.trim()) {
    merged.message = node.message
  }

  if (node.type === 'wysiwyg' && Array.isArray(merged.toolbar_tools)) {
    merged.toolbar_tools = merged.toolbar_tools
  }

  return merged
}

const methodByType: Record<BuilderNode['type'], string> = {
  text: 'addText',
  textarea: 'addTextarea',
  number: 'addNumber',
  range: 'addRange',
  email: 'addEmail',
  url: 'addUrl',
  password: 'addPassword',
  wysiwyg: 'addWysiwyg',
  oembed: 'addOembed',
  image: 'addImage',
  file: 'addFile',
  gallery: 'addGallery',
  select: 'addSelect',
  checkbox: 'addCheckbox',
  radio: 'addRadio',
  true_false: 'addTrueFalse',
  link: 'addLink',
  post_object: 'addPostObject',
  page_link: 'addPageLink',
  relationship: 'addRelationship',
  taxonomy: 'addTaxonomy',
  user: 'addUser',
  google_map: 'addGoogleMap',
  date_picker: 'addDatePicker',
  date_time_picker: 'addDateTimePicker',
  time_picker: 'addTimePicker',
  color_picker: 'addColorPicker',
  message: 'addMessage',
  accordion: 'addAccordion',
  tab: 'addTab',
  repeater: 'addRepeater',
  group: 'addGroup',
  flexible_content: 'addFlexibleContent',
  layout: 'addLayout',
}

const endMethodByType: Partial<Record<BuilderNode['type'], string>> = {
  repeater: 'endRepeater',
  group: 'endGroup',
  flexible_content: 'endFlexibleContent',
}

const configObjectToPhp = (node: BuilderNode, level: number) => {
  const config = buildConfigObject(node)
  const transformed = JSON.parse(JSON.stringify(config))

  if (typeof transformed.label === 'string') {
    transformed.label = `__TRANSLATE__${transformed.label}`
  }

  if (typeof transformed.instructions === 'string') {
    transformed.instructions = `__TRANSLATE__${transformed.instructions}`
  }

  if (typeof transformed.button_label === 'string') {
    transformed.button_label = `__TRANSLATE__${transformed.button_label}`
  }

  const php = toPhp(transformed, level)
  return php
    .replace(/'__TRANSLATE__(.*?)'/g, (_, text) => translatable(text))
    .replace(/'toolbar_tools' => \[(.*?)\]/s, (_match, tools) => {
      const items = tools
        .split(',')
        .map((item: string) => item.trim())
        .filter(Boolean)
        .join(', ')
      return `'toolbar' => tools([${items}])`
    })
}

const renderBuilderCall = (node: BuilderNode, level: number): string => {
  const method = methodByType[node.type]
  const config = configObjectToPhp(node, level)

  if (node.type === 'message') {
    return `${'\t'.repeat(level)}->${method}( ${quoted(node.name)}, ${quoted(node.message || 'Message')}, ${config} )`
  }

  if (node.type === 'accordion' || node.type === 'tab') {
    return `${'\t'.repeat(level)}->${method}( ${quoted(node.label || node.name)}, ${config} )`
  }

  return `${'\t'.repeat(level)}->${method}( ${quoted(node.name)}, ${config} )`
}

const renderNodePhp = (node: BuilderNode, level: number): string => {
  const open = renderBuilderCall(node, level)

  if (node.type === 'layout') {
    const children = node.children.map((child) => renderNodePhp(child, level + 1)).join('\n\n')
    return `${open}
${children}`
  }

  if (node.children.length === 0) {
    return open
  }

  const children = node.children.map((child) => renderNodePhp(child, level + 1)).join('\n\n')
  const endMethod = endMethodByType[node.type]

  if (!endMethod) {
    return open
  }

  return `${open}
${children}
${'\t'.repeat(level)}->${endMethod}()`
}

const canAssignTopVar = (node: BuilderNode) =>
  !['message', 'accordion', 'tab', 'layout'].includes(node.type)

const collectTopVariables = (nodes: BuilderNode[]) =>
  nodes.filter(canAssignTopVar).map((node) => `\t$${node.name} = get_sub_field( '${node.name}' );`).join('\n')

const renderNativeNode = (node: BuilderNode, variable = `$${node.name}`, inRow = false): string => {
  if (node.type === 'message' || node.type === 'accordion' || node.type === 'tab') {
    return ''
  }

  if (node.type === 'group') {
    const groupVar = inRow ? `get_sub_field( '${node.name}' )` : variable
    const children = node.children.map((child) => renderNativeNode(child, `${groupVar}['${child.name}'] ?? null`, true)).join('\n')
    return `<div class="builder-group builder-group--${node.name}">
${children}
</div>`
  }

  if (node.type === 'repeater') {
    const rows = node.children.map((child) => renderNativeNode(child, `get_sub_field( '${child.name}' )`, true)).join('\n')
    return `<?php if ( have_rows( '${node.name}' ) ) : ?>
\t<div class="builder-repeater builder-repeater--${node.name}">
\t\t<?php while ( have_rows( '${node.name}' ) ) : the_row(); ?>
\t\t\t<div class="builder-repeater__row">
${rows}
\t\t\t</div>
\t\t<?php endwhile; ?>
\t</div>
<?php endif; ?>`
  }

  if (node.type === 'flexible_content') {
    const layouts = node.children
      .map(
        (layout) => `\t\t\t<?php if ( get_row_layout() === '${layout.name}' ) : ?>
\t\t\t\t<div class="builder-layout builder-layout--${layout.name}">
${layout.children.map((child) => renderNativeNode(child, `get_sub_field( '${child.name}' )`, true)).join('\n')}
\t\t\t\t</div>
\t\t\t<?php endif; ?>`,
      )
      .join('\n')
    return `<?php if ( have_rows( '${node.name}' ) ) : ?>
\t<div class="builder-flex builder-flex--${node.name}">
\t\t<?php while ( have_rows( '${node.name}' ) ) : the_row(); ?>
${layouts}
\t\t<?php endwhile; ?>
\t</div>
<?php endif; ?>`
  }

  if (node.renderMode === 'none') {
    return ''
  }

  if (node.renderMode === 'empty') {
    return `<div class="builder-field builder-field--${node.type} builder-field--${node.name}"></div>`
  }

  if (node.renderMode === 'helper' && node.helperFunction.trim()) {
    const args = node.helperArgs.trim() ? `, ${node.helperArgs.trim()}` : ''
    return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--${node.type} builder-field--${node.name}">
\t\t<?php ${node.helperFunction.trim()}( ${variable}${args} ); ?>
\t</div>
<?php endif; ?>`
  }

  if (node.type === 'image') {
    return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--image builder-field--${node.name}">
\t\t<img class="builder-image" src="<?= esc_url( ${variable}['url'] ?? '' ); ?>" alt="<?= esc_attr( ${variable}['alt'] ?? '' ); ?>">
\t</div>
<?php endif; ?>`
  }

  if (node.type === 'gallery') {
    return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--gallery builder-field--${node.name}">
\t\t<?php foreach ( ${variable} as $item ) : ?>
\t\t\t<img class="builder-image" src="<?= esc_url( $item['url'] ?? '' ); ?>" alt="<?= esc_attr( $item['alt'] ?? '' ); ?>">
\t\t<?php endforeach; ?>
\t</div>
<?php endif; ?>`
  }

  if (node.type === 'link' || node.type === 'page_link') {
    return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--link builder-field--${node.name}">
\t\t<a href="<?= esc_url( is_array(${variable}) ? (${variable}['url'] ?? '') : ${variable} ); ?>"><?= esc_html( is_array(${variable}) ? (${variable}['title'] ?? 'Link') : ${variable} ); ?></a>
\t</div>
<?php endif; ?>`
  }

  if (node.type === 'true_false') {
    return `<div class="builder-field builder-field--toggle builder-field--${node.name}" data-state="<?= ${variable} ? 'on' : 'off'; ?>"></div>`
  }

  if (node.type === 'oembed') {
    return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--oembed builder-field--${node.name}">
\t\t<?= ${variable}; ?>
\t</div>
<?php endif; ?>`
  }

  return `<?php if ( ${variable} ) : ?>
\t<div class="builder-field builder-field--${node.type} builder-field--${node.name}">
\t\t<?= is_scalar( ${variable} ) ? ${variable} : ''; ?>
\t</div>
<?php endif; ?>`
}

const renderTemplateMarkup = (schema: SectionSchema) => schema.nodes.map((node) => renderNativeNode(node)).filter(Boolean).join('\n\n')

const renderAdminHead = (schema: SectionSchema) => `add_action( 'acf/input/admin_head', function () use ( $function_name ) {
\t?>
\t<style>
\t\t[data-layout="<?php echo esc_attr( $function_name ); ?>"] > .acf-fields {
\t\t\tdisplay: grid;
\t\t\tgrid-template-columns: repeat(${schema.adminGridColumns}, 1fr);
\t\t\tgap: 0;
\t\t}

\t\t[data-layout="<?php echo esc_attr( $function_name ); ?>"] [data-name="section_id"],
\t\t[data-layout="<?php echo esc_attr( $function_name ); ?>"] [data-name="section_bg"] {
\t\t\twidth: 100% !important;
\t\t}

\t\t[data-layout="<?php echo esc_attr( $function_name ); ?>"] .acf-field {
\t\t\tbox-sizing: border-box;
\t\t}

\t\t[data-layout="<?php echo esc_attr( $function_name ); ?>"] .acf-field[data-width] {
\t\t\tmin-width: 0;
\t\t}
\t</style>
\t<?php
} );`

export const generateFiles = (schema: SectionSchema): GeneratedFile[] => {
  const folder = `template_parts/${schema.sectionName}`
  const fieldsChain = schema.nodes.map((node) => renderNodePhp(node, 3)).join('\n\n')
  const topVariables = collectTopVariables(schema.nodes)
  const markup = renderTemplateMarkup(schema)

  const fieldsPhp = `<?php
\tuse StoutLogic\\AcfBuilder\\FieldsBuilder;

\t$function_name = str_replace('-', '_', basename(__DIR__));

\t$GLOBALS['_builder_' . $function_name] = function( $layout_name ) {

\t\t$layout = new FieldsBuilder( $layout_name );
\t\t$layout
\t\t\t->addFields(top_section('${schema.sectionBackground}'))

${fieldsChain}
\t\t;

\t\treturn [
\t\t\t'layout'  => $layout,
\t\t\t'display' => 'block',
\t\t];
\t};

\teval("function {$function_name}( \\$layout_name ) {
    return \\$GLOBALS['_builder_{$function_name}']( \\$layout_name );
}");

${renderAdminHead(schema)}
`

  const indexPhp = `<?php
\t$section_id = get_sub_field( 'section_id' );
\t$section_bg = get_sub_field( 'section_bg' );
${topVariables ? `${topVariables}\n` : ''}?>

<section class="${schema.sectionClassName}" style="--section-bg:<?= esc_attr( $section_bg ?: '${schema.sectionBackground}' ); ?>;" <?= $section_id ? 'id="' . esc_attr( $section_id ) . '"' : ''; ?>>
\t<div class="container">
\t\t<div class="${schema.sectionClassName}__inner">
${indent(markup || '<div class="builder-empty"></div>', 3)}
\t\t</div>
\t</div>
</section>
`

  const styleScss = `.${schema.sectionClassName} {
\tbackground: var(--section-bg);
\tpadding: 72px 0;

\t&__inner {
\t\tdisplay: grid;
\t\tgrid-template-columns: repeat(12, minmax(0, 1fr));
\t\tgap: 24px;
\t}

\t.builder-field,
\t.builder-group,
\t.builder-repeater,
\t.builder-flex,
\t.builder-layout,
\t.builder-empty {
\t\tgrid-column: span 12;
\t}

\t.builder-empty {
\t\tmin-height: 80px;
\t\tborder: 1px dashed #cfd7e0;
\t\tborder-radius: 16px;
\t}

\t.builder-image {
\t\twidth: 100%;
\t\theight: auto;
\t\tdisplay: block;
\t}
}
`

  const indexJs = `document.addEventListener('DOMContentLoaded', function () {
\tconst section = document.querySelector('.${schema.sectionClassName}');

\tif (!section) {
\t\treturn;
\t}
});
`

  const schemaJson = `${JSON.stringify(schema, null, 2)}\n`

  return [
    { path: `${folder}/fields.php`, content: fieldsPhp },
    { path: `${folder}/index.php`, content: indexPhp },
    { path: `${folder}/style.scss`, content: styleScss },
    { path: `${folder}/index.js`, content: indexJs },
    { path: `${folder}/schema.json`, content: schemaJson },
  ]
}
