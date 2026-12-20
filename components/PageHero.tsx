export function PageHero({ title, text }: { title: string; text: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 px-5 pb-16 pt-16 md:pb-20 md:pt-24">
      <div aria-hidden="true" className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-grape/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-electric/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{text}</p>
      </div>
    </section>
  );
}
