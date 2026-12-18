import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { WindowTypologyLibrary } from './components/WindowTypologyLibrary';
import { RalColourExplorer } from './components/RalColourExplorer';
import { MaterialAnatomy } from './components/MaterialAnatomy';
import { KnowledgeHub } from './components/KnowledgeHub';
import { WindowFinder } from './components/WindowFinder';
import { ProjectEnquiry } from './components/ProjectEnquiry';
import { Footer } from './components/Footer';
import { SupplierRoutingModal } from './components/SupplierRoutingModal';

export default function App() {
  const [knowledgePath, setKnowledgePath] = useState<'homeowners' | 'architects'>('homeowners');
  const [prefilledBrief, setPrefilledBrief] = useState<string>('');
  const [supplierConsoleOpen, setSupplierConsoleOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#252A26] selection:bg-[#DCE3DB] selection:text-[#252A26]">
        <Navbar onSelectKnowledgePath={setKnowledgePath} />

        <main>
          <HeroSection />
          <ShowcaseSection />
          <WindowTypologyLibrary />
          <RalColourExplorer />
          <MaterialAnatomy />
          <KnowledgeHub
            activePath={knowledgePath}
            onChangePath={setKnowledgePath}
          />
          <WindowFinder onCarryToEnquiry={setPrefilledBrief} />
          <ProjectEnquiry
            prefilledBrief={prefilledBrief}
            onOpenSupplierConsole={() => setSupplierConsoleOpen(true)}
          />
        </main>

        <Footer
          onSelectKnowledgePath={setKnowledgePath}
          onOpenSupplierConsole={() => setSupplierConsoleOpen(true)}
        />

        <SupplierRoutingModal
          open={supplierConsoleOpen}
          onClose={() => setSupplierConsoleOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
