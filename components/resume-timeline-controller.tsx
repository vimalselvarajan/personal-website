"use client";

import { useEffect, useState } from "react";
import type { ExperienceId } from "@/lib/resume-data";

type TimelineEntry = {
  id: ExperienceId;
  shortLabel: string;
};

type ResumeTimelineControllerProps = {
  entries: readonly TimelineEntry[];
};

export function ResumeTimelineController({ entries }: ResumeTimelineControllerProps) {
  const [timelineEnabled, setTimelineEnabled] = useState(false);

  useEffect(() => {
    const enableTimeline = () => setTimelineEnabled(true);

    window.addEventListener("scroll", enableTimeline, { once: true, passive: true });
    window.addEventListener("pointerdown", enableTimeline, { once: true, passive: true });
    window.addEventListener("keydown", enableTimeline, { once: true });
    if (window.location.hash.startsWith("#experience-")) enableTimeline();

    return () => {
      window.removeEventListener("scroll", enableTimeline);
      window.removeEventListener("pointerdown", enableTimeline);
      window.removeEventListener("keydown", enableTimeline);
    };
  }, []);

  useEffect(() => {
    if (!timelineEnabled) return;

    const timeline = document.querySelector<HTMLElement>("[data-resume-timeline]");
    const initialEntry = entries[0];
    if (!timeline || !initialEntry) return;

    const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
    const experienceElements = entries
      .map((entry) => document.getElementById(`experience-${entry.id}`))
      .filter((element): element is HTMLElement => Boolean(element));
    const indexEntries = new Map(
      Array.from(timeline.querySelectorAll<HTMLElement>("[data-timeline-index-entry]")).map((element) => [
        element.dataset.timelineIndexEntry as ExperienceId,
        element,
      ]),
    );
    const index = timeline.querySelector<HTMLElement>("[data-timeline-index]");
    const selection = timeline.querySelector<HTMLElement>("[data-timeline-index-selection]");
    const status = timeline.querySelector<HTMLElement>("[data-timeline-status]");
    const statusName = timeline.querySelector<HTMLElement>("[data-timeline-status-name]");
    let activeId = initialEntry.id;

    const measureSelection = () => {
      const activeItem = indexEntries.get(activeId);
      if (!index || !activeItem) return;

      const { height, top } = activeItem.getBoundingClientRect();
      return { height, offset: top - index.getBoundingClientRect().top };
    };

    const applySelection = (bounds: ReturnType<typeof measureSelection>) => {
      if (!selection || !bounds) return;

      selection.style.height = `${bounds.height}px`;
      selection.style.transform = `translate3d(0, ${bounds.offset}px, 0)`;
      selection.dataset.ready = "true";
    };

    const updateSelection = () => applySelection(measureSelection());

    const setActive = (id: ExperienceId) => {
      const nextEntry = entriesById.get(id);
      if (!nextEntry || (id === activeId && selection?.dataset.ready === "true")) return;

      activeId = id;
      const activeIndex = entries.findIndex((entry) => entry.id === id);
      const selectionBounds = measureSelection();
      experienceElements.forEach((element, elementIndex) => {
        element.dataset.active = String(element.dataset.experienceId === id);
        element.dataset.reached = String(elementIndex <= activeIndex);
      });
      indexEntries.forEach((element, entryId) => {
        const link = element.querySelector<HTMLAnchorElement>("a");
        if (!link) return;
        if (entryId === id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      if (status) status.dataset.activeTimelineLabel = id;
      if (statusName) statusName.textContent = nextEntry.shortLabel;
      applySelection(selectionBounds);
    };

    const observer = new IntersectionObserver(
      () => {
        const targetLine = Math.min(window.innerHeight * 0.3, 280);
        const measured = experienceElements.map((element) => {
          const { top, bottom } = element.getBoundingClientRect();
          return { element, distance: Math.abs(top - targetLine), atTarget: top <= targetLine && bottom >= targetLine };
        });
        const closest = measured.find(({ atTarget }) => atTarget)
          ?? measured.reduce<(typeof measured)[number] | undefined>(
            (nearest, candidate) => (!nearest || candidate.distance < nearest.distance ? candidate : nearest),
            undefined,
          );
        const id = closest?.element.dataset.experienceId as ExperienceId | undefined;
        if (id) setActive(id);
      },
      { rootMargin: "-18% 0px -58% 0px", threshold: [0, 0.15, 0.5] },
    );

    const onIndexLinkClick = (event: Event) => {
      const link = event.currentTarget as HTMLAnchorElement;
      const id = link.closest<HTMLElement>("[data-timeline-index-entry]")?.dataset.timelineIndexEntry as ExperienceId | undefined;
      if (id) setActive(id);
    };
    const indexLinks = Array.from(timeline.querySelectorAll<HTMLAnchorElement>("[data-timeline-index-entry] > a"));

    updateSelection();
    experienceElements.forEach((element) => observer.observe(element));
    indexLinks.forEach((link) => link.addEventListener("click", onIndexLinkClick));

    const resizeObserver = new ResizeObserver(updateSelection);
    if (index) resizeObserver.observe(index);

    return () => {
      observer.disconnect();
      indexLinks.forEach((link) => link.removeEventListener("click", onIndexLinkClick));
      resizeObserver.disconnect();
    };
  }, [entries, timelineEnabled]);

  return null;
}
