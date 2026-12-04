"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { signUp } from "@/lib/auth-client";

type SignUpRole = "student" | "tutor";

interface SignUpFormValues {
  name: string;
  email: string;
  password: string;
  role: SignUpRole;
}

type SignUpField = keyof SignUpFormValues;
type SignUpErrors = Partial<Record<SignUpField, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialValues: SignUpFormValues = {
  name: "",
  email: "",
  password: "",
  role: "student",
};

function validateSignUp(values: SignUpFormValues): SignUpErrors {
  const errors: SignUpErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (!name) {
    errors.name = "Full name is required.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (values.role !== "student" && values.role !== "tutor") {
    errors.role = "Please select a valid role.";
  }

  return errors;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return "Something went wrong. Please try again.";
}

export function SignUpForm() {
  const router = useRouter();
  const [values, setValues] = useState<SignUpFormValues>(initialValues);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setField = <K extends SignUpField>(field: K, value: SignUpFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateSignUp(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // Defensive client-side guard; backend is authoritative.
    if (values.role !== "student" && values.role !== "tutor") {
      toast.error("Invalid role selected.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });

      if (error) {
        toast.error(error.message || "Unable to create your account.");
        return;
      }

      toast.success("Account created successfully. Welcome to MentorLagbe!");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label
          htmlFor="name"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Full Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={values.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="Enter your full name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {errors.name && (
          <p id="name-error" className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={values.email}
          onChange={(e) => setField("email", e.target.value)}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {errors.email && (
          <p id="email-error" className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={values.password}
            onChange={(e) => setField("password", e.target.value)}
            placeholder="At least 8 characters"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
            className="h-11 w-full rounded-lg border border-input bg-background px-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {!errors.password && (
          <p id="password-hint" className="mt-1.5 text-xs text-muted-foreground">
            Use at least 8 characters.
          </p>
        )}
        {errors.password && (
          <p id="password-error" className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.password}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-foreground">
          I am joining as
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
              values.role === "student"
                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                : "border-border bg-background hover:bg-muted/50"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="student"
              checked={values.role === "student"}
              onChange={() => setField("role", "student")}
              className="mt-0.5 h-4 w-4 border-input text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span>
              <span className="block text-sm font-medium text-foreground">Student</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Find tutors & apply
              </span>
            </span>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
              values.role === "tutor"
                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                : "border-border bg-background hover:bg-muted/50"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="tutor"
              checked={values.role === "tutor"}
              onChange={() => setField("role", "tutor")}
              className="mt-0.5 h-4 w-4 border-input text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span>
              <span className="block text-sm font-medium text-foreground">Tutor</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Post tuitions & teach
              </span>
            </span>
          </label>
        </div>
        {errors.role && (
          <p className="mt-1.5 text-sm text-destructive" role="alert">
            {errors.role}
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            Creating account...
          </>
        ) : (
          "Create account"
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Public registration is available for students and tutors only.
      </p>
    </form>
  );
}
