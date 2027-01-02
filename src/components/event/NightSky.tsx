// [left %, top %, size]. Along the top and the edges, so none of them shines through a line of text.
const STARS = [[4, 3, 6], [18, 3.5, 4], [27, 4, 6], [36, 3, 4], [46, 3, 5], [55, 3.5, 4], [71, 4, 6], [88, 4, 5], [0.8, 38, 4], [1, 64, 5], [98, 30, 6], [98.2, 58, 4]];
/** Around the picture, where a large screen has it on the right. */
const WIDE = [[52, 20, 5], [63, 24, 4], [80, 16, 4], [92, 22, 6], [95, 74, 4]];

/** Square stars, like everything else here. */
export default function NightSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-184 overflow-hidden">
      {[...STARS, ...WIDE].map(([left, top, size], i) => (
        <span
          key={left}
          className={`absolute bg-sky ${i % 3 === 0 ? "art-glow" : "opacity-60"} ${i < STARS.length ? "" : "max-lg:hidden"}`}
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `-${i * 0.3}s` }}
        />
      ))}
    </div>
  );
}
