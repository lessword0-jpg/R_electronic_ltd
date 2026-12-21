import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { AuthSetupNotice } from "@/app/auth-setup-notice";
import { hasClerkConfiguration } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  if (!hasClerkConfiguration()) return <AuthSetupNotice />;

  return (
    <main className="auth-page">
      <Suspense fallback={<p>Loading sign-in...</p>}>
        <SignIn
          path="/sign-in"
          signUpUrl="/sign-up"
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
