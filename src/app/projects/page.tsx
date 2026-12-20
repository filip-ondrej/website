import type { Metadata } from 'next';
import Archive from './Archive';

export const metadata: Metadata = {
    title: 'Project Matrix — Filip Ondrej',
    description: 'A responsive matrix of robotics, engineering, and software projects.',
};

export default function ProjectsPage() {
    return <Archive />;
}
