import { AboutSection } from "@/components/AboutSection";
import { AlsoShippedSection } from "@/components/AlsoShippedSection";
import { AmbientEffects } from "@/components/AmbientEffects";
import { ContactFooter } from "@/components/ContactFooter";
import { Hero } from "@/components/Hero";
import { MotionProvider } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { WorkSection } from "@/components/WorkSection";

export default function HomePage() {
  return (
    <MotionProvider>
      <div className="relative min-h-screen overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--accent-ink)]"
        >
          Skip to content
        </a>

        <AmbientEffects />
        <Navbar />

        <main id="main-content" className="relative z-10">
          <Hero />
          <WorkSection />
          <AlsoShippedSection />
          <AboutSection />
          <ContactFooter />
        </main>
      </div>
    </MotionProvider>
  );
}
