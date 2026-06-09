import { getPendingReviews } from "@/lib/admin/data";
import { ReviewModerationList } from "@/components/admin/ReviewModerationList";

export default async function ReviewsPage() {
  const pending = await getPendingReviews();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">Review moderation</h1>
      <p className="mb-6 text-sm text-gray-500">
        Approve to publish on the storefront, or delete to discard.
      </p>
      <ReviewModerationList reviews={pending} />
    </div>
  );
}
