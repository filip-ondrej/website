import type { Metadata } from 'next';
import ModalTestPreview from '../ModalTestPreview';
import { motionStudio } from '../motionStudio';

export const metadata: Metadata = {
    title: 'Motion studio — Filip Ondrej',
    description: 'Motion comparison playground.',
    robots: { index: false, follow: false },
};

export default function MotionPage() {
    return <ModalTestPreview studio={motionStudio()} />;
}
