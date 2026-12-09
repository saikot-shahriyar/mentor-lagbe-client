"use client";

import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { BookmarksProvider } from "@/hooks/use-bookmarks";

interface ProvidersProps {
  children: ReactNode;
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <Toaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        duration: 4000,
      }}
    />
  );
}

/**
 * Centralized client-side providers for the application.
 * Includes theme management and global notifications.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <BookmarksProvider>
        {children}
        <ThemedToaster />
      </BookmarksProvider>
    </ThemeProvider>
  );
}
