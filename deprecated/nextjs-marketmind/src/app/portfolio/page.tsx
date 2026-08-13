import { redirect } from "next/navigation";

/** Free edition: portfolio competition is paid-only. */
export default function PortfolioPage() {
  redirect("/");
}
