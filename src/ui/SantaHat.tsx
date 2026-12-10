/** + düğmesinin köşesindeki minik piksel Noel şapkası (yılbaşı süsü). */
const ROWS = [
  '..........ww',
  '........rrww',
  '......rrrr..',
  '.....rrrrr..',
  '...rrrrrrr..',
  '..rrrrrrrr..',
  'wwwwwwwwwwww',
  'wwwwwwwwwwww',
];
export function SantaHat() {
  return (
    <svg className="santa-hat" viewBox="0 0 12 8" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {ROWS.flatMap((row, y) => [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={`santa-hat__${c}`} />)))}
    </svg>
  );
}
