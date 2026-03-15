export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8">
      {eyebrow ? (
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      ) : null}
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-3xl text-base text-muted-foreground">{description}</p>
    </div>
  );
}
