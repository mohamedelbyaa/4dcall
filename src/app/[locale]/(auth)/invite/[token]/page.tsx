import { setRequestLocale } from "next-intl/server";
import { AcceptInviteForm, AuthFrame, ExpiredInvite, getInvite } from "@/features/onboarding-home";

// 1.3 Accept invite: opened from the invite email (17.2).
export default async function InviteRoute({ params }: PageProps<"/[locale]/invite/[token]">) {
  const { locale, token } = await params;
  setRequestLocale(locale);
  const invite = await getInvite(token);
  return (
    <AuthFrame>
      {invite ? <AcceptInviteForm token={token} invite={invite} /> : <ExpiredInvite />}
    </AuthFrame>
  );
}
