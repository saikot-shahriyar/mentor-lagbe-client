import { HomeSection, SectionHeader } from "@/components/home/home-section";
import { Hero } from "@/components/home/hero";

interface PlaceholderSlotProps {
  label: string;
}

function PlaceholderSlot({ label }: PlaceholderSlotProps) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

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
      <HomeSection
        id="featured-tuitions"
        headingId="featured-tuitions-heading"
        variant="muted"
      >
        <SectionHeader
          headingId="featured-tuitions-heading"
          eyebrow="Featured Tuitions"
          title="Latest Approved Tuition Listings"
          description="Explore recently approved and active tuition batches and 1-on-1 mentorship opportunities."
          align="left"
        />
        <PlaceholderSlot label="Featured Tuitions section will be implemented in Sub-step 13.3." />
      </HomeSection>

      {/* 3. Pricing / Pro Plans */}
      <HomeSection id="pricing" headingId="pricing-heading">
        <SectionHeader
          headingId="pricing-heading"
          eyebrow="Pricing & Plans"
          title="Flexible Plans for Students & Tutors"
          description="Start free or upgrade to Pro for expanded mentorship and posting capabilities."
        />
        <PlaceholderSlot label="Pricing & Pro Plans section will be implemented in Sub-step 13.4." />
      </HomeSection>

      {/* 4. How MentorLagbe Works */}
      <HomeSection
        id="how-it-works"
        headingId="how-it-works-heading"
        variant="muted"
      >
        <SectionHeader
          headingId="how-it-works-heading"
          eyebrow="How It Works"
          title="Simple Steps to Get Started"
          description="From discovering the right tutor to managing your tuition journey in one place."
        />
        <PlaceholderSlot label="How MentorLagbe Works section will be implemented in Sub-step 13.5." />
      </HomeSection>

      {/* 5. Top Subjects */}
      <HomeSection id="top-subjects" headingId="top-subjects-heading">
        <SectionHeader
          headingId="top-subjects-heading"
          eyebrow="Top Subjects"
          title="Popular Learning Tracks"
          description="Browse tuitions across core academic subjects, programming, and test preparation."
        />
        <PlaceholderSlot label="Top Subjects section will be implemented in Sub-step 13.6." />
      </HomeSection>

      {/* 6. Platform Statistics */}
      <HomeSection
        id="platform-stats"
        headingId="platform-stats-heading"
        variant="muted"
      >
        <SectionHeader
          headingId="platform-stats-heading"
          eyebrow="Platform Statistics"
          title="Live MentorLagbe Community Metrics"
          description="Real-time counts from our active tutors, students, and approved tuition listings."
        />
        <PlaceholderSlot label="Platform Statistics section will be implemented in Sub-step 13.7." />
      </HomeSection>

      {/* 7. Testimonials */}
      <HomeSection id="testimonials" headingId="testimonials-heading">
        <SectionHeader
          headingId="testimonials-heading"
          eyebrow="Community Voices"
          title="Built for Students and Tutors"
          description="See how MentorLagbe supports structured learning and mentorship."
        />
        <PlaceholderSlot label="Testimonials section will be implemented in Sub-step 13.8." />
      </HomeSection>
    </main>
  );
}
