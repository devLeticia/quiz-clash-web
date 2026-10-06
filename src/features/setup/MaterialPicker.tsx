import { cn } from 'cn'
import { useDropzone } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { ACCEPTED_FILES, MAX_FILE_SIZE, materialError, useGame } from '@/stores/game'

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileType(file: File) {
  const extension = file.name.split('.').pop()
  return extension && extension !== file.name ? extension.toUpperCase() : null
}

const DOCS = [
  { label: 'DOC', align: 'self-start', transform: 'translate(-13px,0) rotate(-16deg)' },
  { label: 'MP3', align: 'self-end', transform: 'translate(13px,0) rotate(16deg)' },
  { label: 'PDF', align: 'self-center', transform: 'translate(0,-10px)' },
]

function DocFan() {
  return (
    <div className="pointer-events-none absolute top-0 bottom-0 -left-1.5 w-[72px]" aria-hidden>
      {DOCS.map((doc) => (
        <div
          key={doc.label}
          className="absolute bottom-[-26px] left-1/2 -ml-5 flex h-[54px] w-10 origin-bottom flex-col gap-[3px] rounded-[5px] border-[1.5px] border-[#cfcac0] bg-white px-[5px] pt-[7px]"
          style={{ transform: doc.transform }}
        >
          <div
            className={cn(
              'rounded-[3px] bg-[#e4e2dc] px-1 py-0.5 font-mono text-[7px] leading-none font-bold tracking-[.04em] text-[#8a877f]',
              doc.align,
            )}
          >
            {doc.label}
          </div>
          <div className="mt-0.5 h-0.5 w-4/5 rounded-[1px] bg-[#dedad2]" />
          <div className="h-0.5 w-3/5 rounded-[1px] bg-[#dedad2]" />
        </div>
      ))}
    </div>
  )
}

export function MaterialPicker() {
  const { t } = useTranslation()
  const { material, setMaterial } = useGame()
  const file = material?.type === 'file' ? material.file : null
  const topic = material?.type === 'topic' ? material.text : ''
  const hasTopic = !!topic.trim()
  const error = materialError(material)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPTED_FILES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
    disabled: hasTopic,
    noClick: !!file,
    onDrop: (accepted, rejected) => {
      const dropped = accepted[0] ?? rejected[0]?.file
      if (dropped) setMaterial({ type: 'file', file: dropped })
    },
  })

  return (
    <>
      <div className="relative flex flex-col overflow-hidden rounded-[14px] border border-line-2 bg-surface">
        <div
          {...getRootProps({
            onClick: () => {
              if (file) setMaterial(null)
            },
          })}
          className={cn(
            'relative flex h-[72px] cursor-pointer items-center justify-center overflow-hidden px-4 transition-[background-color,color,opacity] duration-250',
            file ? 'bg-ink text-white' : 'bg-surface text-ink',
            isDragActive && 'bg-slot',
            hasTopic && 'cursor-not-allowed opacity-40',
          )}
        >
          <input {...getInputProps()} />
          <DocFan />
          <div className="relative z-1 min-w-0 text-center">
            <div className="truncate text-[15px] leading-[1.2] font-semibold">
              {file ? file.name : t('material.upload')}
            </div>
            <div
              className={cn(
                'mt-[7px] font-mono text-[9px] leading-none font-semibold tracking-[.12em]',
                file ? 'text-white/60' : 'text-label',
              )}
            >
              {file
                ? t('material.remove', {
                    type: fileType(file) ?? t('material.file'),
                    size: formatSize(file.size),
                  })
                : t('material.uploadHint')}
            </div>
          </div>
        </div>

        <div className="relative z-2 h-0 border-t border-dashed border-[rgb(27_27_32/.16)]">
          <span className="absolute top-0 left-1/2 -translate-1/2 rounded-full border border-line-2 bg-bg px-2 py-1 font-mono text-[9px] leading-none font-bold tracking-[.14em] text-label">
            {t('material.or')}
          </span>
        </div>

        <label
          className={cn(
            'flex h-[72px] cursor-text flex-col items-center justify-center gap-[5px] px-3.5 transition-opacity duration-250',
            file && 'cursor-not-allowed opacity-40',
          )}
        >
          <span className="text-[15px] leading-[1.2] font-semibold">{t('material.topic')}</span>
          <Input
            value={topic}
            onChange={(e) => setMaterial({ type: 'topic', text: e.target.value })}
            maxLength={200}
            disabled={!!file}
            placeholder={t('material.topicPlaceholder')}
            className="h-auto rounded-none border-0 bg-transparent p-0 text-center text-sm leading-[1.2] text-ink placeholder:text-faint focus-visible:ring-0 md:text-sm"
          />
        </label>
      </div>

      {error && <p className="text-center text-[13px] leading-[1.35] text-label-2">{t(error)}</p>}
    </>
  )
}
