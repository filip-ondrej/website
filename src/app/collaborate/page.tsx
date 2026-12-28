import type { Metadata } from 'next';
import Image from 'next/image';
import { LineAnchor } from '@/components/00_LineAnchor';
import ProposalForm from './ProposalForm';
import styles from './collaborate.module.css';

export const metadata: Metadata = {
    title: 'Collaborate — Filip Ondrej',
    description: 'Propose a collaboration with Filip Ondrej.',
};

export default function CollaboratePage() {
    return (
        <main id="collaborate" className={`r-frame ${styles.page}`}>
            <LineAnchor id="collaborate-top" rail="content" space="composition" />
            <div className={`r-layout ${styles.layout}`}>
                <div className={styles.invitation}>
                    <h1 id="proposal-title">OVER TO <span>YOU.</span></h1>
                    <div className={styles.portrait}>
                        <Image data-startup-image="" src="/images/filip-layer-1.webp" alt="Filip Ondrej" fill priority />
                    </div>
                    <p>Don&apos;t overthink it, just send it.<br />I&apos;ve been sleeping too well lately.</p>
                </div>
                <div className={styles.proposal}>
                    <ProposalForm />
                </div>
            </div>
        </main>
    );
}
