import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { usePreferences } from '../hooks/usePreferences.jsx'

const SPACING = 46
const INFLUENCE = 150
const MAX_RIPPLES = 8

export default function DotGrid() {
  const canvasRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const { theme } = usePreferences()
  const light = theme === 'light'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const context = canvas.getContext('2d', { alpha: true })
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const interactive = !reducedMotion && !coarse

    let width = 0
    let height = 0
    let dots = []
    let ripples = []
    let frame = 0
    let running = true
    let mouse = { x: -9999, y: -9999, active: false }
    let lastRipple = { x: 0, y: 0, time: 0 }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cols = Math.ceil(width / SPACING) + 2
      const rows = Math.ceil(height / SPACING) + 2
      const offsetX = (width - (cols - 1) * SPACING) / 2
      const offsetY = (height - (rows - 1) * SPACING) / 2
      dots = []
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * SPACING
          const y = offsetY + row * SPACING
          dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 })
        }
      }
      drawFrame()
    }

    function drawConnections() {
      context.strokeStyle = light ? 'rgba(160, 234, 23, 0.16)' : 'rgba(160, 234, 23, 0.1)'
      context.lineWidth = 1
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i]
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < SPACING * 1.45) {
            context.beginPath()
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
            context.stroke()
          }
        }
      }
    }

    function drawFrame() {
      context.clearRect(0, 0, width, height)
      drawConnections()
      context.fillStyle = light ? 'rgba(26, 23, 18, 0.28)' : 'rgba(244, 241, 234, 0.28)'
      for (const dot of dots) {
        context.beginPath()
        context.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2)
        context.fill()
      }
    }

    function onPointerMove(event) {
      mouse.x = event.clientX
      mouse.y = event.clientY
      mouse.active = true
      const now = performance.now()
      const moved = Math.hypot(event.clientX - lastRipple.x, event.clientY - lastRipple.y)
      if (moved > 16 && now - lastRipple.time > 70) {
        ripples.push({ x: event.clientX, y: event.clientY, born: now, strength: Math.min(1, moved / 48) })
        if (ripples.length > MAX_RIPPLES) ripples.shift()
        lastRipple = { x: event.clientX, y: event.clientY, time: now }
      }
    }

    function onPointerLeave() {
      mouse.active = false
    }

    function tick(now) {
      if (!running) return
      ripples = ripples.filter((ripple) => now - ripple.born < 1400)

      for (const dot of dots) {
        let tx = dot.ox
        let ty = dot.oy
        let glow = 0

        if (mouse.active) {
          const dx = dot.ox - mouse.x
          const dy = dot.oy - mouse.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < INFLUENCE) {
            const force = (1 - dist / INFLUENCE) ** 2
            tx += (dx / dist) * force * 16
            ty += (dy / dist) * force * 16
            glow = force
          }
        }

        for (const ripple of ripples) {
          const age = (now - ripple.born) / 1000
          const dx = dot.ox - ripple.x
          const dy = dot.oy - ripple.y
          const dist = Math.hypot(dx, dy) || 1
          const radius = age * 220
          const band = Math.abs(dist - radius)
          if (band < 46) {
            const fade = Math.max(0, 1 - age / 1.4)
            const wave = Math.cos((band / 46) * Math.PI) * fade * ripple.strength
            tx += (dx / dist) * wave * 10
            ty += (dy / dist) * wave * 10
            glow = Math.max(glow, Math.abs(wave) * 0.8)
          }
        }

        dot.vx += (tx - dot.x) * 0.12
        dot.vy += (ty - dot.y) * 0.12
        dot.vx *= 0.78
        dot.vy *= 0.78
        dot.x += dot.vx
        dot.y += dot.vy
        dot.glow = glow
      }

      context.clearRect(0, 0, width, height)
      drawConnections()
      for (const dot of dots) {
        const glow = dot.glow || 0
        context.fillStyle = light
          ? `rgba(160, 234, 23, ${0.28 + glow * 0.55})`
          : `rgba(160, 234, 23, ${0.22 + glow * 0.6})`
        context.beginPath()
        context.arc(dot.x, dot.y, 1.5 + glow * 0.9, 0, Math.PI * 2)
        context.fill()
      }

      frame = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)

    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave)
      frame = requestAnimationFrame(tick)
    }

    return () => {
      running = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [reducedMotion, light])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  )
}
