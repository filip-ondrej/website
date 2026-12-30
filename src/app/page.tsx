import { heroImages } from '@/lib/heroImages';
import Hero from '@/components/01_Hero';
import TitleReveal from '@/components/02_TitleReveal';
import PromoVideo from '@/components/02_PromoVideo';
import TimelineTitle from "@/components/03_TimelineTitle";
import ProgressTimeline from '@/components/03_ProgressTimeline';
import ProjectTitle from "@/components/04_ProjectTitle";
import Projects from '@/components/04_Projects';
import CollaborationTitle from "@/components/05_CollaborationTitle";
import Collaborations from '@/components/05_Collaborations';
import PressRecognitionTitle from "@/components/08_PressRecognitionTitle";
import Recognition from '@/components/08_PressRecognition';
import { readPress } from '@/lib/readPress';
import press from '../../content/press/section.json';
import CircuitBoard from '@/components/08_CircuitBoard';
import ContactTitle from "@/components/09_ContactTitle";

export default function Home() {
    return (
        <main className="home">
            <Hero images={heroImages()} />
            <TitleReveal />
            {/* Unstyled wrapper divs = nav scroll-spy anchors. Layout-neutral
                (no styles), so the spine's mount-time anchor measurements and
                every section's geometry are untouched. */}
            <div id="film">
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Film</h2>
                <PromoVideo />
            </div>
            <div id="journey">
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Journey</h2>
                {/* reserveBelowPx must stay 0: the title's own --tt-trail is computed so
                    title-bottom → graph-crossing equals the crossing → title-top gap. */}
                <TimelineTitle reserveBelowPx={0} />
                <ProgressTimeline />
            </div>
            <div id="projects" className="r-frame" data-responsive-frame>
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Projects</h2>
                <div className="r-layout">
                    <ProjectTitle />
                    <Projects />
                </div>
            </div>
            <div id="collaborate">
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Collaborations</h2>
                <CollaborationTitle />
                <Collaborations />
            </div>
            <div id="press">
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Press</h2>
                <PressRecognitionTitle lines={[press.title.join(' ')]} />
                <Recognition videos={readPress()} />
            </div>
            <CircuitBoard />
            <div id="contact">
                <h2 className="sr-only outline-none" data-nav-heading tabIndex={-1}>Contact</h2>
                <ContactTitle />
            </div>
        </main>
    );
}
