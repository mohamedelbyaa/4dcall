import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

// Links from emails carry a token: it must not reach another site or a search engine.
export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

/** Pages before signing in: no sidebar and no header of the app. */
export default async function AuthLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return children;
}
