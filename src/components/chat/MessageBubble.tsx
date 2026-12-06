export function MessageBubble({ role, text }: { role: "agent" | "user"; text: string }) {
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p
        className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
          mine ? "bg-orange-500 text-white" : "bg-orange-50 text-gray-900"
        }`}
      >
        {text}
      </p>
    </div>
  );
}