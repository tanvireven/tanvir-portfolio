import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { SectionHeader } from "@/components/shared/section-header";
import { siteConfig } from "@/config/site";
import { getPublicSiteProfile } from "@/features/settings/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach out to Md Tanvir Hossain regarding software engineering roles, web & database systems, automation, or technical collaborations.",
  path: "/contact",
});

export default async function ContactPage() {
  const profile = await getPublicSiteProfile();
  const publicEmail = profile?.public_email ?? siteConfig.publicEmail;
  const socialLinks = profile?.social_links ?? siteConfig.links;

  const socials = [
    { label: "GitHub", href: socialLinks.github },
    { label: "LinkedIn", href: socialLinks.linkedin },
    { label: "Twitter / X", href: socialLinks.twitter },
    { label: "TNVCore", href: socialLinks.tnvcore },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <EditorialContainer as="section" className="py-14 md:py-20">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <SectionHeader
        index="06"
        label="COMMUNICATION"
        title="Get in Touch"
        description="Messages submitted here are validated server-side and stored securely in the portfolio inbox."
        className="mb-10"
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="border border-border-subtle bg-bg-secondary p-6 sm:p-8 lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="border border-border-subtle bg-bg-secondary p-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Direct Channels
            </p>
            <div className="mt-5 space-y-4 text-sm">
              {publicEmail ? (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-accent-lime" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] uppercase text-text-secondary">
                      Public Email
                    </p>
                    <a
                      href={`mailto:${publicEmail}`}
                      className="text-text-primary hover:text-accent-lime hover:underline"
                    >
                      {publicEmail}
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-accent-lime" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[11px] uppercase text-text-secondary">Location</p>
                  <p className="text-text-primary">{profile?.location ?? "Bangladesh"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-border-subtle bg-surface-elevated p-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
              Social Profiles
            </p>
            <ul className="mt-4 divide-y divide-border-subtle font-mono text-xs">
              {socials.map((item) => (
                <li key={item.label} className="py-3 first:pt-0 last:pb-0">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between text-text-secondary transition-colors hover:text-accent-lime"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </EditorialContainer>
  );
}