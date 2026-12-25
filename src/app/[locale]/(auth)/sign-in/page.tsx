import { setRequestLocale } from "next-intl/server";
import { AuthFrame, SignInForm } from "@/features/onboarding-home";

// 1.1 Sign in.
export default async function SignInRoute({ params }: PageProps<"/[locale]/sign-in">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AuthFrame>
      <SignInForm />
    </AuthFrame>
  );
}
