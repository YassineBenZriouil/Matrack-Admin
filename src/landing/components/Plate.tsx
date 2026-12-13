// A licence plate drawn like a real one: black on white with a black edge, in both themes,
// left to right, tabular figures (like the app's components/details/LicensePlate.tsx).
// Moroccan plates mix digits and an Arabic letter ("8421-أ-1"): the text goes through
// plateForDisplay, and the element is an LTR isolate too, so it never reads "1-أ-8421".
import { plateForDisplay } from '../model';

export type PlateSize = 'sm' | 'md' | 'lg';

export default function Plate({ plate, size = 'md' }: { plate: string; size?: PlateSize }) {
  return (
    <span className={`plate plate-${size}`} dir="ltr">
      {plateForDisplay(plate)}
    </span>
  );
}
