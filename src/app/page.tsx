import { MarketingNavbar } from "@/components/marketing/navbar";
import { HeroSection } from "@/components/marketing/hero-section";
import { AboutSection } from "@/components/marketing/about-section";
import { MissionSection } from "@/components/marketing/mission-section";
import { ProductsShowcase } from "@/components/marketing/products-showcase";
import { PricingSection } from "@/components/marketing/pricing-section";
import { AIFeaturesSection } from "@/components/marketing/ai-features-section";
import { SolutionsSection } from "@/components/marketing/solutions-section";
import { MobileAppsSection } from "@/components/marketing/mobile-apps-section";
import { LiveDemoAndBenefits } from "@/components/marketing/live-demo-and-benefits";
import { OnboardingAndContact } from "@/components/marketing/onboarding-and-contact";
import { MarketingFooter } from "@/components/marketing/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main>
        <HeroSection />
        <AboutSection />
        <MissionSection />
        <ProductsShowcase />
        <PricingSection />
        <AIFeaturesSection />
        <SolutionsSection />
        <MobileAppsSection />
        <LiveDemoAndBenefits />
        <OnboardingAndContact />
      </main>
      <MarketingFooter />
    </div>
  );
}
