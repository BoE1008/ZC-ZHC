import { Tag } from "antd";
import type { ReactNode } from "react";

/**
 * 状态文案 → antd Tag 颜色
 * 覆盖「项目状态」与「审核状态」全部取值，同一列内各状态颜色互不相同；
 * 未在表中的状态回退为 default（灰色）
 */
const STATE_TAG_COLORS: Record<string, string> = {
  // 通用（项目状态 / 审核状态 均可能出现）
  待复核: "cyan",
  已退回: "red",
  // 项目状态（project 模块）
  未完结: "processing",
  待完结审批: "#F19BB3", // 指定粉色
  已完结: "green",
  // 审核状态（invoicing / payment 模块）
  未提交: "default",
  待业务审批: "#F19BB3", // 指定粉色
  待领导审批: "orange",
  待总经理审批: "orange", // paymentLD 使用：与「待领导审批」同级，文案不同
  待财务审批: "purple",
  审批通过: "green",
};

/**
 * 状态对应的文字色（hex）。
 * 供「项目状态」列等场景按本页审批环节给文字着色使用
 * （如 projectFH/projectYW/projectCW 中「未完结(N)」括号内的 N），
 * 取值与 STATE_TAG_COLORS 中同状态标签的主色保持一致。
 */
export const STATE_TEXT_COLORS: Record<string, string> = {
  待复核: "#13c2c2", // antd cyan 主色
  待业务审批: "#F19BB3", // 指定粉色
  待财务审批: "#722ed1", // antd purple 主色
};

/**
 * 待完结审批 / 待业务审批 使用用户指定粉色 #F19BB3；
 * antd 对自定义色标签自动配白字，柔和粉底上白字观感最协调
 */

interface StateTagProps {
  /** 状态文案（record.state） */
  text?: string | null;
  /** 覆盖内容（如项目状态需追加 waitApproveNum），缺省显示 text */
  children?: ReactNode;
  /** 追加到 Tag 上的 className */
  className?: string;
}

/** 已告警过的状态（同一状态只提示一次，避免刷屏） */
const warnedStates = new Set<string>();

export default function StateTag({ text, children, className }: StateTagProps) {
  if (
    text &&
    !STATE_TAG_COLORS[text] &&
    process.env.NODE_ENV !== "production" &&
    !warnedStates.has(text)
  ) {
    warnedStates.add(text);
    console.warn(`[StateTag] 状态「${text}」未配置颜色，已回退为灰色，请补充映射`);
  }
  const color = (text && STATE_TAG_COLORS[text]) || "default";
  return (
    <Tag color={color} className={className} style={{ marginInlineEnd: 0 }}>
      {children ?? text ?? "-"}
    </Tag>
  );
}
