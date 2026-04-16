'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import './style.css'

const VIDEO_SRC = '/videos/scroll-cinema.mp4'
const FRAME_COUNT = 298
const BATCH_SIZE = 30
const LERP_FACTOR = 0.12
const SCROLL_HEIGHT_VH = 30

function frameUrl(i: number) {
  return `/frames/scroll-cinema/frame_${String(i).padStart(4, '0')}.jpg`
}

const SECTIONS = [
  { eyebrow: 'Chapter I', title: 'Into the unknown', body: 'Every great story starts with a single step into uncharted territory.' },
  { eyebrow: 'Chapter II', title: 'The transformation', body: 'What was once familiar dissolves and reshapes into something extraordinary.' },
  { eyebrow: 'Chapter III', title: 'A new perspective', body: 'From the other side, the world looks entirely different.' },
  { eyebrow: 'Chapter IV', title: 'The return', body: 'We carry what we\'ve learned back to where we began, forever changed.' },
]

interface ScrollCinemaProps {
  scrollMultiplier?: number
}

export function ScrollCinema({ scrollMultiplier = SCROLL_HEIGHT_VH }: ScrollCinemaProps) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <div className="sc-preview">
        <video
          src={VIDEO_SRC}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
        />
        <div className="sc-preview-overlay">
          <h3>Scroll Cinema</h3>
          <p>Scroll-driven video background</p>
        </div>
        <button className="sc-open-btn" onClick={() => setModalOpen(true)}>
          &#x2922; Full experience
        </button>
      </div>

      {modalOpen && (
        <CinemaModal
          scrollMultiplier={scrollMultiplier}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  )
}

interface CinemaModalProps {
  scrollMultiplier: number
  onClose: () => void
}

function CinemaModal({ scrollMultiplier, onClose }: CinemaModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const dimRef = useRef<HTMLDivElement>(null)
  const loaderRef = useRef<HTMLDivElement>(null)
  const loaderFillRef = useRef<HTMLDivElement>(null)
  const loaderTextRef = useRef<HTMLParagraphElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  const bitmaps = useRef<(ImageBitmap | null)[]>(new Array(FRAME_COUNT).fill(null))
  const targetFrame = useRef(0)
  const currentFrame = useRef(0)
  const lastDrawn = useRef(-1)
  const activeRef = useRef(true)
  const scrollPct = useRef(0)
  const ready = useRef(false)

  const onScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const scrollable = el.scrollHeight - el.clientHeight
    if (scrollable <= 0) return
    const p = Math.max(0, Math.min(1, el.scrollTop / scrollable))
    scrollPct.current = p
    targetFrame.current = p * (FRAME_COUNT - 1)
  }, [])

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = window.devicePixelRatio || 1
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    lastDrawn.current = -1
  }, [])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    activeRef.current = true
    resizeCanvas()

    async function loadBatch(start: number, loaded: { count: number }) {
      const end = Math.min(start + BATCH_SIZE, FRAME_COUNT)
      await Promise.all(
        Array.from({ length: end - start }, (_, j) => {
          const i = start + j
          return fetch(frameUrl(i + 1))
            .then(r => r.blob())
            .then(blob => createImageBitmap(blob))
            .then(bmp => {
              bitmaps.current[i] = bmp
              loaded.count++
              const pct = Math.round((loaded.count / FRAME_COUNT) * 100)
              if (loaderFillRef.current) loaderFillRef.current.style.width = `${pct}%`
              if (loaderTextRef.current) loaderTextRef.current.textContent = `${pct}%`
            })
            .catch(() => { loaded.count++ })
        })
      )
    }

    async function loadAll() {
      const loaded = { count: 0 }
      for (let i = 0; i < FRAME_COUNT; i += BATCH_SIZE) await loadBatch(i, loaded)
      ready.current = true
      if (loaderRef.current) loaderRef.current.classList.add('sc-loader-hidden')
    }

    loadAll()

    function drawCover(ctx: CanvasRenderingContext2D, bmp: ImageBitmap, cw: number, ch: number) {
      const imgRatio = bmp.width / bmp.height
      const canvasRatio = cw / ch
      let sw: number, sh: number, sx: number, sy: number
      if (imgRatio > canvasRatio) {
        sh = bmp.height
        sw = sh * canvasRatio
        sx = (bmp.width - sw) / 2
        sy = 0
      } else {
        sw = bmp.width
        sh = sw / canvasRatio
        sx = 0
        sy = (bmp.height - sh) / 2
      }
      ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, cw, ch)
    }

    function tick() {
      if (!activeRef.current) return

      const canvas = canvasRef.current
      if (canvas && ready.current) {
        const diff = targetFrame.current - currentFrame.current
        if (Math.abs(diff) > 0.01) {
          currentFrame.current += diff * LERP_FACTOR
        } else {
          currentFrame.current = targetFrame.current
        }

        const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(currentFrame.current)))

        if (lastDrawn.current !== idx && bitmaps.current[idx]) {
          lastDrawn.current = idx
          const ctx = canvas.getContext('2d')!
          drawCover(ctx, bitmaps.current[idx]!, canvas.width, canvas.height)
        }
      }

      if (progressRef.current) {
        progressRef.current.style.width = `${scrollPct.current * 100}%`
      }

      if (hintRef.current && scrollPct.current > 0.01) {
        hintRef.current.classList.add('hidden')
      }

      if (dimRef.current) {
        const dim = Math.min(0.35, scrollPct.current * 0.5)
        dimRef.current.style.setProperty('--dim', String(dim))
      }

      for (let i = 0; i < SECTIONS.length; i++) {
        const card = cardRefs.current[i]
        if (!card) continue
        const rect = card.getBoundingClientRect()
        const visible = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15
        card.classList.toggle('visible', visible)
      }

      requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)

    const scrollEl = scrollRef.current
    scrollEl?.addEventListener('scroll', onScroll, { passive: true })

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', resizeCanvas)

    return () => {
      activeRef.current = false
      document.body.style.overflow = ''
      scrollEl?.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', resizeCanvas)
      bitmaps.current.forEach(b => b?.close())
    }
  }, [onScroll, onClose, resizeCanvas])

  return (
    <div className="sc-modal">
      <div className="sc-progress" ref={progressRef} />
      <button className="sc-close" onClick={onClose}>&#x2715;</button>

      <div className="sc-hint" ref={hintRef}>
        <span>Scroll to explore</span>
        <div className="sc-hint-arrow" />
      </div>

      <div className="sc-loader" ref={loaderRef}>
        <div className="sc-loader-track">
          <div className="sc-loader-fill" ref={loaderFillRef} />
        </div>
        <p className="sc-loader-text" ref={loaderTextRef}>0%</p>
      </div>

      <div ref={scrollRef} className="sc-modal-scroll">
        <div style={{ height: `${scrollMultiplier * 100}vh`, position: 'relative' }}>

          <div className="sc-video-wrap">
            <canvas ref={canvasRef} className="sc-canvas" />
            <div className="sc-video-dim" ref={dimRef} />
          </div>

          <div className="sc-content">
            {SECTIONS.map((section, i) => (
              <div key={i} className="sc-section">
                <div className="sc-card" ref={el => { cardRefs.current[i] = el }}>
                  <p className="sc-eyebrow">{section.eyebrow}</p>
                  <h2>{section.title}</h2>
                  <p>{section.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScrollCinema
