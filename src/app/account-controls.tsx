"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";

type AccountControlsProps = {
  accountLabel: string;
  adminLabel: string;
};

const clerkClientConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

function SignInLink({ accountLabel }: Pick<AccountControlsProps, "accountLabel">) {
  return (
    <Link className="icon-button login-button" href="/sign-in" aria-label={accountLabel}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.7-3.4 3.2-5 7-5s6.3 1.6 7 5" />
      </svg>
      <span>{accountLabel}</span>
    </Link>
  );
}

function ConfiguredAccountControls({
  accountLabel,
  adminLabel,
}: AccountControlsProps) {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded) {
    return <span className="account-loading" aria-hidden="true" />;
  }
  if (!isSignedIn) return <SignInLink accountLabel={accountLabel} />;

  return (
    <div className="account-controls">
      {user.publicMetadata.role === "admin" && (
        <a className="admin-dashboard-link" href="/admin">
          {adminLabel}
        </a>
      )}
      <UserButton />
    </div>
  );
}

export function AccountControls(props: AccountControlsProps) {
  return clerkClientConfigured ? (
    <ConfiguredAccountControls {...props} />
  ) : (
    <SignInLink accountLabel={props.accountLabel} />
  );
}
