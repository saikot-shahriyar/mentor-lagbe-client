import { HomeSection, SectionHeader } from "./home-section";

interface Testimonial {
  id: string;
  name: string;
  role: "Student" | "Tutor";
  rating: number;
  message: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "alex-morgan-student",
    name: "Alex Morgan",
    role: "Student",
    rating: 5,
    message:
      "I found a tutor who made math finally click for me. The process was smooth and the mentorship has been excellent.",
  },
  {
    id: "priya-sharma-tutor",
    name: "Priya Sharma",
    role: "Tutor",
    rating: 5,
    message:
      "Posting a tuition batch was quick, and managing applications was straightforward. The platform made it easy to find suitable students.",
  },
  {
    id: "daniel-kim-tutor",
    name: "Daniel Kim",
    role: "Tutor",
    rating: 4,
    message:
      "Great experience for posting tutoring batches and reviewing applicants. The workflow is clear and supportive.",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const initials = testimonial.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{testimonial.name}</p>
          <p className="text-xs text-muted-foreground">{testimonial.role}</p>
        </div>
      </div>

      <div
        className="mt-4 flex items-center gap-1"
        role="img"
        aria-label={`${testimonial.rating} out of 5 stars`}
      >
        {[...Array(5)].map((_, index) => (
          <svg
            key={index}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill={index < testimonial.rating ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 text-primary"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        ))}
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
        {testimonial.message}
      </p>

      <p className="mt-4 text-xs text-muted-foreground">Sample feedback</p>
    </div>
  );
}

export function Testimonials() {
  return (
    <HomeSection id="testimonials" headingId="testimonials-heading">
      <SectionHeader
        headingId="testimonials-heading"
        eyebrow="Community Voices"
        title="Built for Students and Tutors"
        description="See how MentorLagbe supports structured learning and mentorship."
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Sample feedback from early MentorLagbe users — not real customer reviews.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TESTIMONIALS.map((testimonial) => (
          <TestimonialCard key={testimonial.id} testimonial={testimonial} />
        ))}
      </div>
    </HomeSection>
  );
}
