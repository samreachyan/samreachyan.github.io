// Inline brand mark (previously imported from data/logo.svg via @svgr/webpack).
// Keeping the SVG as a component removes the SVGR/Babel/SVGO toolchain from the
// build and keeps the mark crisp without an extra request.
interface Props {
  className?: string
  /** Prefix for internal SVG ids so multiple logo instances can share a page. */
  idPrefix?: string
}

const Logo = ({ className = 'h-7 w-auto', idPrefix = 'brand' }: Props) => {
  const gradientA = `${idPrefix}-gradient-a`
  const gradientB = `${idPrefix}-gradient-b`
  const pathA = `${idPrefix}-path-a`
  const pathB = `${idPrefix}-path-b`

  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      preserveAspectRatio="xMidYMid meet"
      viewBox="344.5639097744361 330.27819548872174 111.73684210526318 91.21804511278197"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path
          d="M453.3 331.28L453.3 359.85L388.64 418.5L388.64 388.42L453.3 331.28Z"
          id={pathA}
        ></path>
        <linearGradient
          id={gradientA}
          gradientUnits="userSpaceOnUse"
          x1="420.97"
          y1="331.28"
          x2="420.97"
          y2="418.5"
        >
          <stop style={{ stopColor: '#06b6d4', stopOpacity: 1 }} offset="0%"></stop>
          <stop style={{ stopColor: '#67e8f9', stopOpacity: 1 }} offset="100%"></stop>
        </linearGradient>
        <path
          d="M410.23 331.28L410.23 359.85L345.56 418.5L345.56 388.42L410.23 331.28Z"
          id={pathB}
        ></path>
        <linearGradient
          id={gradientB}
          gradientUnits="userSpaceOnUse"
          x1="377.89"
          y1="331.28"
          x2="377.89"
          y2="418.5"
        >
          <stop style={{ stopColor: '#06b6d4', stopOpacity: 1 }} offset="0%"></stop>
          <stop style={{ stopColor: '#67e8f9', stopOpacity: 1 }} offset="100%"></stop>
        </linearGradient>
      </defs>
      <g>
        <g>
          <use xlinkHref={`#${pathA}`} opacity="1" fill={`url(#${gradientA})`}></use>
        </g>
        <g>
          <use xlinkHref={`#${pathB}`} opacity="1" fill={`url(#${gradientB})`}></use>
        </g>
      </g>
    </svg>
  )
}

export default Logo
