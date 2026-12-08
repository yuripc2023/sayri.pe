import { useLayoutEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { solutions } from '../../data/solutions'
import { sectorMascots } from '../../data/sectorMascots'
import { armors } from '../../data/armors'
import './solution-navigation.css'

// Pending solutions without a portrait remain accessible in the catalogue.
const navigableSolutions = solutions.filter(solution => Object.hasOwn(sectorMascots, solution.slug))

export function SolutionNavigation({ slug }: { slug: string }) {
  const navigationRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const index = navigableSolutions.findIndex(solution => solution.slug === slug)
  useLayoutEffect(() => {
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
    // Decorative neighboring slides reuse the current portrait layout, with each
    // sector's own image, emblem and label. React keeps ownership of the real slide.
    const neighbors = [-1, 1].map(step => {
      const solution = navigableSolutions[(index + step + navigableSolutions.length) % navigableSolutions.length]
      const asset = sectorMascots[solution.slug]
      const armor = armors.find(item => item.slug === solution.slug)
      const slide = mascot.cloneNode(true) as HTMLElement
      slide.classList.add('solution-swipe-neighbor')
      slide.setAttribute('aria-hidden', 'true')
      slide.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
      const image = slide.querySelector('img')
      if (image && asset) {
        image.src = asset.src
        void image.decode().catch(() => {})
      }
      if (armor && asset) {
        slide.className = `sector-mascot mascot-${armor.form} solution-swipe-neighbor`
        slide.style.setProperty('--mascot-color', armor.color)
        slide.querySelector('path')?.setAttribute('d', armor.emblem)
        const label = slide.querySelector('strong')
        const personality = slide.querySelector('small')
        if (label) label.textContent = armor.label
        if (personality) personality.textContent = asset.personality
      }
      portrait.append(slide)
      return { slide, step }
    })
    let neighborAnimations: Animation[] = []
    let slideWidth = mascot.clientWidth
    const measureSlides = () => {
      slideWidth = mascot.clientWidth
      const left = mascot.offsetLeft
      const top = mascot.offsetTop
      const height = mascot.clientHeight
      for (const { slide, step } of neighbors) {
        slide.style.left = `${left}px`
        slide.style.top = `${top}px`
        slide.style.width = `${slideWidth}px`
        slide.style.height = `${height}px`
        slide.style.transform = `translate3d(${step * slideWidth}px, 0, 0)`
      }
    }
    const positionNeighbors = (x: number) => {
      for (const { slide, step } of neighbors) {
        slide.style.transform = `translate3d(${x + step * slideWidth}px, 0, 0)`
        slide.style.visibility = x ? 'visible' : 'hidden'
      }
    }
    measureSlides()
    positionNeighbors(0)
    const clearVisual = () => {
      animation?.cancel()
      animation = null
      neighborAnimations.forEach(item => item.cancel())
      neighborAnimations = []
      positionNeighbors(0)
      offset = 0
      leaving = false
      mascot.style.removeProperty('transform')
      mascot.style.removeProperty('will-change')
      portrait.classList.remove('solution-swipe-dragging')
    }
    const reset = () => { gesture = null; clearVisual(); measureSlides() }
    const settle = (destination?: string) => {
      gesture = null
      leaving = Boolean(destination)
      portrait.classList.remove('solution-swipe-dragging')
      const width = slideWidth
      const target = destination ? Math.sign(offset) * width : 0
      positionNeighbors(offset)
      const options: KeyframeAnimationOptions = {
        duration: reducedMotion.matches ? 0 : Math.max(100, 220 * Math.abs(target - offset) / width),
        easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards',
      }
      neighborAnimations = neighbors.map(({ slide, step }) => slide.animate([
        { transform: `translate3d(${offset + step * width}px, 0, 0)` },
        { transform: `translate3d(${target + step * width}px, 0, 0)` },
      ], options))
      animation = mascot.animate([
        { transform: `translate3d(${offset}px, 0, 0)` },
        { transform: `translate3d(${target}px, 0, 0)` },
      ], options)
      animation.onfinish = () => {
        // The neighboring slide is already centered. Replace the route without
        // replaying an entrance or restoring the outgoing mascot for a frame.
        if (destination) navigate(destination)
        else clearVisual()
      }
    }
    const onDown = (event: PointerEvent) => {
      if (leaving) return
      if (!mobile.matches || !event.isPrimary || event.button !== 0) { reset(); return }
      if ((event.target as Element).closest('a, button, input, select, textarea')) return
      measureSlides()
      // A new drag may interrupt the return animation without jumping to the center.
      const currentOffset = new DOMMatrixReadOnly(getComputedStyle(mascot).transform).m41
      animation?.cancel()
      animation = null
      neighborAnimations.forEach(item => item.cancel())
      neighborAnimations = []
      offset = currentOffset
      mascot.style.transform = `translate3d(${offset}px, 0, 0)`
      positionNeighbors(offset)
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
        offset = Math.max(-slideWidth, Math.min(slideWidth, event.clientX - gesture.x))
        mascot.style.transform = `translate3d(${offset}px, 0, 0)`
        positionNeighbors(offset)
      }
    }
    const onUp = (event: PointerEvent) => {
      if (!gesture || gesture.id !== event.pointerId) return
      const x = event.clientX - gesture.x
      const y = event.clientY - gesture.y
      if (!mobile.matches || Math.abs(x) < 60 || Math.abs(x) < Math.abs(y) * 1.5) { settle(); return }
      offset = Math.max(-slideWidth, Math.min(slideWidth, x))
      const destination = navigableSolutions[(index + (x < 0 ? 1 : -1) + navigableSolutions.length) % navigableSolutions.length]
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
    window.addEventListener('resize', reset)
    reducedMotion.addEventListener('change', reset)
    return () => {
      portrait.removeEventListener('pointerdown', onDown)
      portrait.removeEventListener('pointermove', onMove)
      portrait.removeEventListener('pointerup', onUp)
      reset()
      neighbors.forEach(({ slide }) => slide.remove())
      portrait.classList.remove('solution-swipe-surface')
      portrait.removeEventListener('pointercancel', onCancel)
      portrait.removeEventListener('lostpointercapture', onCancel)
      portrait.removeEventListener('dragstart', onDragStart)
      mobile.removeEventListener('change', reset)
      window.removeEventListener('resize', reset)
      reducedMotion.removeEventListener('change', reset)
    }
  }, [index, navigate])
  if (index < 0) return null
  const previous = navigableSolutions[(index - 1 + navigableSolutions.length) % navigableSolutions.length]
  const next = navigableSolutions[(index + 1) % navigableSolutions.length]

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
