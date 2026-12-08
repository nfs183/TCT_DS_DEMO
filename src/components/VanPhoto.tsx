// The van photo of the Schedule maintenance dialog, driving into place. Not in Figma.
// An empty backdrop, the van cut out of the photo with a mask, and its two rims turning.
// Once it has stopped, the untouched photo fades in on top. The animations are the van-*
// rules in index.css; under reduced motion the photo is simply there.
import { useId } from 'react'
import backdrop from '../assets/photos/van-backdrop.jpg'
import mask from '../assets/photos/van-mask.jpg'
import van from '../assets/photos/van.jpg'

export const vanImages = [van, backdrop, mask]

// All measures are pixels of the 640 x 426 photo.
const size = { width: 640, height: 426 }
const rims = [
  { cx: 313.2, cy: 325.4, rx: 18.6, ry: 32.6 },
  { cx: 544.8, cy: 293.3, rx: 11.2, ry: 25 },
]

export function VanPhoto({ className }: { className: string }) {
  const id = useId().replace(/\W/g, '')
  return (
    <svg
      viewBox={`0 0 ${size.width} ${size.height}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Sample photo of the van"
      className={className}
    >
      <defs>
        <mask id={`${id}-van`} maskUnits="userSpaceOnUse" x={0} y={0} {...size}>
          <image href={mask} {...size} />
        </mask>
        {rims.map((rim, i) => (
          <clipPath key={i} id={`${id}-rim${i}`}>
            <ellipse {...rim} />
          </clipPath>
        ))}
        <filter id={`${id}-soft`} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
      </defs>
      <image href={backdrop} {...size} />
      <g className="van-drive">
        <path d="M62 326L112 358L312 376L548 332L590 282L330 300Z" opacity={0.3} filter={`url(#${id}-soft)`} />
        <g className="van-body">
          <image href={van} {...size} mask={`url(#${id}-van)`} />
          {rims.map(({ cx, cy, rx, ry }, i) => (
            // Seen at an angle, a rim is an ellipse: it is made round, turned, then squeezed back.
            <g key={i} clipPath={`url(#${id}-rim${i})`}>
              <g transform={`translate(${cx} ${cy}) scale(${rx / ry} 1)`}>
                <g className="van-wheel">
                  <image href={van} {...size} transform={`scale(${ry / rx} 1) translate(${-cx} ${-cy})`} />
                </g>
              </g>
            </g>
          ))}
        </g>
      </g>
      <image href={van} {...size} className="van-settled" />
    </svg>
  )
}
