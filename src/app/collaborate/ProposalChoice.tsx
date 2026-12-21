import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import styles from './collaborate.module.css';

type ChoiceProps = {
    id: string;
    value: string;
    placeholder: string;
    options: string[];
    disabled?: boolean;
    invalid: boolean;
    description?: string;
    onChange: (value: string) => void;
    onBlur: () => void;
};

// Use sentence case for display while preserving the original values in the POST.
function displayChoice(value: string) {
    return value.replace(/ \/ [A-Z]/, part => part.toLowerCase());
}

export default function ProposalChoice({ id, value, placeholder, options, disabled, invalid,
                                           description, onChange, onBlur }: ChoiceProps) {
    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const search = useRef({ text: '', time: 0 });
    const [active, setActive] = useState<number | null>(null);
    const open = active !== null;
    const selected = options.indexOf(value);

    function close() {
        setActive(null);
        search.current.text = '';
    }

    function choose(index: number) {
        if (index >= 0 && index !== selected) onChange(options[index]);
        close();
        trigger.current?.focus({ preventScroll: true });
    }

    useLayoutEffect(() => {
        if (!open) return;
        const field = root.current!;
        const position = () => {
            const rect = field.getBoundingClientRect();
            const top = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
            const above = rect.top - top;
            const below = window.innerHeight - rect.bottom;
            const flip = below < 360 && above > below;
            field.dataset.above = String(flip);
            field.style.setProperty('--menu-room', Math.max(0, (flip ? above : below) - 8) + 'px');
        };
        position();
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position);
        return () => {
            window.removeEventListener('resize', position);
            window.removeEventListener('scroll', position);
        };
    }, [open]);

    // Rows change height throughout the stagger. Keep the active option in the
    // list's own scrollport without moving the page or the keyboard focus.
    useLayoutEffect(() => {
        if (active === null || active < 0) return;
        const menu = list.current!;
        const row = document.getElementById(id + '-option-' + active)!;
        const reveal = () => {
            const bounds = row.getBoundingClientRect();
            const view = menu.getBoundingClientRect();
            if (bounds.bottom > view.bottom) menu.scrollTop += bounds.bottom - view.bottom;
            else if (bounds.top < view.top) menu.scrollTop -= view.top - bounds.top;
        };
        const observer = new ResizeObserver(reveal);
        observer.observe(menu.firstElementChild!);
        reveal();
        return () => observer.disconnect();
    }, [active, id]);

    useEffect(() => {
        if (!open) return;
        const outside = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) close();
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
        const last = options.length - 1;
        switch (event.key) {
            case 'ArrowDown': setActive(Math.min(last, (active ?? selected) + 1)); break;
            case 'ArrowUp': setActive((active ?? selected) < 0 ? last : Math.max(0, (active ?? selected) - 1)); break;
            case 'Home': setActive(0); break;
            case 'End': setActive(last); break;
            case 'Escape':
                if (!open) return;
                close();
                break;
            case 'Enter':
            case ' ':
                if (active === null) setActive(selected < 0 ? 0 : selected);
                else choose(active);
                break;
            case 'Tab':
                if (active !== null && active >= 0) choose(active);
                return;
            default: {
                if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
                const now = performance.now();
                const key = event.key.toLowerCase();
                const prefix = (now - search.current.time < 700 ? search.current.text : '') + key;
                const match = options.findIndex(item => item.toLowerCase().startsWith(prefix));
                search.current = { text: prefix, time: now };
                if (match >= 0) setActive(match);
            }
        }
        event.preventDefault();
    }

    return (
        <div ref={root} className={`glass-disclosure ${styles.picker}`} data-open={open}
             style={{ '--nav-row-count': options.length - 1 } as CSSProperties}>
            <input type="hidden" name={id} value={value} disabled={disabled} />
            <button type="button" className={styles.choice} id={id} ref={trigger} role="combobox"
                    aria-expanded={open} aria-required="true" aria-controls={id + '-list'}
                    aria-invalid={invalid} aria-describedby={description} disabled={disabled}
                    aria-activedescendant={active !== null && active >= 0 ? id + '-option-' + active : undefined}
                    onKeyDown={handleKey} onClick={event => {
                        event.currentTarget.focus({ preventScroll: true });
                        if (open) close();
                        else setActive(selected);
                    }} onBlur={() => { close(); onBlur(); }}>
                <span className={value ? undefined : styles.placeholder}>{displayChoice(value) || placeholder}</span>
                <svg aria-hidden="true" width="16" height="10" viewBox="0 0 16 10" fill="none">
                    <path d="M1 1.5 8 8.5 15 1.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
            </button>
            <div className="glass-nav__mobile" aria-hidden={!open} inert={!open}
                 onMouseDown={event => event.preventDefault()} onWheel={event => event.stopPropagation()}>
                <div className="glass-nav__mobile-clip">
                    <div className="glass-nav__mobile-inner" ref={list} id={id + '-list'}
                         role="listbox" aria-labelledby={id + '-label'} tabIndex={-1}>
                        <div className="glass-nav__mobile-links" role="presentation">
                            {options.map((item, index) => (
                                <div key={item} className="glass-nav__disclosure-row" role="presentation"
                                     style={{ '--nav-row-order': index } as CSSProperties}>
                                    <div className="glass-nav__disclosure-clip" role="presentation">
                                        <div id={id + '-option-' + index} role="option" className={styles.option}
                                             aria-selected={value === item} data-current={active === index}
                                             onClick={() => choose(index)}>
                                            <span className="glass-nav__row-mask">
                                                <span className="glass-nav__row-rise">{displayChoice(item)}</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
