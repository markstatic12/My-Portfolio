import { useEffect, useRef } from 'react'

// Adds `is-on` to a block once it is well inside the view.
export function useSeen(margin = '0px 0px -22% 0px') {
  const ref = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        ref.current?.classList.toggle('is-on', e.isIntersecting || e.boundingClientRect.top < 0)
      },
      { rootMargin: margin },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return ref
}
