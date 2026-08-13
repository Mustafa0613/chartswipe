import { redirect } from "next/navigation";

/** Free edition: practice hub → endless play. */
export default function PracticePage() {
  redirect("/play/endless");
}
