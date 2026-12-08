interface SectionWatermarkProps {
  watermark: string;
  title: string;
}

export function SectionWatermark({ watermark, title }: SectionWatermarkProps) {
  return (
    <div className="relative flex flex-col justify-center items-center my-7 mb-6 text-center w-full overflow-hidden py-2">
      <span className="absolute left-0 right-0 z-0 uppercase font-extrabold text-[#f3f3f3] leading-none whitespace-nowrap overflow-hidden text-ellipsis text-[28px] min-[375px]:text-[36px] md:text-[52px] lg:text-[72px] select-none pointer-events-none font-exo">
        {watermark}
      </span>
      <h2 className="relative z-10 font-bold text-[#292626] mb-0 text-[19px] md:text-[23px] lg:text-[27px] leading-[1.4]">
        {title}
      </h2>
    </div>
  );
}
