import { Hero } from "@/components/home/hero";
import { FeaturedTuitions } from "@/components/home/featured-tuitions";
import { PricingSection } from "@/components/home/pricing";
import { HowItWorks } from "@/components/home/how-it-works";
import { PopularSubjects } from "@/components/home/popular-subjects";
import { PlatformStats } from "@/components/home/platform-stats";
import { Testimonials } from "@/components/home/testimonials";

export default function HomePage() {
  return (
    <main className="flex-1">
      {/* 1. Hero / Banner */}
      <Hero
        id="hero"
        headingId="hero-heading"
        className="pt-10 pb-14 sm:pt-14 sm:pb-18 lg:pt-16 lg:pb-22"
      />

      {/* 2. Featured Tuitions */}
      <FeaturedTuitions />

      {/* 3. Pricing / Pro Plans */}
      <PricingSection />

      {/* 4. How MentorLagbe Works */}
      <HowItWorks />

      {/* 5. Top Subjects */}
      <PopularSubjects />

      {/* 6. Platform Statistics */}
      <PlatformStats />

      {/* 7. Testimonials */}
      <Testimonials />
    </main>
  );
}
