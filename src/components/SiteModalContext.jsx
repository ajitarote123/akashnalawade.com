import { createContext, useContext } from 'react'

const SiteModalContext = createContext({
  openVideo: () => {},
  openBooking: () => {},
})

export function useSiteModals() {
  return useContext(SiteModalContext)
}

export default SiteModalContext
