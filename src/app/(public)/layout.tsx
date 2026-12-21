import { MotionProvider } from "@/components/animations/motion-wrappers";
import { PageTransition } from "@/components/animations/page-transition";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PublicInteractions } from "@/components/layout/public-interactions";
import { siteConfig } from "@/config/site";
import { getPublicSiteProfile, getSiteSettingsMap } from "@/features/settings/queries";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, settings] = await Promise.all([
    getPublicSiteProfile(),
    getSiteSettingsMap(),
  ]);

  const footerNote =
    typeof settings.footer?.note === "string" ? settings.footer.note : undefined;

  return (
    <MotionProvider>
      <PublicInteractions />
      <div className="flex min-h-screen flex-col">
        <Header brandName={profile?.display_name ?? siteConfig.name} />
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer profile={profile} footerNote={footerNote} />
      </div>
    </MotionProvider>
  );
}