import { cn } from 'cn'
import { useDropzone } from 'react-dropzone'
import { Input } from '@/components/ui/input'
import { useGame } from '@/stores/game'

const ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'text/plain': ['.txt'],
  'audio/*': [],
  'image/*': [],
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileType(file: File) {
  const extension = file.name.split('.').pop()
  return extension && extension !== file.name ? extension.toUpperCase() : 'FILE'
}

export function MaterialPicker() {
  const { material, setMaterial } = useGame()
  const file = material?.type === 'file' ? material.file : null
  const topic = material?.type === 'topic' ? material.text : ''

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPT,
    multiple: false,
    noClick: !!file,
    onDrop: (files) => {
      if (files[0]) setMaterial({ type: 'file', file: files[0] })
    },
  })

  return (
    <>
      <div
        {...getRootProps({
          onClick: () => {
            if (file) setMaterial(null)
          },
        })}
        className={cn(
          'flex min-h-[74px] cursor-pointer flex-col items-center justify-center rounded-xl px-4 text-center transition-colors duration-250',
          file
            ? 'border border-ink bg-ink text-white'
            : 'border-[1.5px] border-dashed border-line-dashed bg-surface text-ink',
          isDragActive && 'border-ink bg-slot',
        )}
      >
        <input {...getInputProps()} />
        <div className="max-w-full truncate text-[15px] leading-[1.2] font-semibold">
          {file ? file.name : 'Upload your study material'}
        </div>
        <div className="mt-[7px] font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
          {file
            ? `TAP TO REMOVE · ${fileType(file)} · ${formatSize(file.size)}`
            : 'PDF · DOC · SLIDES · AUDIO'}
        </div>
      </div>

      <div className="flex items-center gap-[10px] font-mono text-[9px] leading-none font-semibold tracking-[.14em] text-faint">
        <div className="h-px flex-1 bg-line" />
        OR
        <div className="h-px flex-1 bg-line" />
      </div>

      <label className="flex min-h-[74px] cursor-text flex-col items-center justify-center gap-1.5 rounded-xl border border-line-2 bg-surface px-3.5 py-3">
        <span className="text-[15px] leading-[1.2] font-semibold">Type a topic</span>
        <Input
          value={topic}
          onChange={(e) => setMaterial({ type: 'topic', text: e.target.value })}
          placeholder="e.g. Cell biology, World War II"
          className="h-auto rounded-none border-0 bg-transparent p-0 text-center text-sm leading-[1.2] text-ink placeholder:text-faint focus-visible:ring-0 md:text-sm"
        />
      </label>
    </>
  )
}
