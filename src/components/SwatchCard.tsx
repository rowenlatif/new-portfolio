// A sage fabric swatch cut with pinking shears. It pops up over "concept to code" on hover
// and turns over to its spec tag: the same colour as a hex code, fabric to code.
// Purely decorative; the flip is driven by the .swatch-trigger hover in globals.css.

const HEX = "#B2BE9E";

// Pinking-shear zigzag around all four edges, as a clip-path polygon.
function pinked(teethX = 9, teethY = 6, depth = 2.2) {
  const pts: string[] = [];
  const edge = (n: number, at: (f: number, d: number) => string) => {
    for (let i = 0; i < n * 2; i++) pts.push(at(i / (n * 2), i % 2 ? depth : 0));
  };
  edge(teethX, (f, d) => `${f * 100}% ${d}px`);
  edge(teethY, (f, d) => `calc(100% - ${d}px) ${f * 100}%`);
  edge(teethX, (f, d) => `${(1 - f) * 100}% calc(100% - ${d}px)`);
  edge(teethY, (f, d) => `${d}px ${(1 - f) * 100}%`);
  return `polygon(${pts.join(", ")})`;
}
const PINKED = pinked();

// A fine woven twill: two faint diagonal hatchings over the base colour.
const WEAVE =
  "repeating-linear-gradient(45deg, rgba(255,255,255,0.13) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(60,70,40,0.10) 0 1px, transparent 1px 3px)";

export default function SwatchCard() {
  return (
    <span aria-hidden className="concept-card relative block w-[1.45em] h-[1em]" style={{ perspective: "600px" }}>
      <span className="concept-card-inner absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {/* Front: the fabric */}
        <span
          aria-hidden
          className="absolute inset-0"
          style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.10)) drop-shadow(0 8px 10px rgba(0,0,0,0.12))" }}
        >
          <span
            className="absolute inset-0"
            style={{
              clipPath: PINKED,
              background: `${WEAVE}, radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.22), transparent 60%), ${HEX}`,
            }}
          />
        </span>
        {/* Back: the spec tag */}
        <span
          aria-hidden
          className="absolute inset-0 flex flex-col rounded-[2px] overflow-hidden bg-[#fbfaf6] ring-1 ring-black/[0.07] shadow-[0_2px_3px_rgba(0,0,0,0.08),0_8px_14px_-6px_rgba(0,0,0,0.2)]"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <span className="h-[45%] m-[0.06em] mb-0 rounded-[1px]" style={{ background: HEX }} />
          <span className="flex-1 flex items-center justify-center font-mono text-[0.2em] tracking-wide text-neutral-600">
            {HEX}
          </span>
        </span>
      </span>
    </span>
  );
}
