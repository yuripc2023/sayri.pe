import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { solutions } from '../../data/solutions'
import './solution-navigation.css'

export function SolutionNavigation({ slug }: { slug: string }) {
  const navigationRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const index = solutions.findIndex(solution => solution.slug === slug)
  useEffect(() => {
    const portrait = navigationRef.current?.closest('main')?.querySelector<HTMLElement>(
      '.commercial-portrait, .parking-portrait, .elections-portrait, .logistics-portrait, .solution-portrait'
    )
    if (!portrait || index < 0) return
    const mascot = portrait.querySelector<HTMLElement>('.sector-mascot')
    if (!mascot) return
    const mobile = window.matchMedia('(max-width: 650px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let gesture: { id: number; x: number; y: number } | null = null
    let offset = 0
    let animation: Animation | null = null
    let leaving = false
    portrait.classList.add('solution-swipe-surface')
    const clearVisual = () => {
      animation?.cancel()
      animation = null
      offset = 0
      leaving = false
      mascot.style.removeProperty('transform')
      mascot.style.removeProperty('will-change')
      portrait.classList.remove('solution-swipe-dragging')
    }
    const reset = () => { gesture = null; clearVisual() }
    const settle = (destination?: string) => {
      gesture = null
      leaving = Boolean(destination)
      portrait.classList.remove('solution-swipe-dragging')
      const target = destination ? Math.sign(offset) * (portrait.clientWidth + 40) : 0
      animation = mascot.animate([
        { transform: `translate3d(${offset}px, 0, 0)`, opacity: 1 },
        { transform: `translate3d(${target}px, 0, 0)`, opacity: destination ? 0 : 1 },
      ], { duration: reducedMotion.matches ? 0 : destination ? 180 : 220, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' })
      animation.onfinish = () => {
        clearVisual()
        if (destination) navigate(destination)
      }
    }
    const onDown = (event: PointerEvent) => {
      if (leaving) return
      if (!mobile.matches || !event.isPrimary || event.button !== 0) { reset(); return }
      if ((event.target as Element).closest('a, button, input, select, textarea')) return
      // A new drag may interrupt the return animation without jumping to the center.
      const currentOffset = new DOMMatrixReadOnly(getComputedStyle(mascot).transform).m41
      animation?.cancel()
      animation = null
      offset = currentOffset
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY }
      gesture.x -= offset
      mascot.style.willChange = 'transform'
      portrait.classList.add('solution-swipe-dragging')
      portrait.setPointerCapture(event.pointerId)
    }
    const onMove = (event: PointerEvent) => {
      if (!gesture || gesture.id !== event.pointerId) return
      const x = Math.abs(event.clientX - gesture.x)
      const y = Math.abs(event.clientY - gesture.y)
      // A vertical intent belongs to native page scrolling for the entire gesture.
      if (y > 12 && y > x) { settle(); return }
      if (x > 6 && x > y * 1.2) {
        offset = Math.max(-portrait.clientWidth, Math.min(portrait.clientWidth, event.clientX - gesture.x))
        mascot.style.transform = `translate3d(${offset}px, 0, 0)`
      }
    }
    const onUp = (event: PointerEvent) => {
      if (!gesture || gesture.id !== event.pointerId) return
      const x = event.clientX - gesture.x
      const y = event.clientY - gesture.y
      if (!mobile.matches || Math.abs(x) < 60 || Math.abs(x) < Math.abs(y) * 1.5) { settle(); return }
      offset = Math.max(-portrait.clientWidth, Math.min(portrait.clientWidth, x))
      const destination = solutions[(index + (x < 0 ? 1 : -1) + solutions.length) % solutions.length]
      settle(`/soluciones/${destination.slug}`)
    }
    const onCancel = () => { if (gesture) settle() }
    const onDragStart = (event: DragEvent) => { if (mobile.matches) event.preventDefault() }
    portrait.addEventListener('pointerdown', onDown)
    portrait.addEventListener('pointermove', onMove)
    portrait.addEventListener('pointerup', onUp)
    portrait.addEventListener('pointercancel', onCancel)
    portrait.addEventListener('lostpointercapture', onCancel)
    portrait.addEventListener('dragstart', onDragStart)
    mobile.addEventListener('change', reset)
    return () => {
      portrait.removeEventListener('pointerdown', onDown)
      portrait.removeEventListener('pointermove', onMove)
      portrait.removeEventListener('pointerup', onUp)
      reset()
      portrait.classList.remove('solution-swipe-surface')
      portrait.removeEventListener('pointercancel', onCancel)
      portrait.removeEventListener('lostpointercapture', onCancel)
      portrait.removeEventListener('dragstart', onDragStart)
      mobile.removeEventListener('change', reset)
    }
  }, [index, navigate])
  if (index < 0) return null
  const previous = solutions[(index - 1 + solutions.length) % solutions.length]
  const next = solutions[(index + 1) % solutions.length]

  return <nav ref={navigationRef} className="solution-navigation" aria-label="Explorar otros rubros">
    <Link to={`/soluciones/${previous.slug}`} rel="prev" aria-label={`Rubro anterior: ${previous.category}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>
      <span className="solution-navigation-label" aria-hidden="true">{previous.category}</span>
    </Link>
    <Link to={`/soluciones/${next.slug}`} rel="next" aria-label={`Siguiente rubro: ${next.category}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg>
      <span className="solution-navigation-label" aria-hidden="true">{next.category}</span>
    </Link>
  </nav>
}
