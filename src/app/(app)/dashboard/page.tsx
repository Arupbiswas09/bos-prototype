import { redirect } from "next/navigation";

/** The breadcrumb links every ancestor segment, so `/dashboard` has to resolve
 *  to something. Daily Pulse is the default landing view. */
export default function Page() {
  redirect("/dashboard/pulse");
}
