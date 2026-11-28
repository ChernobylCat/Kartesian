'use client';
import { useEffect } from 'react';
import type { Locale } from '@/i18n/core';

/*
 * The landing page's only script. It never renders anything: it drives three things that the
 * server already drew, through data attributes that landing.css reads.
 * - The hero receipt prints the next CSV row every few seconds while it is on screen
 *   (paused off screen, in a hidden tab, and by default under reduced motion).
 * - "How it works" shows the receipt state of the step at the middle of the viewport.
 * - The ruler marks the pointer position in millimetres.
 * Without this script the page shows the first row stamped and the final step.
 */

/** Phase timings in ms, relative to the start of a row. Matches landing.css. */
const PRINT = 40;
const LOCK = 650;
const STAMP = 1600;
const CLEAR = 4800;
const NEXT = 5100;
/** When the CSS intro of the first row (which runs without JS) has finished holding. */
const INTRO_HOLD = 5200;

export default function LandingMotion({
  rows,
  locale,
  rowLabel,
}: {
  rows: number;
  locale: Locale;
  rowLabel: string;
}) {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const decimal = (value: number) => {
      const text = `${value < -0.04 ? '−' : '+'}${Math.abs(value).toFixed(1)}`;
      return locale === 'id' ? text.replace('.', ',') : text;
    };

    // Hero: one CSV row after another.
    const run = document.querySelector<HTMLElement>('[data-run]');
    const toggle = run?.querySelector<HTMLButtonElement>('[data-run-toggle]');
    if (run && toggle && rows > 1) {
      const rowText = run.querySelector('[data-run-row]')!;
      const x = run.querySelector('[data-run-x]')!;
      const y = run.querySelector('[data-run-y]')!;
      const label = toggle.querySelector('[data-run-label]')!;
      const layer = (row: number) => run.querySelector<SVGGElement>(`.rs-data[data-row="${row}"]`);
      let row = 0;
      let timers: number[] = [];
      let frame = 0;
      let wanted = !reduce; // the visitor's choice; starts paused under reduced motion
      let visible = false;
      let running = false;
      let first = true;

      /** The readout follows the ink layer's real position while it moves. */
      const follow = (until: number) => {
        cancelAnimationFrame(frame);
        const read = () => {
          const g = layer(row);
          if (!g) return;
          const matrix = new DOMMatrixReadOnly(getComputedStyle(g).transform);
          x.textContent = `X ${decimal(matrix.e)}`;
          y.textContent = `Y ${decimal(matrix.f)}`;
          if (performance.now() < until) frame = requestAnimationFrame(read);
        };
        read();
      };
      const at = (delay: number, step: () => void) => timers.push(window.setTimeout(step, delay));
      const stop = () => {
        timers.forEach(clearTimeout);
        timers = [];
        cancelAnimationFrame(frame);
      };
      const printRow = () => {
        delete run.dataset.intro;
        run.dataset.row = String(row);
        run.dataset.phase = 'feed';
        rowText.textContent = rowLabel
          .replace('{current}', String(row + 1))
          .replace('{total}', String(rows));
        follow(0);
        at(PRINT, () => (run.dataset.phase = 'print'));
        at(LOCK, () => {
          run.dataset.phase = 'locked';
          follow(performance.now() + 1100);
        });
        at(STAMP, () => (run.dataset.phase = 'stamped'));
        at(CLEAR, () => (run.dataset.phase = 'clear'));
        at(NEXT, () => {
          row = (row + 1) % rows;
          printRow();
        });
      };
      const settle = () => {
        stop();
        if (run.dataset.phase !== 'stamped') run.dataset.phase = 'stamped';
        follow(performance.now() + 1100);
      };
      const update = () => {
        const play = wanted && visible && !document.hidden;
        toggle.querySelector('.lp-pause-icon')?.toggleAttribute('data-paused', !wanted);
        label.textContent = (wanted ? toggle.dataset.pause : toggle.dataset.play) ?? '';
        if (play === running) return;
        running = play;
        if (!play) return settle();
        // The first row holds from the first paint (its intro runs in CSS); later starts are quick.
        const wait = first ? Math.max(0, INTRO_HOLD - performance.now()) : 300;
        first = false;
        at(wait, () => (run.dataset.phase = 'clear'));
        at(wait + NEXT - CLEAR, () => {
          row = (row + 1) % rows;
          printRow();
        });
      };
      // During the CSS intro the readout follows the first row as well.
      if ('intro' in run.dataset && !reduce) follow(performance.now() + 2100);

      toggle.hidden = false;
      const onToggle = () => {
        wanted = !wanted;
        update();
      };
      toggle.addEventListener('click', onToggle);
      document.addEventListener('visibilitychange', update);
      const seen = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting;
        update();
      });
      seen.observe(run);
      update();
      cleanups.push(() => {
        stop();
        seen.disconnect();
        toggle.removeEventListener('click', onToggle);
        document.removeEventListener('visibilitychange', update);
      });
    }

    // "How it works": the step crossing the middle of the viewport sets the receipt state.
    const stage = document.querySelector<HTMLElement>('[data-stage]');
    const steps = document.querySelectorAll<HTMLElement>('[data-step]');
    if (stage && steps.length) {
      if (stage.getBoundingClientRect().top > innerHeight) stage.dataset.state = 'form';
      const middle = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              const state = (entry.target as HTMLElement).dataset.step!;
              stage.dataset.state = state;
              steps.forEach((step) => step.toggleAttribute('data-current', step === entry.target));
            }
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      steps.forEach((step) => middle.observe(step));
      cleanups.push(() => middle.disconnect());
    }

    // Ruler: millimetres under the pointer (fine pointers only).
    const ruler = document.querySelector<HTMLElement>('[data-ruler]');
    if (ruler && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const value = ruler.querySelector('[data-ruler-value]')!;
      let box = ruler.getBoundingClientRect();
      const measure = () => (box = ruler.getBoundingClientRect());
      const move = (event: PointerEvent) => {
        const mm = Math.min(210, Math.max(0, ((event.clientX - box.left) / box.width) * 210));
        ruler.style.setProperty('--x', `${(mm / 210) * 100}%`);
        ruler.dataset.active = '';
        value.textContent = decimal(mm).replace('+', '');
      };
      addEventListener('pointermove', move, { passive: true });
      addEventListener('resize', measure);
      cleanups.push(() => {
        removeEventListener('pointermove', move);
        removeEventListener('resize', measure);
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [rows, locale, rowLabel]);
  return null;
}
