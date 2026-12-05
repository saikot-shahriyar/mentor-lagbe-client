import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About & How It Works",
  description:
    "Learn what MentorLagbe is and how students, tutors, and admins use the platform to connect, manage tuition listings, and learn with confidence.",
};

const studentSteps = [
  "Register as a Student.",
  "Browse approved and active tuition listings.",
  "View tuition details.",
  "Apply with contact information, preferred schedule, and a learning note.",
  "Track application status from the Student Dashboard.",
];

const tutorSteps = [
  "Register as a Tutor.",
  "Create a tuition listing.",
  "Wait for Admin approval.",
  "Manage tuition posts from the Tutor Dashboard.",
  "Review applicants and accept or reject applications.",
];

const adminSteps = [
  "Review submitted tuition listings.",
  "Approve or reject listings.",
  "Manage users and roles.",
  "Monitor platform statistics and Stripe transactions.",
];

const features = [
  {
    title: "Role-based accounts",
    description: "Separate Student, Tutor, and Admin experiences with role-based access.",
    icon: Users,
  },
  {
    title: "Tuition discovery",
    description: "Students can browse tuition listings with search and filters to find relevant opportunities.",
    icon: Search,
  },
  {
    title: "Online and offline options",
    description: "Tutors can post tuition opportunities for different teaching modes and learning needs.",
    icon: BookOpenCheck,
  },
  {
    title: "Application management",
    description: "Students can apply to tuitions and track their application status from the dashboard.",
    icon: GraduationCap,
  },
  {
    title: "Tutor applicant review",
    description: "Tutors can review applicants for their own listings and accept or reject applications.",
    icon: CheckCircle2,
  },
  {
    title: "Admin moderation & oversight",
    description: "Admins can moderate tuition listings, manage users, and monitor platform activity and Stripe transactions.",
    icon: ShieldCheck,
  },
];

function WorkflowCard({
  title,
  steps,
  icon: Icon,
}: {
  title: string;
  steps: string[];
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden={true} />
        </span>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
      </div>
      <ol className="mt-6 space-y-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {index + 1}
            </span>
            <p className="pt-0.5 text-sm leading-6 text-muted-foreground">{step}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="flex-1">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">About MentorLagbe</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Connecting students with the right tutors, in one trusted platform
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            MentorLagbe is an EdTech / Online &amp; Home Tuition Finder and Booking Platform. It connects qualified tutors who offer subject-wise tuition batches or one-to-one mentorship with students looking for personalized academic guidance.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/tuitions"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Browse Tuitions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="text-sm font-semibold text-primary">Our Purpose</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">A better way to find and offer tuition</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Students and parents often struggle to find suitable tutors based on subject, class level, teaching mode, and monthly budget. At the same time, skilled tutors need a structured platform to showcase tuition opportunities and manage student applications.
            </p>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              MentorLagbe brings both sides together in one place. Students can discover approved tuition listings and apply with the details tutors need, while tutors can publish listings, manage applications, and connect with the right learners. Admins help keep the platform organized by moderating listings and managing users.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-foreground">What MentorLagbe supports</h3>
            <ul className="mt-5 space-y-4">
              {[
                "Find tuition by subject, class level, and teaching mode.",
                "Post and manage tuition listings with admin approval.",
                "Apply to suitable tuitions and track application status.",
                "Manage subscriptions and platform access through free and Pro plans.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">How It Works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Simple workflows for every role</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              MentorLagbe is designed around the real steps students, tutors, and admins take on the platform.
            </p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <WorkflowCard title="For Students" steps={studentSteps} icon={GraduationCap} />
            <WorkflowCard title="For Tutors" steps={tutorSteps} icon={BookOpenCheck} />
            <WorkflowCard title="For Admins" steps={adminSteps} icon={ShieldCheck} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Platform Features</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Built for structured tuition and mentorship</h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            The platform focuses on the core features needed to connect learners and tutors effectively.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-xs sm:p-10">
            <p className="text-sm font-semibold text-primary">Get Started</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Ready to explore MentorLagbe?</h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              Browse approved tuition listings, or create an account to start learning or teaching on MentorLagbe.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/tuitions"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Browse Tuitions
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Join as a Student or Tutor
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
