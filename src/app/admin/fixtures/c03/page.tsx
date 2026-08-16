import { c03ReferenceFixtures } from "@/workflows/c03/fixtures";

export default function C03FixturesPage() {
  return <main className="page"><span className="eyebrow">C03 conformance oracle</span><h1>Reference fixtures</h1><p className="lead">These predetermined cases are test inputs, never participant examples.</p><section className="card panel"><table className="fixture-table"><thead><tr><th>ID</th><th>Purpose</th><th>Actions including Begin</th><th>Predetermined checks</th></tr></thead><tbody>{c03ReferenceFixtures.map((fixture) => <tr key={fixture.id}><td><strong>{fixture.id}</strong></td><td>{fixture.purpose}</td><td>{fixture.actions.length}</td><td>{Object.keys(fixture.expected ?? {}).length}</td></tr>)}</tbody></table></section></main>;
}
