const COL = { diff: "#3fae6a", poly: "var(--m-poly)", metal: "#4a7fe0", contact: "var(--contact)" };

function Card({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="panel p-3">
      <svg viewBox="0 0 160 90" className="h-auto w-full rounded-md bg-[var(--panel-2)]">{children}</svg>
      <h4 className="mt-2 text-sm font-semibold">{title}</h4>
      <p className="text-xs leading-relaxed text-[var(--ink-2)]">{body}</p>
    </div>
  );
}

const Dim = ({ x1, y1, x2, y2, t }: { x1: number; y1: number; x2: number; y2: number; t: string }) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--bad)" strokeWidth={1.5} />
    <text x={(x1 + x2) / 2 + (x1 === x2 ? 6 : 0)} y={(y1 + y2) / 2 + (y1 === y2 ? -4 : 3)} textAnchor={x1 === x2 ? "start" : "middle"} fontSize={10} fill="var(--bad)" fontWeight={600}>{t}</text>
  </g>
);

export default function RuleGallery() {
  return (
    <section>
      <h3 className="mb-3 text-lg font-semibold">The rule types</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card title="Minimum width" body="Lines must stay continuous even when over-etched. Too narrow → open circuit.">
          <rect x={20} y={35} width={120} height={20} fill={COL.metal} opacity={0.7} />
          <Dim x1={80} y1={35} x2={80} y2={55} t="w" />
        </Card>
        <Card title="Minimum spacing" body="Neighbouring features on one layer must not merge (e.g. under-etch, spreading). Too close → short.">
          <rect x={20} y={20} width={120} height={18} fill={COL.metal} opacity={0.7} />
          <rect x={20} y={56} width={120} height={18} fill={COL.metal} opacity={0.7} />
          <Dim x1={80} y1={38} x2={80} y2={56} t="s" />
        </Card>
        <Card title="Poly–diffusion spacing" body="Unrelated poly must keep clear of diffusion, otherwise unwanted overlap capacitance (or a stray transistor) forms.">
          <rect x={20} y={25} width={60} height={40} fill={COL.diff} opacity={0.55} />
          <rect x={100} y={15} width={18} height={60} fill={COL.poly} opacity={0.85} />
          <Dim x1={80} y1={45} x2={100} y2={45} t="s" />
        </Card>
        <Card title="Extension" body="Poly must extend past diffusion so S and D can't join round the gate, and S/D diffusion must extend past the poly.">
          <rect x={20} y={30} width={120} height={30} fill={COL.diff} opacity={0.55} />
          <rect x={72} y={10} width={16} height={70} fill={COL.poly} opacity={0.85} />
          <Dim x1={94} y1={10} x2={94} y2={30} t="ext" />
        </Card>
        <Card title="Enclosure (overlap)" body="A contact must be surrounded by its connecting layers (e.g. 1 µm) so misalignment can't push it off the edge.">
          <rect x={40} y={15} width={80} height={60} fill={COL.diff} opacity={0.55} />
          <rect x={60} y={30} width={40} height={30} fill={COL.contact} opacity={0.85} />
          <Dim x1={40} y1={45} x2={60} y2={45} t="1µm" />
        </Card>
      </div>
    </section>
  );
}
