import Link from "next/link";
import { SignOutButton } from "./SignOutButton";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 sm:px-8">
      <Link href="/" className="font-semibold">
        YouTube英語学習
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/" className="text-neutral-600 hover:text-neutral-900">
          ホーム
        </Link>
        <Link
          href="/records"
          className="text-neutral-600 hover:text-neutral-900"
        >
          学習記録
        </Link>
        <SignOutButton />
      </nav>
    </header>
  );
}
