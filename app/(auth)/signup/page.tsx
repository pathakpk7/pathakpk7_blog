import { Suspense } from "react";
import { SpatialAuthView } from "@/components/auth/SpatialAuthView";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-muted-foreground">
          Loading...
        </div>
      }
    >
      <SpatialAuthView initialMode="signup" />
    </Suspense>
  );
}
