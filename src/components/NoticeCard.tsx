import Link from "next/link";

interface Props {
  title: string;
  value: number | string | undefined;
  href?: string;
  onClick?: () => void;
  /** 点击后关闭弹框回调（href 模式触发） */
  onClose?: () => void;
  /** 业务类型色：复核绿 / 业务审核粉 / 退回橙 / 财务、领导朱红 */
  accent?: string;
}

/** accent → 业务色浅底（数值徽章底色），与配色一一对应 */
const BADGE_TINT: Record<string, string> = {
  "#198348": "#d6e9de", // 复核绿
  "#F19BB3": "#fcedf1", // 业务审核粉
  "#fa8c16": "#feead5", // 退回橙
  "#fa541c": "#fee0d6", // 财务、领导朱红
};

/** 通知铃铛统计卡（数值徽章）：左侧业务色浅底数字方块 + 右侧标题 */
const NoticeCard = ({
  title,
  value,
  href,
  onClick,
  onClose,
  accent = "#198348",
}: Props) => {
  const content = (
    <div
      className="
        group relative px-2 py-1.5 w-[104px] rounded-lg overflow-hidden cursor-pointer
        bg-white border border-gray-300
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-md hover:border-transparent
      "
    >
      <div className="flex items-center gap-1.5">
        {/* 数值徽章：业务色浅底方块 + 实色数字，一眼扫数量 */}
        <span
          className="flex-none min-w-[26px] h-[26px] rounded-md flex items-center justify-center text-[15px] font-bold transition-transform duration-300 group-hover:scale-105"
          style={{
            backgroundColor: BADGE_TINT[accent] ?? "#e5e7eb",
            border: `2px solid ${accent}`,
            color: accent,
          }}
        >
          {value ?? 0}
        </span>
        {/* 标题：右侧，min-h 固定两行高度，保证所有卡片等高、尺寸一致 */}
        <span className="min-h-[26px] flex items-center text-[11px] leading-[1.35] text-gray-500 whitespace-pre-line">
          {title.match(/.{1,4}/g)?.join("\n") ?? title}
        </span>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClose} className="no-underline">
        {content}
      </Link>
    );
  }
  return (
    <div onClick={onClick} className="cursor-pointer">
      {content}
    </div>
  );
};

export default NoticeCard;
