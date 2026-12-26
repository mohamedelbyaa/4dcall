import { useTranslations } from "next-intl";
import { AppHeader } from "@/components/layout/app-header";
import { AdminHomeSkeleton } from "@/features/onboarding-home";

export default function HomeLoading() {
  const nav = useTranslations("Nav");
  return (
    <>
      <AppHeader section={nav("home")} />
      <main className="px-6 pt-10 pb-24">
        <AdminHomeSkeleton />
      </main>
    </>
  );
}
