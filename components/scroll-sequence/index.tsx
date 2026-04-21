'use client'
import { useEffect, useRef, useCallback } from 'react'
import './style.css'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Phase {
  label: string
  title: string
  sub: string
  start: number // 0-1 scroll progress
  end: number   // 0-1 scroll progress
}

interface ScrollSequenceProps {
  /** Total number of frames in the sequence */
  frameCount?: number
  /** How many viewport-heights the scroll container is (controls pacing) */
  scrollMultiplier?: number
  /** Canvas size in px */
  canvasSize?: number
  /** Phase overlays tied to scroll ranges */
  phases?: Phase[]
}

// ---------------------------------------------------------------------------
// Default phases
// ---------------------------------------------------------------------------

const DEFAULT_PHASES: Phase[] = [
  { label: 'Phase 01', title: 'Form Follows Function', sub: 'Every curve is intentional.', start: 0.0, end: 0.28 },
  { label: 'Phase 02', title: 'Precision Engineered', sub: 'Down to the last micron.', start: 0.35, end: 0.63 },
  { label: 'Phase 03', title: 'Ready to Ship', sub: 'Your next obsession.', start: 0.70, end: 1.0 },
]

// ---------------------------------------------------------------------------
// Frame generation — produces frames on an offscreen canvas.
// In a real project, replace generateFrames() with loadFrames() that fetches
// WebP files extracted from your product video via ffmpeg.
//
// ffmpeg command (from the video):
//   ffmpeg -i product.mp4 -vf fps=24 frames/frame-%04d.webp
// ---------------------------------------------------------------------------

function generateFrames(count: number, size: number): HTMLCanvasElement[] {
  return Array.from({ length: count }, (_, i) => {
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')!
    const progress = i / (count - 1)
    const hue = progress * 280 + 200 // 200 → 480 (loops through purple → green)
    const hue2 = hue + 60

    // Background
    ctx.fillStyle = '#080810'
    ctx.fillRect(0, 0, size, size)

    // Gradient blob
    const cx = size / 2 + Math.sin(progress * Math.PI * 2) * size * 0.12
    const cy = size / 2 + Math.cos(progress * Math.PI * 3) * size * 0.08
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.55)
    grad.addColorStop(0, `hsl(${hue}, 80%, 65%)`)
    grad.addColorStop(0.5, `hsl(${hue2}, 70%, 40%)`)
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)

    // Secondary orb
    const ox = size * 0.3 + Math.cos(progress * Math.PI * 4) * size * 0.15
    const oy = size * 0.7 + Math.sin(progress * Math.PI * 2) * size * 0.1
    const grad2 = ctx.createRadialGradient(ox, oy, 0, ox, oy, size * 0.3)
    grad2.addColorStop(0, `hsl(${hue + 120}, 90%, 60%)`)
    grad2.addColorStop(1, 'transparent')
    ctx.fillStyle = grad2
    ctx.fillRect(0, 0, size, size)

    return c
  })
}

// ---------------------------------------------------------------------------
// Batch preload helper — for real image sequences, swap generateFrames() with:
//
//   async function loadFramesBatched(urls: string[], onProgress: (n: number) => void) {
//     const images: HTMLImageElement[] = new Array(urls.length)
//     const BATCH = 15 // Browsers limit ~6 concurrent connections per domain;
//                     // batches of 15 keep the pipeline saturated without
//                     // overwhelming the browser.
//     for (let i = 0; i < urls.length; i += BATCH) {
//       const batch = urls.slice(i, i + BATCH)
//       await Promise.all(batch.map((url, j) => new Promise<void>(resolve => {
//         const img = new Image()
//         img.onload = () => { images[i + j] = img; onProgress(i + j); resolve() }
//         img.src = url
//       })))
//     }
//     return images
//   }
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ScrollSequence({
  frameCount = 90,
  scrollMultiplier = 5,
  canvasSize = 500,
  phases = DEFAULT_PHASES,
}: ScrollSequenceProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const loaderRef = useRef<HTMLDivElement>(null)
  const loaderFillRef = useRef<HTMLDivElement>(null)
  const loaderTextRef = useRef<HTMLParagraphElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const phaseRefs = useRef<(HTMLDivElement | null)[]>([])

  // Mutable refs — avoids stale closures in rAF loop
  const framesRef = useRef<HTMLCanvasElement[]>([])
  const currentFrameRef = useRef(0)
  const drawFrameRef = useRef(-1)
  const scrollProgressRef = useRef(0)

  // -------------------------------------------------------------------------
  // Scroll calculation — separated from rendering (passive listener)
  // -------------------------------------------------------------------------
  const handleScroll = useCallback(() => {
    const el = outerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    // progress = how far the sticky container has scrolled (0 → 1)
    const scrollable = rect.height - window.innerHeight
    const progress = Math.max(0, Math.min(1, -rect.top / scrollable))

    scrollProgressRef.current = progress
    currentFrameRef.current = Math.min(
      Math.floor(progress * (framesRef.current.length - 1)),
      framesRef.current.length - 1
    )
  }, [])

  // -------------------------------------------------------------------------
  // rAF draw loop — never redraws the same frame twice
  // -------------------------------------------------------------------------
  const tick = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const frameIdx = currentFrameRef.current
    if (drawFrameRef.current !== frameIdx && framesRef.current[frameIdx]) {
      drawFrameRef.current = frameIdx
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(framesRef.current[frameIdx], 0, 0, canvas.width, canvas.height)

      // Subtle rotation for 3D feel
      const rotation = (scrollProgressRef.current - 0.5) * 4
      canvas.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`
    }

    // Chromatic progress bar
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${scrollProgressRef.current * 100}%`
    }

    // Phase overlays — tied to scroll ranges, not timers
    const p = scrollProgressRef.current
    phases.forEach((phase, i) => {
      const el = phaseRefs.current[i]
      if (!el) return
      const visible = p >= phase.start && p <= phase.end
      el.classList.toggle('visible', visible)
    })

    requestAnimationFrame(tick)
  }, [phases])

  // -------------------------------------------------------------------------
  // Setup
  // -------------------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Generate frames (replace with loadFramesBatched() for real images)
    const frames = generateFrames(frameCount, canvasSize)
    framesRef.current = frames

    // Simulate batch-loading progress bar
    let loaded = 0
    const interval = setInterval(() => {
      loaded = Math.min(loaded + Math.ceil(frameCount / 20), frameCount)
      const pct = Math.round((loaded / frameCount) * 100)
      if (loaderFillRef.current) loaderFillRef.current.style.width = `${pct}%`
      if (loaderTextRef.current) loaderTextRef.current.textContent = `Loading… ${pct}%`
      if (loaded >= frameCount) {
        clearInterval(interval)
        if (loaderRef.current) loaderRef.current.classList.add('hidden')
        // Draw first frame immediately
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(frames[0], 0, 0, canvas.width, canvas.height)
      }
    }, 60)

    // Passive scroll listener — never blocks scrolling
    window.addEventListener('scroll', handleScroll, { passive: true })

    // Start rAF loop
    const rafId = requestAnimationFrame(tick)

    return () => {
      clearInterval(interval)
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(rafId)
    }
  }, [frameCount, canvasSize, handleScroll, tick])

  const scrollHeight = `${scrollMultiplier * 100}vh`

  return (
    <div className="ss-outer" ref={outerRef} style={{ height: scrollHeight }}>
      {/* Chromatic progress bar */}
      <div className="ss-progress-bar" ref={progressBarRef} style={{ width: '0%' }} />

      {/* Sticky viewport — pins canvas while user scrolls */}
      <div className="ss-sticky">

        {/* Loading overlay with batch progress bar */}
        <div className="ss-loader" ref={loaderRef}>
          <div className="ss-loader-bar-track">
            <div className="ss-loader-bar-fill" ref={loaderFillRef} style={{ width: '0%' }} />
          </div>
          <p className="ss-loader-text" ref={loaderTextRef}>Loading… 0%</p>
        </div>

        {/* Canvas — pixel-perfect, instant frame switching */}
        <canvas
          ref={canvasRef}
          className="ss-canvas"
          width={canvasSize}
          height={canvasSize}
        />

        {/* Phase overlays — tied to scroll ranges */}
        <div className="ss-phases">
          {phases.map((phase, i) => (
            <div
              key={i}
              className="ss-phase"
              ref={el => { phaseRefs.current[i] = el }}
            >
              <p className="ss-phase-label">{phase.label}</p>
              <p className="ss-phase-title">{phase.title}</p>
              <p className="ss-phase-sub">{phase.sub}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export default ScrollSequence
