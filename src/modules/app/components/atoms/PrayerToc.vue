<template>
  <nav v-if="entries.length >= MIN_ENTRIES" ref="rail" :aria-label="t('toc.title')" :class="{open, hidden}" class="rail"
       @click.capture="onRailClick" @pointerenter="onPointer($event, true)" @pointerleave="onPointer($event, false)">
    <ol class="rail-list">
      <li v-for="(entry, index) in entries" :key="index">
        <button :aria-current="index === active ? 'location' : undefined" :class="{active: index === active}"
                :tabindex="open ? 0 : -1" class="rail-row" type="button" @click="go(entry)">
          <span class="rail-label">{{ entry.label }}</span>
          <span aria-hidden="true" class="rail-tick"></span>
        </button>
      </li>
    </ol>
  </nav>
</template>

<script lang="ts" setup>
import {onBeforeUnmount, ref, watch} from 'vue';
import {useI18n} from 'vue-i18n';
import HapticsService from '@/modules/app/services/HapticsService.ts';
import {activeIndex, MIN_ENTRIES, nextHidden, READING_LINE_RATIO, tocEntries, type TocEntry} from '@/modules/app/constants/toc.ts';

// A slim rail of ticks (one per section of the prayer) floating on the right edge. It widens into the
// section names on hover (mouse) or tap (touch), and the tick of the section being read is lit. The
// sections are read from the page itself, so every hour gets one without describing it twice.
const props = defineProps<{ target: HTMLElement | null }>();
const {t} = useI18n();

const entries = ref<TocEntry[]>([]);
const active = ref(0);
const open = ref(false);
const rail = ref<HTMLElement>();
// Out of the way once you scroll down, and it stays away until you scroll up (or are back at the top)
const hidden = ref(false);

let mutations: MutationObserver | undefined;
let crossings: IntersectionObserver | undefined;
let frame = 0;

const locate = () => {
  active.value = activeIndex(entries.value.map(e => e.element.getBoundingClientRect().top), window.innerHeight * READING_LINE_RATIO);
};

const collect = (container: HTMLElement) => {
  entries.value = tocEntries(container);
  crossings?.disconnect();
  // A heading crossing the reading line is when the section being read changes
  crossings = new IntersectionObserver(locate, {rootMargin: `-${READING_LINE_RATIO * 100}% 0px 0px 0px`, threshold: [0, 1]});
  entries.value.forEach(e => crossings!.observe(e.element));
  locate();
};

watch(() => props.target, container => {
  mutations?.disconnect();
  if (!container) return;
  collect(container);
  // The sections come and go (Memoria/Feria, optional Oficio or Evangelio)
  mutations = new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => collect(container));
  });
  mutations.observe(container, {childList: true, subtree: true, characterData: true});
}, {immediate: true});

let scroller: HTMLElement | undefined;
let lastTop = 0;
const onScroll = () => {
  const top = scroller!.scrollTop;
  hidden.value = !open.value && nextHidden(top - lastTop, hidden.value, top);
  lastTop = top;
};

// The page scrolls inside ion-content (its own scroller), not the window
watch(() => props.target, async container => {
  scroller?.removeEventListener('scroll', onScroll);
  scroller = undefined;
  const content = container?.closest('ion-content') as (HTMLElement & { getScrollElement?: () => Promise<HTMLElement> }) | null | undefined;
  const element = await content?.getScrollElement?.();
  if (!element) return;
  scroller = element;
  lastTop = element.scrollTop;
  element.addEventListener('scroll', onScroll, {passive: true});
}, {immediate: true});

const close = () => (open.value = false);
const outside = (event: PointerEvent) => {
  if (open.value && !rail.value?.contains(event.target as Node)) close();
};
document.addEventListener('pointerdown', outside, true);

onBeforeUnmount(() => {
  mutations?.disconnect();
  crossings?.disconnect();
  cancelAnimationFrame(frame);
  scroller?.removeEventListener('scroll', onScroll);
  document.removeEventListener('pointerdown', outside, true);
});

// Hover widens it for a mouse; a finger has no hover, it taps instead (see onRailClick)
const onPointer = (event: PointerEvent, inside: boolean) => {
  if (event.pointerType === 'mouse') open.value = inside;
};

// While collapsed the ticks are too small to hit on purpose: the first tap only opens the rail
const onRailClick = (event: Event) => {
  if (open.value) return;
  event.stopPropagation();
  HapticsService.light();
  open.value = true;
};

const go = (entry: TocEntry) => {
  HapticsService.light();
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  entry.element.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  close();
};
</script>

<style scoped>
.rail {
  position: absolute;
  top: 50%;
  right: 2px;
  z-index: 10;
  max-height: 70%;
  padding: 2px;
  overflow: hidden auto;
  border-radius: 14px;
  color: var(--ion-text-color, #000);
  transform: translateY(-50%);
  transition: background-color 0.2s ease, box-shadow 0.2s ease, right 0.2s ease, transform 0.25s ease, opacity 0.2s ease;
  scrollbar-width: none;
}

/* Slides off the right edge while scrolling down */
.rail.hidden {
  opacity: 0;
  pointer-events: none;
  transform: translate(100%, -50%);
}

.rail.open {
  right: 8px;
  background: rgba(var(--ion-background-color-rgb, 255, 255, 255), 0.92);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.18);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
}

.rail-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.rail-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.6rem;
  width: 100%;
  padding: 3px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.9rem;
  line-height: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: padding 0.2s ease, line-height 0.2s ease, background-color 0.15s ease;
}

/* Collapsed: a row is just its tick, so the whole bar stays short; it only gets text-tall when opened */
.rail.open .rail-row {
  padding: 8px 10px;
  line-height: 1.3;
}

.rail.open .rail-row:hover {
  background: rgba(var(--ion-text-color-rgb, 0, 0, 0), 0.07);
}

.rail-label {
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  opacity: 0;
  transition: max-width 0.25s ease, opacity 0.2s ease;
}

.rail.open .rail-label {
  max-width: 220px;
  opacity: 0.75;
}

.rail.open .active .rail-label {
  font-weight: 600;
  color: var(--breviarium-primary);
  opacity: 1;
}

.rail-tick {
  flex: none;
  width: 10px;
  height: 3px;
  border-radius: 2px;
  background: currentColor;
  opacity: 0.28;
  transition: width 0.2s ease, opacity 0.2s ease, background-color 0.2s ease;
}

.active .rail-tick {
  width: 18px;
  background: var(--breviarium-primary);
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .rail, .rail-row, .rail-label, .rail-tick {
    transition: none;
  }
}
</style>
