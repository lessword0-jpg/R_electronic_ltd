import Image from "next/image";
import Link from "next/link";

export function AuthSetupNotice() {
  return (
    <main className="auth-page">
      <section className="auth-setup-notice">
        <div className="auth-setup-logo">
          <Image
            src="/romeo-brand.png"
            alt="Romeo Electronic Ltd"
            width={132}
            height={132}
          />
        </div>
        <p className="eyebrow">Account access</p>
        <h1>Sorry, customer accounts are still under development.</h1>
        <p>
          You can still browse the storefront while we prepare account access.
        </p>
        <Link className="button button-primary" href="/">
          Return to the storefront
        </Link>
      </section>
    </main>
  );
}
