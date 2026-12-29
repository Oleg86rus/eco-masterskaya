import { banyaCardExcerpt, stripBanyaMarkup } from "@/shared/lib/banya-description";

export { banyaCardExcerpt, stripBanyaMarkup };

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-text">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function BanyaDescription({ text }: { text?: string }) {
  const blocks = (text || "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (!blocks.length) return null;

  return (
    <div className="space-y-4 text-text-secondary leading-relaxed break-words">
      {blocks.map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        const isList = lines.length > 0 && lines.every((line) => /^[•\-]\s+/.test(line));

        if (isList) {
          return (
            <ul key={index} className="space-y-2">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="flex gap-2">
                  <span className="text-primary shrink-0">•</span>
                  <span>{renderInline(line.replace(/^[•\-]\s+/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }

        const accentOnly =
          lines.length === 1 &&
          lines[0].startsWith("**") &&
          lines[0].endsWith("**") &&
          lines[0].slice(2, -2).indexOf("**") === -1;

        if (accentOnly) {
          return (
            <p key={index} className="text-base sm:text-lg font-semibold text-text">
              {lines[0].slice(2, -2)}
            </p>
          );
        }

        const isFootnote =
          index === blocks.length - 1 &&
          lines[0]?.startsWith("При приемлемых условиях");

        return (
          <p
            key={index}
            className={
              isFootnote
                ? "text-sm text-text-secondary/90 border-t border-border pt-4"
                : undefined
            }
          >
            {isFootnote ? <span className="text-primary">* </span> : null}
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {renderInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
