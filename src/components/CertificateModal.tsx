import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LuDownload, LuShare2, LuX } from 'react-icons/lu'
import ChunkyButton from './ChunkyButton'
import { generateCertificateImage } from '../lib/certificate'
import type { Prediction } from '../lib/predictor'

interface CertificateModalProps {
  prediction: Prediction
  onClose: () => void
}

export default function CertificateModal({ prediction, onClose }: CertificateModalProps) {
  const [image, setImage] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [canShare] = useState(
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function',
  )
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let cancelled = false
    generateCertificateImage(prediction)
      .then((url) => {
        if (!cancelled) setImage(url)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [prediction])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const slug =
    prediction.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'forecast'
  const fileName = `birthday-oracle-${slug}.png`

  const handleDownload = () => {
    if (!image) return
    const link = document.createElement('a')
    link.href = image
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const handleShare = async () => {
    if (!image) return
    try {
      const blob = await (await fetch(image)).blob()
      const file = new File([blob], fileName, { type: 'image/png' })
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Birthday Oracle certificate',
          text: `${prediction.name}'s birthday forecast: ${prediction.monthName} ${prediction.day}`,
        })
      } else if (typeof navigator.share === 'function') {
        await navigator.share({
          title: 'Birthday Oracle certificate',
          text: `${prediction.name}'s birthday forecast: ${prediction.monthName} ${prediction.day}`,
        })
      } else {
        handleDownload()
      }
    } catch {
      // Sharing was cancelled or blocked; the download button is still there.
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-title"
    >
      <button
        type="button"
        aria-label="Close certificate preview"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-ink/70"
      />

      <div className="relative z-10 flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border-[3px] border-ink bg-paper shadow-[8px_8px_0_0_#2A1608]">
        <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink px-5 py-3">
          <h2 id="certificate-title" className="font-display text-lg sm:text-xl">
            Certificate preview
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="grid size-10 place-items-center rounded-[12px] bg-tan text-ink shadow-[0_3px_0_0_#D3BB98] transition-[transform,box-shadow,background-color] duration-100 hover:bg-[#F8EBD9] active:translate-y-[3px] active:shadow-none focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-ink"
          >
            <LuX size={20} strokeWidth={2.75} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-tan/70 px-4 py-5 sm:px-6">
          {image ? (
            <img
              src={image}
              alt={`Birthday Oracle certificate for ${prediction.name}: ${prediction.monthName} ${prediction.day}`}
              className="mx-auto block w-full max-w-[640px] rounded-[14px] border-[3px] border-ink shadow-[5px_5px_0_0_#2A1608]"
            />
          ) : failed ? (
            <p className="grid h-56 place-items-center text-center text-sm font-bold text-ink/70">
              Could not draw the certificate here. Try the download button anyway.
            </p>
          ) : (
            <div className="grid h-56 place-items-center">
              <p className="animate-pulse font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink/60">
                Stamping your certificate…
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse items-stretch justify-center gap-3 border-t-[3px] border-ink px-5 py-3.5 sm:flex-row sm:items-center">
          {canShare && image ? (
            <ChunkyButton
              variant="secondary"
              onClick={handleShare}
              iconLeft={<LuShare2 size={18} strokeWidth={2.5} />}
            >
              Share
            </ChunkyButton>
          ) : null}
          <ChunkyButton
            onClick={handleDownload}
            disabled={!image}
            iconLeft={<LuDownload size={18} strokeWidth={2.75} />}
          >
            Download PNG
          </ChunkyButton>
        </div>
      </div>
    </div>,
    document.body,
  )
}
