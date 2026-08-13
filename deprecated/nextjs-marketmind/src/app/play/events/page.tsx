import { redirect } from "next/navigation";

/** Free edition: historical events play is paid-only. */
export default function EventsPlayPage() {
  redirect("/play/endless");
}
