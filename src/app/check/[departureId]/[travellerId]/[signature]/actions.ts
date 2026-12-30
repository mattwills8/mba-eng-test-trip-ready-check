"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import type { TravellerLink } from "@/links";
import { getServices } from "@/services";

export async function saveAnswers(link: TravellerLink, form: FormData) {
  // `link` comes back from the browser, so `save` checks its signature again.
  const result = await getServices().tripCheck.save(link, Object.fromEntries(form));
  const page = `/check/${link.departureId}/${link.travellerId}/${link.signature}`;

  switch (result) {
    case "saved":
      // Otherwise the back button shows the old answers, and saving those undoes this update.
      revalidatePath(page);
      // A new URL for each save takes people back to the top, where their next steps are.
      redirect(`${page}?saved=${Date.now()}`);
    case "incomplete":
      redirect(`${page}?incomplete=yes`);
    case "trip_started":
      redirect(page);
    case "bad_link":
      notFound();
  }
}
