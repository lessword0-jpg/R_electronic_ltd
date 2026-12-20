import Link from "next/link";

export function AuthSetupNotice() {
  return (
    <main className="auth-page">
      <section className="auth-setup-notice">
        <p className="eyebrow">Account access</p>
        <h1>Sign-in is not configured yet</h1>
        <p>
          The storefront is available, but customer accounts need Clerk environment
          variables. Follow the setup steps in the README.
        </p>
        <Link className="button button-primary" href="/">
          Return to the storefront
        </Link>
      </section>
    </main>
  );
}
