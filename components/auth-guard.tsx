"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth.store";
import { usePathname, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

const PUBLIC_ROUTES = ["/login", "/register"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitialized, restoreSession } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (isInitialized) {
      const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

      if (!isAuthenticated && !isPublicRoute) {
        router.replace("/login");
      } else if (isAuthenticated && isPublicRoute) {
        router.replace("/");
      }
    }
  }, [isInitialized, isAuthenticated, pathname, router]);

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  // Show loading skeleton until initial session restoration finishes to avoid flash of content
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-10 w-full bg-slate-900" />
          <Skeleton className="h-40 w-full bg-slate-900" />
          <Skeleton className="h-10 w-3/4 bg-slate-900" />
        </div>
      </div>
    );
  }

  // If trying to access protected route while unauthenticated, return null while redirect happens
  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  return <>{children}</>;
}
