import { ClientTestimonialsCarousel } from '../components/ClientTestimonialsCarousel';
import { FaqSection } from '../components/FaqSection';
import { HomeHeroServicesStage } from '../components/HomeHeroServicesStage';
import { HomeHorizonLeaders } from '../components/HomeHorizonLeaders';
import { WhyChooseSection } from '../components/WhyChooseSection';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenCollab: (topic?: string) => void;
}

export function HomePage({ onNavigate, onOpenCollab }: HomePageProps) {
  return (
    <div className="bg-[#0E0B1D] text-white overflow-x-clip">
      {/* 1, 2 & 3. UNIFIED 3D PARTICLE STAGE: HERO -> HOW MINDLYFT AI SEES THE FUTURE -> CENTERED ABOUT MINDLYFT AI */}
      <HomeHeroServicesStage onNavigate={onNavigate} onOpenCollab={onOpenCollab} />

      {/* 4. TRUSTED BY INDUSTRY LEADERS: POWERING INNOVATION FOR COMPANIES WORLDWIDE */}
      <HomeHorizonLeaders onNavigate={onNavigate} />

      {/* 5. WHY CHOOSE MINDLYFT AI */}
      <WhyChooseSection />

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <FaqSection onOpenCollab={onOpenCollab} />

      {/* 7. CLIENT TESTIMONIALS */}
      <ClientTestimonialsCarousel />
    </div>
  );
}
