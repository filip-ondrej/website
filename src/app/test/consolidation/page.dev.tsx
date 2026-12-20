import type {Metadata} from 'next';
import Preview from './Preview';

export const metadata: Metadata = {title:'Modal consolidation review', robots:{index:false,follow:false}};
export default function Page(){return <Preview/>}
