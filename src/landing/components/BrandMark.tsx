// The Mattrak mark: 02 Viseur, scan corners framing the front of a car. Drawn in exactly two
// places: this component (header, hero and footer) and public/favicon.svg.
// It uses currentColor, so it follows the page text colour in both themes.
interface BrandMarkProps {
  size?: number;
  className?: string;
}

export default function BrandMark({ size = 24, className }: BrandMarkProps) {
  return (
    <svg
      className={className ? `brand-mark ${className}` : 'brand-mark'}
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M220 348V284A64 64 0 0 1 284 220H348M676 220H740A64 64 0 0 1 804 284V348M804 676V740A64 64 0 0 1 740 804H676M348 804H284A64 64 0 0 1 220 740V676" fill="none" stroke="currentColor" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round"/>
      <path transform="translate(312 360) scale(1)" fill="currentColor" fillRule="evenodd" d="M146 0H254Q280 0 291.8 23.2L337 112H352A48 48 0 0 1 400 160V230A32 32 0 0 1 368 262V300A20 20 0 0 1 348 320H308A20 20 0 0 1 288 300V262H112V300A20 20 0 0 1 92 320H52A20 20 0 0 1 32 300V262A32 32 0 0 1 0 230V160A48 48 0 0 1 48 112H63L108.2 23.2Q120 0 146 0ZM150 36H250Q262 36 267 47L289 92Q293 100 284 100H116Q107 100 111 92L133 47Q138 36 150 36ZM48 180a28 28 0 1 0 56 0a28 28 0 1 0-56 0ZM296 180a28 28 0 1 0 56 0a28 28 0 1 0-56 0Z"/>
    </svg>
  );
}
