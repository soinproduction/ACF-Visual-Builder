import type { GeneratedFile, SectionSchema } from '../lib/types'

type ExportPanelProps = {
  files: GeneratedFile[]
  schema: SectionSchema
}

async function saveToDirectory(schema: SectionSchema, files: GeneratedFile[]) {
  const picker = (window as Window & {
    showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>
  }).showDirectoryPicker

  if (!picker) {
    throw new Error('File System Access API is not available in this browser.')
  }

  const root = await picker()
  const sectionDir = await root.getDirectoryHandle(schema.sectionName, { create: true })

  for (const file of files) {
    const segments = file.path.split('/').slice(2)
    let directory = sectionDir

    for (let index = 1; index < segments.length - 1; index += 1) {
      directory = await directory.getDirectoryHandle(segments[index], { create: true })
    }

    const leaf = await directory.getFileHandle(segments[segments.length - 1], { create: true })
    const writer = await leaf.createWritable()
    await writer.write(file.content)
    await writer.close()
  }
}

export function ExportPanel({ files, schema }: ExportPanelProps) {
  const handleDownload = async () => {
    try {
      await saveToDirectory(schema, files)
      window.alert(`Section files saved into "${schema.sectionName}" via directory picker.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save files.'
      window.alert(message)
    }
  }

  return (
    <section className="panel panel--export">
      <div className="panel__header">
        <h2>Export</h2>
        <p>Generated output mirrors the section contract in your WordPress theme.</p>
      </div>

      <button type="button" className="primary" onClick={handleDownload}>
        Save Section Folder
      </button>

      <div className="file-list">
        {files.map((file) => (
          <details key={file.path}>
            <summary>{file.path}</summary>
            <pre>{file.content}</pre>
          </details>
        ))}
      </div>
    </section>
  )
}
