interface SectionWatermarkProps {
  watermark?: string;
  title: string;
}

export function SectionWatermark({ title }: SectionWatermarkProps) {
  return (
    <div className="mb-5">
      <h1 className="text-xl sm:text-2xl font-extrabold text-brand-blue font-exo leading-snug">
        {title}
      </h1>
    </div>
  );
}
