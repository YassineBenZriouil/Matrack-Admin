// A QR code of a download link, drawn as an <svg> on this page: encoded locally by `uqr` (no
// network, no image request, no inline style), black modules on a white ground in both themes
// so every phone camera reads it. Shown on computers only, next to each download button.
import { useMemo } from 'react';
import { encode } from 'uqr';

// The quiet zone the QR standard asks for, in modules, on every side.
const QUIET = 4;

/** One path for every dark module: each horizontal run of dark modules is one rectangle. */
function modulesPath(data: boolean[][]): string {
  let d = '';
  data.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      const start = x;
      while (x < row.length && row[x]) x += 1;
      d += `M${start + QUIET} ${y + QUIET}h${x - start}v1h${start - x}z`;
    }
  });
  return d;
}

export default function QrCode({ value, label }: { value: string; label: string }) {
  const { size, d } = useMemo(() => {
    const qr = encode(value, { ecc: 'M', border: 0 });
    return { size: qr.size + QUIET * 2, d: modulesPath(qr.data) };
  }, [value]);
  return (
    <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect className="qr-ground" width={size} height={size} />
      <path className="qr-ink" d={d} />
    </svg>
  );
}
