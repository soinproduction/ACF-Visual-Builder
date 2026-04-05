# SoinLab Section Builder

Local React app for visually assembling ACF-driven section folders for this theme.

It is designed around the existing `template_parts/section-*` contract and exports code that fits the current `acf/builder.php` registration flow.

## Current Scope

- visual section builder for ACF field structures
- exports a ready section folder structure
- supports nested containers
- supports helper-first or native output modes
- tuned for this project's ACF Builder workflow

## Exported Files

The builder exports:

- `fields.php`
- `index.php`
- `style.scss`
- `index.js`
- `schema.json`

The generated output is intended for a section folder like:

```text
template_parts/section-your-name/
```

## Main Capabilities

### Section setup

- section folder name
- section title
- section background
- output mode
- admin grid columns

### Field support

The builder currently includes the main field types used by the project and the cheatsheet-driven ACF Builder flow:

- basic: `text`, `textarea`, `number`, `range`, `email`, `url`, `password`
- content: `wysiwyg`, `oembed`, `image`, `file`, `gallery`
- choice: `select`, `checkbox`, `radio`, `true_false`
- relational: `link`, `post_object`, `page_link`, `relationship`, `taxonomy`, `user`
- jquery-like: `google_map`, `date_picker`, `date_time_picker`, `time_picker`, `color_picker`
- layout/control: `message`, `accordion`, `tab`, `group`, `repeater`, `flexible_content`, `layout`

### Nested structures

Supported nested flows:

- `group` -> fields
- `repeater` -> fields
- `flexible_content` -> layouts
- `layout` -> fields

Container validation is enforced in the UI and in append logic, so unsupported node types are not added into the wrong parent.

### Layout model

The builder uses a simplified visual layout model:

- 12-column flow by default
- field width is controlled by `span`
- rows are optional and available for taller elements
- blocks flow naturally left to right

For export:

- `wrapper.width` is generated from `span`
- `grid-row: span N;` is generated when row span is greater than `1`
- manual wrapper styles can still be added

### Output modes

Each field can use:

- `none`
- `empty`
- `native`
- `helper`

Helper mode supports:

- helper function name
- helper args

This is intended to work with project helpers such as image, gallery, link, and editor rendering helpers.

### Editor tooling

`wysiwyg` fields support:

- tabs
- media upload toggle
- delay
- toolbar tools

Toolbar tools are managed visually in the custom toolbar builder and map to the local `tools()` helper format.

### Field settings UI

The inspector is split into tabs:

- `Basic`
- `Layout`
- `Output`
- `Field`
- `Nested`
- `Advanced`

This keeps the builder usable as the amount of per-field configuration grows.

## UI Structure

Current layout:

- top row: section-level settings
- left column: `Section Board`
- right column: `Field Palette` + `Inspector`
- bottom full width: `Export`

## Visual System

The app currently uses:

- dark UI base
- vivid accent colors for hierarchy
- depth-based nested highlighting

Nested depth is visually emphasized so container hierarchy is easier to read when working inside `group`, `repeater`, and `layout`.

## Project Structure

### Main files

- `src/App.tsx`
- `src/styles/app.css`

### Components

- `src/components/Canvas.tsx`
- `src/components/ComponentPickerModal.tsx`
- `src/components/ExportPanel.tsx`
- `src/components/Inspector.tsx`
- `src/components/Palette.tsx`
- `src/components/WysiwygToolbarBuilder.tsx`

### Builder logic

- `src/lib/config.ts`
- `src/lib/php.ts`
- `src/lib/schema.ts`
- `src/lib/tree.ts`
- `src/lib/types.ts`

## Run

Inside the app folder:

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

From the repo root:

```bash
npm run builder:dev
npm run builder:build
```

## Export Notes

- export uses the browser directory picker
- files are written into the selected directory under the section folder name
- generated PHP is aimed at the existing section contract already used in the theme

## Current Limitations

- reorder UX is still basic and should be improved further
- generated `index.php` is generic and not yet pattern-smart for all project section styles
- some advanced ACF field options still rely on `Advanced Config JSON`
- styling has been iterated heavily and may need one more cleanup pass for final polish

## Push Readiness

Functional readiness:

- app builds successfully with `npm run build`
- core builder flow is implemented
- docs are updated

Repository note:

- the current working directory does not contain `.git`
- because of that, staging, committing, or pushing could not be performed from here

## Suggested Next Steps

- finalize the visual system
- improve reorder UX
- add smarter section presets
- add richer export templates per section pattern
