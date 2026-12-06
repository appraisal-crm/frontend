import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import styles from './LanguageMenu.module.css';

type Language = 'ru' | 'en';

const languages: ReadonlyArray<{ code: Language; name: string }> = [
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
];

export function LanguageMenu({
  label,
  value,
  icon,
  onChange,
}: {
  label: string;
  value: Language;
  icon: ReactNode;
  onChange: (language: Language) => void;
}) {
  const panelId = useId();
  const anchor = { '--language-anchor': `--language-${panelId.replace(/[^\w-]/g, '')}` } as CSSProperties;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hoverOpened = useRef(false);
  const [expanded, setExpanded] = useState(false);

  function closePanel() {
    hoverOpened.current = false;
    panel.current?.hidePopover();
  }

  return (
    <div
      className={styles.root}
      style={anchor}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse' || !panel.current || panel.current.matches(':popover-open')) return;
        panel.current.showPopover();
        hoverOpened.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' && hoverOpened.current && !panel.current?.contains(document.activeElement)) {
          closePanel();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closePanel();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={panelId}
        popoverTarget={panelId}
        onClick={(event) => {
          if (hoverOpened.current) {
            // A click after hovering keeps the options open until selection or dismissal.
            event.preventDefault();
            hoverOpened.current = false;
          }
        }}
      >
        {icon}
      </button>
      <div
        ref={panel}
        id={panelId}
        popover="auto"
        role="group"
        aria-label={label}
        className={styles.panel}
        onBeforeToggle={(event) => {
          if (event.newState !== 'open' || CSS.supports('position-area', 'block-end span-inline-start')) return;
          const triggerBounds = trigger.current?.getBoundingClientRect();
          if (!triggerBounds) return;
          event.currentTarget.style.setProperty('--language-top', `${triggerBounds.bottom}px`);
          event.currentTarget.style.setProperty('--language-right', `${window.innerWidth - triggerBounds.right}px`);
        }}
        onToggle={(event) => {
          setExpanded(event.newState === 'open');
          if (event.newState === 'closed') hoverOpened.current = false;
        }}
      >
        {languages.map(({ code, name }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={value === code}
            className={styles.option}
            onClick={() => {
              closePanel();
              trigger.current?.focus({ preventScroll: true });
              if (value !== code) onChange(code);
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
