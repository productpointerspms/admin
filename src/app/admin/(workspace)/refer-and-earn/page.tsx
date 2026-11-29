import { ReferAndEarn } from "@/components/admin/ReferAndEarn";

export const metadata = { title: "Refer & Earn" };
export const dynamic = "force-dynamic";

export default function ReferralPage() {
  let partnerSignupUrl: string | undefined;
  try {
    const url = new URL("/refer-and-earn/join", process.env.WEB_APP_BASE_URL);
    if (url.protocol === "https:" || url.protocol === "http:") partnerSignupUrl = url.href;
  } catch {
    // Keep the dashboard available when the public website URL has not been configured.
  }
  return <ReferAndEarn partnerSignupUrl={partnerSignupUrl} />;
}
