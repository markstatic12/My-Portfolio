import { createContext, useContext } from 'react'

export const SectionContext = createContext({
  activeSection: 'cover',
  navigateTo: () => {},
  stepSection: () => {},
})

export function useSectionNav() {
  return useContext(SectionContext)
}
