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
                    <h1 id="proposal-title">WHAT&apos;S <span>NEXT</span>?</h1>
                    <div className={styles.portrait}>
                        <Image src="/images/filip-layer-1.webp" alt="Filip Ondrej" fill priority />
                    </div>
                    <p>You don&apos;t need a finished plan. A project, an idea, an invitation — I&apos;d like to hear it.</p>
                </div>
                <div className={styles.proposal}>
                    <ProposalForm />
                </div>
            </div>
        </main>
    );
}
