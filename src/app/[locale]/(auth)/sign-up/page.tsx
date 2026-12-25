import { setRequestLocale } from "next-intl/server";
import { SignUp } from "@/features/onboarding-home";

// Create an account. Not linked from sign-in: the first customers are invited (docs/07_mvp_scope.md).
export default async function SignUpRoute({ params }: PageProps<"/[locale]/sign-up">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SignUp />;
}
