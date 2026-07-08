export default function SerpPreview({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  const titleTooLong = title.length > 60;
  const descTooLong = description.length > 160;

  return (
    <div className="border border-hairline rounded-lg p-4 bg-white">
      <p className="font-mono text-[11px] uppercase tracking-wide text-ink-soft mb-3">
        Google preview
      </p>
      <div className="font-sans">
        <p className="text-[13px] text-[#202124]">{url}</p>
        <p className="text-[#1a0dab] text-lg leading-snug mt-0.5 truncate" style={{ fontFamily: "arial,sans-serif" }}>
          {title || "Untitled post"}
        </p>
        <p className="text-[#4d5156] text-sm mt-1 line-clamp-2" style={{ fontFamily: "arial,sans-serif" }}>
          {description || "No meta description set yet."}
        </p>
      </div>
      <div className="mt-3 flex gap-4 font-mono text-[11px]">
        <span className={titleTooLong ? "text-signal-poor" : "text-ink-soft"}>
          Title: {title.length}/60
        </span>
        <span className={descTooLong ? "text-signal-poor" : "text-ink-soft"}>
          Description: {description.length}/160
        </span>
      </div>
    </div>
  );
}
