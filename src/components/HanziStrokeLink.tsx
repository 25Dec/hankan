import { isHanziChar, kanjiStrokeOrderUrl, strokeOrderUrl } from '@/lib/stroke-order';

export function HanziStrokeLink({
  text,
  lang = 'zh',
  className,
}: {
  text: string;
  lang?: 'zh' | 'ja';
  className?: string;
}) {
  const isJa = lang === 'ja';
  return (
    <span className={className}>
      {Array.from(text).map((ch, idx) =>
        isHanziChar(ch) ? (
          <a
            key={`${ch}-${idx}`}
            href={isJa ? kanjiStrokeOrderUrl(ch) : strokeOrderUrl(ch)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              isJa
                ? `Xem nét chữ Kanji "${ch}" trên jisho.org (mở tab mới)`
                : `Xem nét chữ "${ch}" trên strokeorder.com (mở tab mới)`
            }
            title={
              isJa
                ? `Xem thứ tự nét Kanji "${ch}" trên jisho.org (mở tab mới)`
                : `Xem thứ tự nét "${ch}" trên strokeorder.com (mở tab mới)`
            }
            className="hanzi-stroke-link inline-flex min-w-[24px] justify-center focus-visible:underline focus-visible:outline-none"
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
