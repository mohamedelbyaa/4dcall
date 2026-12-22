"use client";

import { useTranslations } from "next-intl";
import { ArrowRight2 } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { useContact } from "../hooks/use-contact";
import { useListHref } from "../hooks/use-list-href";
import type { ContactProfileData } from "../services/get-contacts";

/** Header breadcrumb of the profile: "Contacts › name". Contacts goes back to the list as it was. */
export function ContactCrumbs({ data }: { data: ContactProfileData }) {
  const t = useTranslations("Contacts");
  const contact = useContact(data);
  const listHref = useListHref();
  return (
    <>
      <Link
        href={listHref}
        className="shrink-0 rounded-sm text-text-muted outline-none hover:text-text-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {t("title")}
      </Link>
      {contact && data.access.view && (
        <>
          <ArrowRight2 className="size-3.5 shrink-0 text-text-subtle rtl:rotate-180" />
          <span aria-current="page" className="truncate font-medium text-text-strong">
            <bdi>{contact.name}</bdi>
          </span>
        </>
      )}
    </>
  );
}
