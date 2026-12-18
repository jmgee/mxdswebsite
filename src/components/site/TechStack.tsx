"use client";

import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import Link from "next/link";
import { STACK, type StackGroup } from "@/content/stack";
import { projectBySlug } from "@/lib/work";
import { StackIcon } from "./StackIcons";
import styles from "./TechStack.module.css";

/*
 * "Where do I use this technology?"
 * 1024px and up: the three groups as vertical tabs, the active group's
 * technologies beside them. Below: stacked accordions, Web open.
 *
 * Switching groups: the lane mark slides to the new tab while the new
 * group's line and items rise in with a short stagger (under 400ms in all).
 * Every panel shares one grid cell, so the section is always as tall as
 * the largest group and nothing below it moves.
 */

const order = (i: number) => ({ "--i": i }) as CSSProperties;

const PRICING_LINKS: Record<StackGroup["pricing"], string> = {
  web: "Website plans and prices",
  fivem: "FiveM plans and prices",
  discord: "Discord bot plans and prices",
};

export function TechStack() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<string[]>([STACK[0].id]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number, focus = false) => {
    setActive(index);
    if (focus) tabs.current[index]?.focus();
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = STACK.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key], true);
  };

  const toggle = (id: string) =>
    setOpen((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));

  return (
    <section id="stack" className={styles.stack} aria-labelledby="stack-title">
      <header className={styles.head}>
        <h2 id="stack-title" className={styles.title}>
          Tech stack
        </h2>
        <p className={styles.question}>Where do I use this technology?</p>
      </header>

      {/* 1024px and up */}
      <div className={styles.tabsLayout} style={{ "--active": active } as CSSProperties}>
        <div
          role="tablist"
          aria-orientation="vertical"
          aria-labelledby="stack-title"
          className={styles.tablist}
        >
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.mark} />
          </span>
          {STACK.map((group, index) => (
            <button
              key={group.id}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`stack-tab-${group.id}`}
              aria-selected={index === active}
              aria-controls={`stack-panel-${group.id}`}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => select(index)}
              onKeyDown={handleTabKeyDown}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className={styles.panels}>
          {STACK.map((group, index) => (
            <div
              key={group.id}
              role="tabpanel"
              id={`stack-panel-${group.id}`}
              aria-labelledby={`stack-tab-${group.id}`}
              className={styles.panel}
              data-active={index === active || undefined}
              inert={index !== active}
            >
              <GroupBody group={group} />
            </div>
          ))}
        </div>
      </div>

      {/* Below 1024px */}
      <div className={styles.accordion}>
        {STACK.map((group) => {
          const isOpen = open.includes(group.id);
          return (
            <div key={group.id} className={styles.fold} data-open={isOpen || undefined}>
              <h3 className={styles.foldHeading}>
                <button
                  type="button"
                  id={`stack-fold-${group.id}`}
                  className={styles.foldButton}
                  aria-expanded={isOpen}
                  aria-controls={`stack-region-${group.id}`}
                  onClick={() => toggle(group.id)}
                >
                  {group.label}
                  <span className={styles.foldIcon} aria-hidden="true" />
                </button>
              </h3>
              <div
                id={`stack-region-${group.id}`}
                role="region"
                aria-labelledby={`stack-fold-${group.id}`}
                className={styles.foldBody}
                inert={!isOpen}
              >
                <div className={styles.foldInner}>
                  <GroupBody group={group} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GroupBody({ group }: { group: StackGroup }) {
  const projects = (group.projects ?? []).map(projectBySlug).filter((item) => item !== undefined);
  let step = 0;

  return (
    <div className={styles.body}>
      <p className={`${styles.use} ${styles.reveal}`} style={order(step++)}>
        {group.use}
        {projects.length > 0 && (
          <>
            {" "}
            <span className={styles.clients}>
              Client work:{" "}
              {projects.map((project, i) => (
                <span key={project.slug}>
                  {i > 0 && ", "}
                  <a href={`#${project.anchor}`} data-project={project.slug} className="mxds-link">
                    {project.name}
                  </a>
                </span>
              ))}
            </span>
          </>
        )}
      </p>

      <ul className={styles.items}>
        {group.items.map((item) => {
          const project = item.project ? projectBySlug(item.project) : undefined;
          return (
            <li key={item.name} className={`${styles.item} ${styles.reveal}`} style={order(step++)}>
              <StackIcon name={item.icon} className={styles.icon} />
              <span className={styles.itemName}>{item.name}</span>
              {project ? (
                <a
                  href={`#${project.anchor}`}
                  data-project={project.slug}
                  className={styles.itemLink}
                >
                  Used in {project.name}
                </a>
              ) : (
                item.detail && <span className={styles.itemDetail}>{item.detail}</span>
              )}
            </li>
          );
        })}
      </ul>

      {group.capabilities && (
        <div className={`${styles.capabilities} ${styles.reveal}`} style={order(step++)}>
          <p className={styles.capabilitiesTitle}>What I handle</p>
          <ul className={styles.capabilityList}>
            {group.capabilities.map((capability) => (
              <li key={capability}>{capability}</li>
            ))}
          </ul>
        </div>
      )}

      <p className={`${styles.pricing} ${styles.reveal}`} style={order(step++)}>
        <Link href={`/pricing#${group.pricing}`} className="mxds-link">
          {PRICING_LINKS[group.pricing]}
        </Link>
      </p>
    </div>
  );
}
