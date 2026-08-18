"use client";

export function Requirements({
  requirements,
}: {
  requirements: Array<{ label: string; value: string }>;
}) {
  return (
    <section className="requirements" aria-label="Workshop setup requirements">
      <strong className="requirements-title">
        Practice Board setup for this workshop
      </strong>
      <ul>
        {requirements.map((item) => (
          <li key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
