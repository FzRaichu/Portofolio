import { InboxView } from "@/components/inbox-view";
import { getMessages } from "@/lib/messages";
import { requireOwnerPage } from "@/lib/owner-access";

export default async function InboxPage() {
  await requireOwnerPage();

  const messages = await getMessages();

  return (
    <div className="mx-auto min-h-svh max-w-2xl px-6 py-16">
      <InboxView initialMessages={messages} />
    </div>
  );
}
