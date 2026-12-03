import { HomeSection, SectionHeader } from "./home-section";

interface HowItWorksStep {
  title: string;
  description: string;
}

interface HowItWorksWorkflow {
  id: string;
  title: string;
  steps: HowItWorksStep[];
}

const STUDENT_WORKFLOW: HowItWorksWorkflow = {
  id: "student",
  title: "For Students",
  steps: [
    {
      title: "Create an Account",
      description: "Sign up as a student to get started.",
    },
    {
      title: "Find Your Tutor",
      description: "Browse and explore approved tuition listings.",
    },
    {
      title: "Apply for Tuition",
      description: "Choose a suitable tuition and submit an application.",
    },
    {
      title: "Start Learning",
      description: "Track your application and begin learning after acceptance.",
    },
  ],
};

const TUTOR_WORKFLOW: HowItWorksWorkflow = {
  id: "tutor",
  title: "For Tutors",
  steps: [
    {
      title: "Create an Account",
      description: "Register as a tutor to get started.",
    },
    {
      title: "Post a Tuition",
      description: "Publish your tuition listing.",
    },
    {
      title: "Manage Applications",
      description: "Review student applications.",
    },
    {
      title: "Start Teaching",
      description: "Accept suitable students and manage your tuition.",
    },
  ],
};

function WorkflowCard({ workflow }: { workflow: HowItWorksWorkflow }) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
      <h3 className="text-xl font-bold">{workflow.title}</h3>
      <ol className="mt-6 flex flex-1 flex-col gap-5">
        {workflow.steps.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {index + 1}
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HowItWorks() {
  return (
    <HomeSection id="how-it-works" headingId="how-it-works-heading" variant="muted">
      <SectionHeader
        headingId="how-it-works-heading"
        eyebrow="How It Works"
        title="Simple Steps to Get Started"
        description="From discovering the right tutor to managing your tuition journey in one place."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WorkflowCard workflow={STUDENT_WORKFLOW} />
        <WorkflowCard workflow={TUTOR_WORKFLOW} />
      </div>
    </HomeSection>
  );
}
