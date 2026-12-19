export function PageHeader({
  title,
  meta,
  action,
}: {
  title: string;
  meta?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8 print:hidden">
      <div className="min-w-0">
        <h1 className="text-2xl font-medium tracking-tight text-foreground md:text-[1.75rem] md:leading-9">
          {title}
        </h1>
        {meta && <p className="mt-1 text-sm text-subtle">{meta}</p>}
      </div>
      {action}
    </header>
  );
}
