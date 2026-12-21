import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { AuthSetupNotice } from "@/app/auth-setup-notice";
import { hasClerkConfiguration } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  if (!hasClerkConfiguration()) return <AuthSetupNotice />;

  return (
    <main className="auth-page">
      <Suspense fallback={<p>Loading account registration...</p>}>
        <SignUp
          path="/sign-up"
          signInUrl="/sign-in"
          forceRedirectUrl="/"
          appearance={{
            options: {
              logoImageUrl: "/romeo-brand.png",
              logoLinkUrl: "/",
            },
          }}
        />
      </Suspense>
    </main>
  );
}
