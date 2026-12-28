'use client';

import { useLayoutEffect, useRef, useState, type FormEvent, type WheelEvent } from 'react';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';
import { BookAction } from '@/components/01_NavigationBar';
import ProposalChoice from './ProposalChoice';
import styles from './collaborate.module.css';

const options: Record<string, string[]> = {
    'Engineer / Maker': ['Propose an idea', 'Build something together', 'Get technical help', 'Paid engineering work', 'Ask for advice'],
    'Founder / Startup': ['Propose an idea', 'Explore co-founding', 'Collaborate on a startup', 'Paid engineering work', 'Ask for advice'],
    'Community / Organization': ['Propose an idea', 'Invite me to join', 'Invite me to an event', 'Start a joint initiative'],
    'Company / Research team': ['Propose an idea', 'Paid engineering work', 'Collaborate on a project', 'Ask for advice'],
};
const allOptions = [...new Set(Object.values(options).flat())];
const other = 'Other';
const failure = 'Couldn’t confirm submission. Your answers are still here. Please try again.';

function viewportTop() {
    return Math.max(window.visualViewport?.offsetTop ?? 0,
        document.querySelector('.glass-nav')?.getBoundingClientRect().bottom ?? 0);
}

function viewportBottom() {
    const view = window.visualViewport;
    return view ? view.offsetTop + view.height : window.innerHeight;
}

// Let a long answer scroll natively until its edge, then yield to ProgressLine.
function scrollAnswer(event: WheelEvent<HTMLTextAreaElement>) {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (event.deltaY < 0 ? scrollTop > 0 : scrollTop + clientHeight < scrollHeight - 1) {
        event.stopPropagation();
    }
}

type FieldProps = {
    id: string;
    issue?: string | false;
    attempted?: boolean;
    label: string;
    placeholder?: string;
    value: string;
    onChange: (value: string) => void;
    limit?: number;
    rows?: number;
    choices?: string[];
    disabled?: boolean;
    optional?: boolean;
    autoComplete?: string;
    inputMode?: 'url';
    onEmailValidity?: (valid: boolean) => void;
};

function Field({ id, issue, attempted, label, placeholder, value, onChange, limit, rows, choices, disabled,
                 optional, onEmailValidity, autoComplete, inputMode }: FieldProps) {
    const [touched, setTouched] = useState(false);
    const error = (touched || attempted) && issue;
    const descriptions = [limit && id + '-count', error && id + '-error'].filter(Boolean).join(' ');
    const control = {
        id, name: id, value, required: !optional,
        'aria-invalid': Boolean(error),
        'aria-describedby': descriptions || undefined,
        onBlur: () => setTouched(true),
    };

    return (
        <div className={`${styles.field} ${rows ? styles.answer : ''}`}>
            <div className={styles.header}>
                <label htmlFor={id} id={id + '-label'}>{label}{optional && <span> Optional</span>}</label>
                {error && (
                    <span id={id + '-error'} className={value.trim() ? styles.error : 'sr-only'}>
                        {error}
                    </span>
                )}
                {limit && (
                    <span className={styles.count} id={id + '-count'}>
                        <span>{value.length}</span> / {limit}
                    </span>
                )}
            </div>
            <div className={styles.editor}>
                {choices ? (
                    <ProposalChoice id={id} value={value} placeholder={placeholder ?? ''} disabled={disabled}
                                    options={[...choices, other]} invalid={Boolean(error)} description={descriptions || undefined}
                                    onBlur={control.onBlur} onChange={onChange} />
                ) : rows ? (
                    <textarea {...control} rows={rows} maxLength={limit} placeholder={placeholder}
                              onWheel={scrollAnswer} onChange={event => onChange(event.target.value)} />
                ) : (
                    <input {...control} type={onEmailValidity ? 'email' : 'text'} autoComplete={autoComplete} inputMode={inputMode}
                           maxLength={limit} placeholder={placeholder}
                           onChange={event => {
                               onChange(event.target.value);
                               onEmailValidity?.(event.target.validity.valid);
                           }} />
                )}
            </div>
        </div>
    );
}

export default function ProposalForm() {
    const [name, setName] = useState('');
    const [validEmail, setValidEmail] = useState(false);
    const [email, setEmail] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [role, setRole] = useState('');
    const [customRole, setCustomRole] = useState('');
    const [intent, setIntent] = useState('');
    const [customIntent, setCustomIntent] = useState('');
    const [description, setDescription] = useState('');
    const [reason, setReason] = useState('');
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const pending = useRef<{ form: HTMLFormElement; origin: Element | null; scrollY?: number } | null>(null);
    const actions = useRef<HTMLDivElement>(null);
    const locked = status === 'sending' || status === 'sent';
    const intents = role === other ? allOptions : options[role] ?? [];
    const [attempted, setAttempted] = useState(false);
    const showRole = role === other;
    const showIntent = intent === other;

    // Keep this order in sync with the controls so focus follows reading order.
    const issues = {
        name: !name.trim() && 'Enter your name.',
        email: !email.trim() ? 'Enter your email address.' : !validEmail && 'Invalid email',
        role: !role && 'Select your role.',
        intent: Boolean(role) && !intent && 'Select a proposal type.',
        'custom-role': showRole && !customRole.trim() && 'Specify your role.',
        'custom-intent': showIntent && !customIntent.trim() && 'Specify your proposal.',
        description: !description.trim() && 'Describe your idea.',
        reason: !reason.trim() && 'Describe how you see me being involved.',
    };
    const firstInvalid = Object.entries(issues).find(([, issue]) => issue)?.[0];
    const field = (id: keyof typeof issues) => ({ id, issue: issues[id], attempted });

    function clearError() {
        if (status === 'error') setStatus('idle');
    }

    useLayoutEffect(requestAnchorMeasurements, [showRole, showIntent, status, attempted, firstInvalid]);

    useLayoutEffect(() => {
        if (!pending.current) return;
        if (status === 'sending') {
            // Some browsers defer blurring a newly disabled input. Release
            // only that input so an immediate Tab can leave the busy form.
            const { origin } = pending.current;
            if (origin instanceof HTMLInputElement && document.activeElement === origin) origin.blur();

            // Reveal the entire bottom row once, allowing room for the focus
            // ring and for a two-line desktop error above the button.
            const row = actions.current!.getBoundingClientRect();
            const overflow = row.bottom - viewportBottom();
            const underHeader = viewportTop() + 16 - row.top;
            if (overflow > -4 || underHeader > 0) {
                window.scrollBy({
                    top: overflow > -4 ? Math.ceil(overflow + 8) : -Math.ceil(underHeader),
                    behavior: 'instant',
                });
                // Retry here instead of refocusing a field left behind by Enter.
                pending.current.origin = null;
            }
            pending.current.scrollY = window.scrollY;
            return;
        }
        const { form, origin, scrollY } = pending.current;
        pending.current = null;
        // The animated submit face is keyed by status. After an error the
        // replacement is enabled now. Respect focus moved during the request.
        if (status !== 'error' || document.activeElement !== document.body || window.scrollY !== scrollY) return;
        const retry = origin instanceof HTMLElement && form.contains(origin)
            ? origin // Enter in an input can submit without focusing the button.
            : form.querySelector<HTMLButtonElement>('button[type="submit"]');
        retry?.focus({ preventScroll: true });
    }, [status]);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (locked || pending.current) return;
        if (firstInvalid) {
            setAttempted(true);
            document.getElementById(firstInvalid)?.focus();
            return;
        }

        const form = event.currentTarget;
        // Claim the attempt synchronously, including two submits before React
        // commits the disabled fieldset. Release only after the result commits.
        pending.current = { form, origin: document.activeElement };
        const body = new URLSearchParams();
        new FormData(form).forEach((value, key) => body.append(key, String(value)));
        setStatus('sending');
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body,
                signal: AbortSignal.timeout(20000),
            });
            // Static servers can return the definition or Next's fallback page with HTTP 200.
            const html = await response.text();
            if (!response.ok || html.includes('Proposal form definition') || html.includes('/_next/')) {
                setStatus('error');
                return;
            }
            setStatus('sent');
        } catch {
            setStatus('error');
        }
    }

    return (
        <form aria-labelledby="proposal-title" className={styles.form} name="collaborate"
              action="/__forms.html" method="POST" noValidate onSubmit={submit}
              onChange={clearError}>
            <input type="hidden" name="form-name" value="collaborate" />
            <label hidden>Leave this blank<input name="bot-field" autoComplete="off" tabIndex={-1} /></label>
            <fieldset disabled={locked} aria-busy={status === 'sending'}>
                <div className={styles.pair}>
                    <Field {...field('name')} label="Name" autoComplete="name" placeholder="Your name"
                           value={name} onChange={setName} />
                    <Field {...field('email')} label="Email" autoComplete="email" placeholder="you@example.com"
                           value={email} onChange={setEmail} onEmailValidity={setValidEmail} />
                </div>
                <Field id="linkedin" label="LinkedIn" optional inputMode="url" placeholder="linkedin.com/in/…"
                       value={linkedin} onChange={setLinkedin} />
                <div className={styles.pair}>
                    <Field {...field('role')} label="Who are you?" choices={Object.keys(options)} placeholder="Select your role"
                           value={role} onChange={next => {
                               clearError();
                               setRole(next);
                               setCustomRole('');
                               setIntent('');
                               setCustomIntent('');
                           }} />
                    <Field key={role} {...field('intent')} label="What do you have in mind?" choices={intents}
                           placeholder={role ? 'Select an option' : 'Select a role first'}
                           value={intent} disabled={!role} onChange={next => {
                               clearError();
                               setIntent(next);
                               setCustomIntent('');
                           }} />
                </div>
                {(showRole || showIntent) && (
                    <div className={styles.pair}>
                        {showRole && <Field {...field('custom-role')} label="Your role" limit={50} placeholder="Specify your role"
                                            value={customRole} onChange={setCustomRole} />}
                        {showIntent && <Field {...field('custom-intent')} label="Your proposal" limit={50} placeholder="Specify your idea"
                                              value={customIntent} onChange={setCustomIntent} />}
                    </div>
                )}
                <Field {...field('description')} label="Tell me a little about it." limit={500} rows={3}
                       placeholder="Describe your idea…" value={description} onChange={setDescription} />
                <Field {...field('reason')} label="Why did you think of me?" limit={200} rows={2}
                       placeholder="How do you see me being involved?" value={reason} onChange={setReason} />
            </fieldset>
            <div ref={actions} className={`glass-actions ${styles.actions}`} data-incomplete={Boolean(firstInvalid)}
                 data-reserve={failure} data-failed={status === 'error'}>
                <span role="status">
                    {attempted && firstInvalid && 'Please complete all required fields'}
                    {status === 'sending' && 'Sending your proposal…'}
                    {status === 'sent' && 'Thank you. Your proposal was submitted.'}
                    {status === 'error' && failure}
                </span>
                <BookAction submit disabled={locked} key={status}
                            label={status === 'sending' ? 'Sending…' : status === 'sent' ? 'Submitted' : 'Submit Proposal'} />
            </div>
        </form>
    );
}
