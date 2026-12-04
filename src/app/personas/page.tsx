import { AppShell } from "@/components/AppShell";
import { PERSONAS } from "@/data/personas";
import { inr } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function PersonasPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="border-b border-rule pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
            Folio 02 · Personas &amp; Segments
          </p>
          <h1 className="mt-1 font-serif text-3xl text-balance text-ink">
            Target Customers &amp; Beachhead
          </h1>
          <p className="mt-2 max-w-[68ch] text-pretty text-sm text-muted">
            One sharp beachhead segment drives initial adoption; secondary segments expand after GST-window traction is proven.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PERSONAS.map((persona) => (
            <article
              key={persona.id}
              className={cn(
                "flex flex-col justify-between rounded-xl border border-rule bg-surface p-6",
                persona.isBeachhead && "border-t-2 border-t-ink"
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl text-ink">
                      {persona.segment}
                    </h2>
                    <p className="mt-0.5 text-sm text-muted">
                      {persona.name} · {persona.role}
                    </p>
                  </div>
                  {persona.isBeachhead && (
                    <span className="shrink-0 rounded border border-ink px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink">
                      Beachhead
                    </span>
                  )}
                </div>

                <dl className="mt-5 divide-y divide-rule border-t border-rule text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                      Profile
                    </dt>
                    <dd className="text-right text-ink">{persona.companySize}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                      Budget
                    </dt>
                    <dd className="font-mono text-right text-ink tabular-nums">
                      {inr(persona.monthlyBudgetInr)}/mo
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                      Trigger window
                    </dt>
                    <dd className="mt-1 text-pretty text-ink">
                      {persona.triggerWindow}
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                      Core pain
                    </dt>
                    <dd className="mt-1 text-pretty text-muted">
                      {persona.painPoint}
                    </dd>
                  </div>
                  <div className="pt-2.5">
                    <dt className="font-mono text-xs uppercase tracking-[0.06em] text-muted">
                      Entry wedge
                    </dt>
                    <dd className="mt-1 text-pretty font-medium text-ink">
                      {persona.wedge}
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
