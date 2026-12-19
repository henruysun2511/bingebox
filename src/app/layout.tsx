import { AuthInit } from "@/components/provider/AuthInit";
import QueryProvider from "@/components/provider/QueryClient";
import { SETTING_QUERY_KEY } from "@/queries/useSettingQuery";
import { SettingService } from "@/services/setting.service";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { cache } from "react";
import { Toaster } from "sonner";
import "./globals.css";


const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font",
});

const getSettings = cache(async () => {
  const res = await SettingService.getSettings();
  return res.data.data;
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export async function generateMetadata(): Promise<Metadata> {
  let settings: Awaited<ReturnType<typeof getSettings>> | undefined;
  try {
    settings = await getSettings();
  } catch {
    // Keep the complete default metadata when the settings service is unavailable.
  }
  const title = settings?.metaTitle || "BingeBox Cinema";
  const description = settings?.metaDescription || "Kh?m ph? phim, l?ch chi?u v? ??t v? xem phim tr?c tuy?n c?ng BingeBox.";
  const icon = settings?.logo || "/icon.png";
  return {
    ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
    title: { default: title, template: "%s | BingeBox" },
    description,
    applicationName: "BingeBox",
    icons: { icon, apple: settings?.logo || "/apple-touch-icon.png" },
    openGraph: { type: "website", locale: "vi_VN", siteName: "BingeBox", title, description, images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "BingeBox Cinema" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/social-card.png"] },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: SETTING_QUERY_KEY,
    queryFn: getSettings,
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={montserrat.variable}>
        <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false}>
          <QueryProvider>
            <HydrationBoundary state={dehydratedState}>
              <AuthInit />
              {children}
              <Toaster position="top-right" richColors />
            </HydrationBoundary>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
