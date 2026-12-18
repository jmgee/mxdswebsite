"use client";

import { useSyncExternalStore, type KeyboardEvent } from "react";
import { ContactPanel } from "@/components/site/ContactPanel";
import { SITE } from "@/lib/site";
import styles from "./PricingView.module.css";
import {
  ALL_PLANS,
  CATEGORY_LABELS,
  PRICING_CATEGORIES,
  type Plan,
  type PlanCategory,
} from "./pricing.data";

/* Short names for the tabs. The full service name labels the panel. */
const TAB_LABELS: Record<PlanCategory, string> = {
  fivem: "FiveM",
  discord: "Discord bots",
  web: "Websites",
};

/* -------------------------------------------------------------
   The open category lives in the URL (/pricing#discord), so other
   pages can link straight to it and a reload keeps it.
   ------------------------------------------------------------- */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

function isCategory(value: string): value is PlanCategory {
  return (PRICING_CATEGORIES as string[]).includes(value);
}

function readCategory(): PlanCategory {
  const hash = window.location.hash.slice(1);
  return isCategory(hash) ? hash : PRICING_CATEGORIES[0];
}

function selectCategory(category: PlanCategory) {
  window.history.replaceState(window.history.state, "", `#${category}`);
  listeners.forEach((listener) => listener());
}

/* Monthly plans and one-time purchases read differently, so a
   category that has both shows them under separate headings. */
type Group = { label: string | null; plans: Plan[] };

function groupPlans(plans: Plan[]): Group[] {
  const monthly = plans.filter((plan) => plan.monthlyPrice.endsWith("/month"));
  const oneTime = plans.filter((plan) => plan.monthlyPrice === "One-time fee");
  const other = plans.filter((plan) => !monthly.includes(plan) && !oneTime.includes(plan));
  const groups = [
    { label: "Monthly plans", plans: monthly },
    { label: "One-time", plans: oneTime },
    { label: "Other plans", plans: other },
  ].filter((group) => group.plans.length > 0);
  return groups.length > 1 ? groups : [{ label: null, plans }];
}

function askLink(plan: Plan, category: PlanCategory) {
  const subject = `Pricing: ${plan.name}`;
  const body = `Hi,\n\nI'm interested in the ${plan.name} (${CATEGORY_LABELS[category]}).\n\nProject details:\n`;
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function PricingView() {
  const active = useSyncExternalStore(subscribe, readCategory, () => PRICING_CATEGORIES[0]);
  const groups = groupPlans(ALL_PLANS[active]);
  const grouped = groups.length > 1;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = PRICING_CATEGORIES.indexOf(active);
    const last = PRICING_CATEGORIES.length - 1;
    const target =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (target === null) return;
    event.preventDefault();
    const next = PRICING_CATEGORIES[target];
    selectCategory(next);
    document.getElementById(`pricing-tab-${next}`)?.focus();
  };

  return (
    <div className="mxds-container">
      <header className={styles.head}>
        <h1 className="mxds-pageTitle">Pricing</h1>
        <p className="mxds-pageLead">
          Starting prices for each service, in Philippine pesos. Final quotes depend on the
          scope of your project.
        </p>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Services">
        {PRICING_CATEGORIES.map((category) => {
          const selected = category === active;
          return (
            <button
              key={category}
              id={`pricing-tab-${category}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="pricing-panel"
              tabIndex={selected ? 0 : -1}
              className={styles.tab}
              onClick={() => selectCategory(category)}
              onKeyDown={handleKeyDown}
            >
              {TAB_LABELS[category]}
              <span className={styles.count} aria-hidden="true">
                {ALL_PLANS[category].length}
              </span>
            </button>
          );
        })}
      </div>

      <section
        key={active}
        id="pricing-panel"
        role="tabpanel"
        aria-labelledby={`pricing-tab-${active}`}
        className={styles.panel}
      >
        <h2 className="mxds-srOnly">{CATEGORY_LABELS[active]}</h2>

        {groups.map((group) => (
          <div key={group.label ?? "plans"} className={styles.group}>
            {group.label && <h3 className={styles.groupLabel}>{group.label}</h3>}
            {group.plans.map((plan) => (
              <PlanRow
                key={plan.name}
                plan={plan}
                level={grouped ? 4 : 3}
                askHref={askLink(plan, active)}
              />
            ))}
          </div>
        ))}
      </section>

      <div className={styles.contact}>
        <ContactPanel showRates={false} />
      </div>
    </div>
  );
}

function PlanRow({ plan, level, askHref }: { plan: Plan; level: 3 | 4; askHref: string }) {
  const Name = level === 3 ? "h3" : "h4";
  return (
    <article className={styles.plan} data-popular={plan.popular ? "" : undefined}>
      <div className={styles.planHead}>
        <Name className={styles.planName}>{plan.name}</Name>
        {plan.popular && <span className={styles.badge}>Most popular</span>}
        <p className={styles.subtitle}>{plan.subtitle}</p>
      </div>

      <div className={styles.price}>
        <span className={styles.priceLabel}>{plan.setupLabel}</span>
        <strong className={styles.amount}>{plan.setupPrice}</strong>
        <span className={styles.term}>{plan.monthlyPrice}</span>
        <a href={askHref} className={styles.ask}>
          Ask about this plan
        </a>
      </div>

      <div className={styles.details}>
        <ul className={styles.features} aria-label={`${plan.name} includes`}>
          {plan.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        {plan.note && <p className={styles.note}>{plan.note}</p>}
      </div>
    </article>
  );
}
