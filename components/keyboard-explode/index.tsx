'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import './style.css'

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const FRAME_COUNT = 121
const BATCH_SIZE = 15

function frameUrl(i: number) {
  return `/frames/keyboard/frame_${String(i).padStart(4, '0')}.jpg`
}

const PHASES = [
  { start: 0.0,  end: 0.25, label: 'Assembled',     title: 'Keychron Q1 Pro',     sub: '75% layout. Aluminum chassis. Pure intent.' },
  { start: 0.35, end: 0.65, label: 'Deconstructed', title: 'Every layer, exposed', sub: 'Switches. PCB. Plate. Case. Cable.' },
  { start: 0.75, end: 1.00, label: 'Precision',      title: 'Built to last',        sub: 'Five layers. One purpose.' },
]

interface KeyboardExplodeProps {
  scrollMultiplier?: number
}

// ---------------------------------------------------------------------------
// Component
//
// Gallery mode (default): auto-animates in a compact 700×420 card.
//   Clicking "↗ Full scroll experience" opens the modal.
//
// Modal mode: full-screen overlay with its own scrollable container.
//   Scroll listener attaches to the modal div (not window).
//   Sticky canvas stays pinned while user scrolls inside the modal.
//   ESC or ✕ closes the modal and returns to the gallery.
// ---------------------------------------------------------------------------

export function KeyboardExplode({ scrollMultiplier = 6 }: KeyboardExplodeProps) {
  const [modalOpen, setModalOpen] = useState(false)

  // Canvas shared between both modes
  const canvasRef      = useRef<HTMLCanvasElement>(null)
  const loaderRef      = useRef<HTMLDivElement>(null)
  const loaderFillRef  = useRef<HTMLDivElement>(null)
  const loaderTextRef  = useRef<HTMLParagraphElement>(null)
  const progressRef    = useRef<HTMLDivElement>(null)
  const hintRef        = useRef<HTMLDivElement>(null)
  const phaseRefs      = useRef<(HTMLDivElement | null)[]>([])
  const modalScrollRef = useRef<HTMLDivElement>(null) // modal's scrollable container

  // Shared animation state
  const framesRef    = useRef<HTMLImageElement[]>([])
  const readyRef     = useRef(false)
  const activeRef    = useRef(true)
  const currentRef   = useRef(0)
  const drawnRef     = useRef(-1)
  const progressPct  = useRef(0)
  const autoIdRef    = useRef<ReturnType<typeof setInterval> | null>(null)
  const modalOpenRef = useRef(false)

  // -------------------------------------------------------------------------
  // rAF draw loop — runs always, handles both gallery and modal rendering
  // -------------------------------------------------------------------------
  const tick = useCallback(() => {
    if (!activeRef.current) return

    const canvas = canvasRef.current
    const frames = framesRef.current

    if (readyRef.current && canvas) {
      const idx = currentRef.current
      if (drawnRef.current !== idx && frames[idx]) {
        drawnRef.current = idx
        const ctx = canvas.getContext('2d')!
        const rot = modalOpenRef.current ? (progressPct.current - 0.5) * 3 : 0
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.translate(canvas.width / 2, canvas.height / 2)
        ctx.rotate((rot * Math.PI) / 180)
        ctx.drawImage(frames[idx], -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height)
        ctx.restore()
      }

      if (modalOpenRef.current) {
        // Progress bar
        if (progressRef.current) {
          progressRef.current.style.width = `${progressPct.current * 100}%`
        }
        // Phase overlays
        const p = progressPct.current
        phaseRefs.current.forEach((el, i) => {
          if (!el) return
          el.classList.toggle('visible', p >= PHASES[i].start && p <= PHASES[i].end)
        })
        // Scroll hint
        if (hintRef.current && p > 0.02) hintRef.current.classList.add('hidden')
      }
    }

    requestAnimationFrame(tick)
  }, [])

  // -------------------------------------------------------------------------
  // Modal scroll handler — listens to the modal container, not window
  // -------------------------------------------------------------------------
  const onModalScroll = useCallback(() => {
    const el = modalScrollRef.current
    if (!el) return
    const scrollable = el.scrollHeight - el.clientHeight
    if (scrollable <= 0) return
    const p = Math.max(0, Math.min(1, el.scrollTop / scrollable))
    progressPct.current = p
    currentRef.current = Math.min(Math.floor(p * (FRAME_COUNT - 1)), FRAME_COUNT - 1)
  }, [])

  // -------------------------------------------------------------------------
  // Initial load + gallery auto-animate
  // -------------------------------------------------------------------------
  useEffect(() => {
    const images: HTMLImageElement[] = new Array(FRAME_COUNT)
    framesRef.current = images
    let loaded = 0

    async function loadBatch(start: number) {
      const end = Math.min(start + BATCH_SIZE, FRAME_COUNT)
      await Promise.all(
        Array.from({ length: end - start }, (_, j) => {
          const i = start + j
          return new Promise<void>(resolve => {
            const img = new Image()
            img.onload = () => {
              images[i] = img
              loaded++
              const pct = Math.round((loaded / FRAME_COUNT) * 100)
              if (loaderFillRef.current) loaderFillRef.current.style.width = `${pct}%`
              if (loaderTextRef.current) loaderTextRef.current.textContent = `Loading… ${pct}%`
              resolve()
            }
            img.onerror = () => { loaded++; resolve() }
            img.src = frameUrl(i + 1)
          })
        })
      )
    }

    async function loadAll() {
      for (let i = 0; i < FRAME_COUNT; i += BATCH_SIZE) await loadBatch(i)
      readyRef.current = true
      if (loaderRef.current) loaderRef.current.classList.add('hidden')
      const canvas = canvasRef.current
      if (canvas && images[0]) {
        canvas.getContext('2d')!.drawImage(images[0], 0, 0, canvas.width, canvas.height)
        drawnRef.current = 0
      }
      startAutoAnimate()
    }

    loadAll()
    activeRef.current = true
    requestAnimationFrame(tick)

    return () => {
      activeRef.current = false
      stopAutoAnimate()
    }
  }, [tick])

  // -------------------------------------------------------------------------
  // Auto-animate helpers
  // -------------------------------------------------------------------------
  function startAutoAnimate() {
    stopAutoAnimate()
    let dir = 1
    autoIdRef.current = setInterval(() => {
      currentRef.current += dir
      if (currentRef.current >= FRAME_COUNT - 1) dir = -1
      if (currentRef.current <= 0) dir = 1
      progressPct.current = currentRef.current / (FRAME_COUNT - 1)
    }, 1000 / 20)
  }

  function stopAutoAnimate() {
    if (autoIdRef.current) {
      clearInterval(autoIdRef.current)
      autoIdRef.current = null
    }
  }

  // -------------------------------------------------------------------------
  // Modal open / close effects
  // -------------------------------------------------------------------------
  useEffect(() => {
    modalOpenRef.current = modalOpen

    if (modalOpen) {
      // Stop gallery auto-animate
      stopAutoAnimate()
      // Lock body scroll
      document.body.style.overflow = 'hidden'
      // Reset to frame 0
      currentRef.current = 0
      progressPct.current = 0
      drawnRef.current = -1   // gallery drawnRef — modal has its own
      // Attach scroll listener to modal container (after render)
      const attach = () => {
        const el = modalScrollRef.current
        if (!el) return
        el.scrollTop = 0
        el.addEventListener('scroll', onModalScroll, { passive: true })
      }
      // Small delay to ensure modal DOM is ready
      const t = setTimeout(attach, 50)

      // ESC to close
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal() }
      window.addEventListener('keydown', onKey)

      return () => {
        clearTimeout(t)
        window.removeEventListener('keydown', onKey)
        const el = modalScrollRef.current
        if (el) el.removeEventListener('scroll', onModalScroll)
      }
    } else {
      // Restore body scroll
      document.body.style.overflow = ''
      // Resume auto-animate
      if (readyRef.current) startAutoAnimate()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, onModalScroll])

  function closeModal() { setModalOpen(false) }

  // -------------------------------------------------------------------------
  // Shared canvas node (rendered once, moved between gallery and modal)
  // We render two canvas elements to avoid DOM re-parenting issues
  // -------------------------------------------------------------------------

  const sharedCanvasProps = { width: 1400, height: 763, className: 'ke-canvas' }

  const LoaderNode = (
    <div className="ke-loader" ref={loaderRef}>
      <div className="ke-loader-track">
        <div className="ke-loader-fill" ref={loaderFillRef} style={{ width: '0%' }} />
      </div>
      <p className="ke-loader-text" ref={loaderTextRef}>Loading… 0%</p>
    </div>
  )

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Gallery preview card                                                */}
      {/* ------------------------------------------------------------------ */}
      <div style={{
        width: 'min(700px, 100%)', height: 'min(420px, 50vw)',
        minHeight: 200, position: 'relative',
        background: '#f5f4f0', borderRadius: 16, overflow: 'hidden',
      }}>
        {/* "Open full experience" button */}
        <button
          onClick={() => setModalOpen(true)}
          style={{
            position: 'absolute', top: 12, right: 12, zIndex: 20,
            background: 'rgba(0,0,0,0.55)', color: '#fff',
            fontSize: 11, padding: '6px 14px', borderRadius: 20,
            border: 'none', cursor: 'pointer', letterSpacing: '0.5px',
            backdropFilter: 'blur(8px)', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          ⤢ Full scroll experience
        </button>

        {LoaderNode}
        <canvas ref={canvasRef} {...sharedCanvasProps} />
        {/* Gallery phases hidden — only shown in modal */}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Full-screen modal overlay                                           */}
      {/* ------------------------------------------------------------------ */}
      {modalOpen && (
        <div className="ke-modal-backdrop" onClick={e => { if (e.target === e.currentTarget) closeModal() }}>

          {/* Close button */}
          <button className="ke-modal-close" onClick={closeModal}>✕</button>

          {/* Chromatic progress bar */}
          <div className="ke-progress" ref={progressRef} />

          {/* Scrollable container — scroll listener attaches here */}
          <div ref={modalScrollRef} className="ke-modal-scroll">

            {/* Tall container — creates scroll distance */}
            <div style={{ height: `${scrollMultiplier * 100}vh`, position: 'relative' }}>

              {/* Sticky viewport */}
              <div className="ke-sticky" style={{ background: '#f5f4f0' }}>

                {/* Second canvas for modal — same frames, separate element */}
                <ModalCanvas frames={framesRef} currentRef={currentRef} progressPct={progressPct} />

                {/* Phase overlays */}
                <div className="ke-phases">
                  {PHASES.map((phase, i) => (
                    <div key={i} className="ke-phase" ref={el => { phaseRefs.current[i] = el }}>
                      <p className="ke-label">{phase.label}</p>
                      <p className="ke-title">{phase.title}</p>
                      <p className="ke-sub">{phase.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Scroll hint */}
                <div className="ke-scroll-hint" ref={hintRef}>
                  <span>Scroll</span>
                  <div className="ke-arrow" />
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------
// ModalCanvas — separate canvas for the modal that draws from shared frames
// ---------------------------------------------------------------------------

interface ModalCanvasProps {
  frames: React.MutableRefObject<HTMLImageElement[]>
  currentRef: React.MutableRefObject<number>
  progressPct: React.MutableRefObject<number>
}

function ModalCanvas({ frames, currentRef, progressPct }: ModalCanvasProps) {
  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const activeRef    = useRef(true)
  const localDrawn   = useRef(-1) // own draw tracker — never shared with gallery

  useEffect(() => {
    activeRef.current = true
    localDrawn.current = -1 // always force a draw on mount

    function tick() {
      if (!activeRef.current) return
      const canvas = canvasRef.current
      if (canvas) {
        const idx = currentRef.current
        // Use localDrawn so gallery's drawnRef can't block us
        if (localDrawn.current !== idx && frames.current[idx]) {
          localDrawn.current = idx
          const ctx = canvas.getContext('2d')!
          const rot = (progressPct.current - 0.5) * 3
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.save()
          ctx.translate(canvas.width / 2, canvas.height / 2)
          ctx.rotate((rot * Math.PI) / 180)
          ctx.drawImage(frames.current[idx], -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height)
          ctx.restore()
        }
      }
      requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
    return () => { activeRef.current = false }
  }, [frames, currentRef, progressPct])

  return <canvas ref={canvasRef} className="ke-canvas" width={1400} height={763} />
}

export default KeyboardExplode
