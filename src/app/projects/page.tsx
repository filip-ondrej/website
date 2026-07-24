import type { Metadata } from 'next';
import ProjectsMatrix from '@/components/ProjectsMatrix';

export const metadata: Metadata = {
    title: 'Project Matrix — Filip Ondrej',
    description: 'A responsive matrix of robotics, engineering, and software projects.',
};

export default function ProjectsPage() {
    return <ProjectsMatrix />;
}
