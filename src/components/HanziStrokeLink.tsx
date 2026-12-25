import { isHanziChar, strokeOrderUrl } from '@/lib/stroke-order';

export function HanziStrokeLink({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {Array.from(text).map((ch, idx) =>
        isHanziChar(ch) ? (
          <a
            key={`${ch}-${idx}`}
            href={strokeOrderUrl(ch)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Xem nét chữ "${ch}" trên strokeorder.com (mở tab mới)`}
            title={`Xem thứ tự nét "${ch}" trên strokeorder.com (mở tab mới)`}
            className="hanzi-stroke-link focus-visible:underline focus-visible:outline-none"
          >
            {ch}
          </a>
        ) : (
          <span key={`${ch}-${idx}`}>{ch}</span>
        ),
      )}
    </span>
  );
}
