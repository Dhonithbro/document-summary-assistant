export function KeywordChips({ keywords }: { keywords: string[] }) {
  if (keywords.length === 0) {
    return <p className="text-sm text-muted-foreground">No standout keywords found.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword) => (
        <span
          key={keyword}
          className="glass-inset rounded-full px-3.5 py-1.5 font-mono text-xs text-foreground"
        >
          {keyword}
        </span>
      ))}
    </div>
  );
}
