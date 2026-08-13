import { redirect } from "next/navigation";

/** Free edition: portfolio history is paid-only. */
export default function PortfolioHistoryPage() {
  redirect("/");
}
