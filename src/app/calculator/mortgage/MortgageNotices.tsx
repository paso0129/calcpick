import LiveAnnouncer from '@/components/calculator/LiveAnnouncer';
import Notice from '@/components/calculator/Notice';

/** Visible notices plus an always-mounted live region with the same text. */
export default function MortgageNotices({ messages }: { messages: readonly string[] }) {
  return (
    <>
      <LiveAnnouncer kind="status" messages={messages} />
      {messages.map((message) => <Notice key={message} kind="status">{message}</Notice>)}
    </>
  );
}
