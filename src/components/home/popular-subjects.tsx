import Link from "next/link";
import { HomeSection, SectionHeader } from "./home-section";

interface Subject {
  id: string;
  name: string;
  description: string;
}

const SUBJECTS: Subject[] = [
  {
    id: "mathematics",
    name: "Mathematics",
    description: "Math tutoring for school and academic studies.",
  },
  {
    id: "physics",
    name: "Physics",
    description: "Physics concepts, problem-solving, and exam preparation.",
  },
  {
    id: "programming",
    name: "Programming",
    description: "Programming fundamentals and practical coding skills.",
  },
  {
    id: "ielts",
    name: "IELTS",
    description: "IELTS preparation and English language practice.",
  },
];

function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <Link
      href="/tuitions"
      className="flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-8"
    >
      <h3 className="text-xl font-bold">{subject.name}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{subject.description}</p>
      <span className="mt-4 inline-flex items-center text-sm font-semibold text-primary">
        Explore {subject.name}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ml-1 h-4 w-4"
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </span>
    </Link>
  );
}

export function PopularSubjects() {
  return (
    <HomeSection id="top-subjects" headingId="top-subjects-heading">
      <SectionHeader
        headingId="top-subjects-heading"
        eyebrow="Top Subjects"
        title="Popular Learning Tracks"
        description="Browse tuitions across core academic subjects, programming, and test preparation."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SUBJECTS.map((subject) => (
          <SubjectCard key={subject.id} subject={subject} />
        ))}
      </div>
    </HomeSection>
  );
}
