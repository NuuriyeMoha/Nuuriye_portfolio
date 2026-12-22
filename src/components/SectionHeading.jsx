export default function SectionHeading({ kicker, title, id }) {
  return (
    <div className="mb-12 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brass">{kicker}</p>
      <h2 id={id} className="display mt-4 text-4xl font-bold tracking-tight text-paper md:text-6xl">
        {title}
      </h2>
    </div>
  )
}
