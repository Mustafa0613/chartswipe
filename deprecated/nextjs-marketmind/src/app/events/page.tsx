import { redirect } from "next/navigation";

/** Free edition: events archive is paid-only. */
export default function EventsPage() {
  redirect("/");
}
