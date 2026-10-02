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
          hasTopic && 'cursor-not-allowed opacity-40',
        )}
      >
        <input {...getInputProps()} />
        <div className="max-w-full truncate text-[15px] leading-[1.2] font-semibold">
          {file ? file.name : t('material.upload')}
        </div>
        <div className="mt-[7px] font-mono text-[9px] leading-none font-semibold tracking-[.12em] text-label">
          {file
            ? t('material.remove', {
                type: fileType(file) ?? t('material.file'),
                size: formatSize(file.size),
              })
            : t('material.uploadHint')}
        </div>
      </div>

      <div className="flex items-center gap-[10px] font-mono text-[9px] leading-none font-semibold tracking-[.14em] text-faint">
        <div className="h-px flex-1 bg-line" />
        {t('material.or')}
        <div className="h-px flex-1 bg-line" />
      </div>

      <label
        className={cn(
          'flex min-h-[74px] cursor-text flex-col items-center justify-center gap-1.5 rounded-xl border border-line-2 bg-surface px-3.5 py-3 transition-opacity duration-250',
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

      {error && <p className="text-center text-[13px] leading-[1.35] text-label-2">{t(error)}</p>}
    </>
  )
}
