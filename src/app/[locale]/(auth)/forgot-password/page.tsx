import { setRequestLocale } from "next-intl/server";
import { AuthFrame, ForgotPasswordForm } from "@/features/onboarding-home";

// 1.2 Forgot password.
export default async function ForgotPasswordRoute({
  params,
}: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AuthFrame>
      <ForgotPasswordForm />
    </AuthFrame>
  );
}
