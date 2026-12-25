import { setRequestLocale } from "next-intl/server";
import {
  AuthFrame,
  ExpiredReset,
  isResetTokenValid,
  ResetPasswordForm,
} from "@/features/onboarding-home";

// Set a new password: opened from the email of 1.2.
export default async function ResetPasswordRoute({
  params,
}: PageProps<"/[locale]/reset-password/[token]">) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  const valid = await isResetTokenValid(token);
  return <AuthFrame>{valid ? <ResetPasswordForm token={token} /> : <ExpiredReset />}</AuthFrame>;
}
