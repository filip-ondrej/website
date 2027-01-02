import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { contactPhotos, photoDirectory } from '@/lib/contactPhotos';

// Export only the listed WebPs from content/contact/images.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
    return contactPhotos().map(photo => ({ photo }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ photo: string }> }) {
    const { photo } = await params;
    if (!contactPhotos().includes(photo)) return new Response(null, { status: 404 });
    const bytes = await readFile(path.join(photoDirectory, photo));
    return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
