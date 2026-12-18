import logoWhite from '../assets/logo-white.png'

/**
 * Project logo (white PNG). On light backgrounds pass `onLight` to render it dark.
 */
export default function Logo({ className = 'h-8', onLight = false }) {
  return (
    <img
      src={logoWhite}
      alt="Credit Dost"
      className={`${className} w-auto select-none ${onLight ? 'brightness-0' : ''}`}
      draggable="false"
    />
  )
}
