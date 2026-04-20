import { redirect } from "next/navigation";

import { ListingForm } from "@/components/ListingForm";
import { fetchCategories, meApi } from "@/lib/api";

/** "Create listing" page. Requires auth; redirects to /login otherwise. */
export default async function NewListingPage() {
  const user = await meApi();
  if (!user) redirect("/login");

  const categories = await fetchCategories();

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Post a listing</h1>
        <p className="text-sm text-muted">
          Snap a photo, set a price, and reach neighbors nearby.
        </p>
      </header>
      <ListingForm categories={categories} mode="create" />
    </div>
  );
}
