import { Modal } from "antd";
import { memo, useRef, useMemo, useEffect, useState, FC } from "react";
import * as echarts from "echarts";
import { getProjectsApproveList } from "@/restApi/project";
import { group } from "radash";
import { formatNumber } from "@/utils";

const StaticModal: FC<{ open: boolean; onCancel: () => void }> = ({
  open,
  onCancel,
}) => {
  const typeChartRef = useRef(null);
  const productChartRef = useRef(null);
  const brandChartRef = useRef(null);
  // 经营分析区（新增，不影响上方三张分类饼图）
  const stateChartRef = useRef(null);
  const lineChartRef = useRef(null);
  const groupChartRef = useRef(null);
  const trendChartRef = useRef(null);
  const customerChartRef = useRef(null);
  const topProfitChartRef = useRef(null);
  const rateBucketChartRef = useRef(null);
  const scatterChartRef = useRef(null);
  const salesmanChartRef = useRef(null);
  const gaugeChartRef = useRef(null);
  const typeIncomeChartRef = useRef(null);
  const productIncomeChartRef = useRef(null);
  const brandIncomeChartRef = useRef(null);
  const monthlyCountChartRef = useRef(null);
  const stateAmountChartRef = useRef(null);
  const heatChartRef = useRef(null);
  const groupRadarChartRef = useRef(null);
  const trainFreqChartRef = useRef(null);
  const serviceDistChartRef = useRef(null);

  const [data, setData] = useState([]);

  useEffect(() => {
    (async () => {
      const data = await getProjectsApproveList(1, 1000, "", "", "1");
      setData(data?.entity.data);
    })();
  }, []);

  const typeChartOption = useMemo(() => {
    return {
      title: { text: "按产品分类统计", left: "center", top: "0" },
      tooltip: {
        trigger: "item",
        formatter: "{a} <br/>{b}: {c} ({d}%)",
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "产品分类",
          type: "pie",
          radius: "58%",
          center: ["50%", "45%"],
          data: Object.entries(
            group(data, (item) => (item as any).typeName ?? "未填写"),
          ).map((i) => ({
            name: i[0],
            value: (i[1] as any[]).length,
          })),
          // 1/4 宽度下外部标签会互相遮挡，改为图例 + 悬停读数
          itemStyle: {
            normal: {
              label: { show: false },
              labelLine: { show: false },
            },
          },
        },
      ],
    };
  }, [data]);

  const productChartOption = useMemo(() => {
    return {
      title: { text: "按货物分类统计", left: "center", top: "0" },
      tooltip: {
        trigger: "item",
        formatter: "{a} <br/>{b}: {c} ({d}%)",
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "货物分类",
          type: "pie",
          radius: "58%",
          center: ["50%", "45%"],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          data: Object.entries(
            group(data, (item) => (item as any).productName ?? "未填写"),
          ).map((i) => ({
            name: i[0],
            value: (i[1] as any[]).length,
          })),
          // 1/4 宽度下外部标签会互相遮挡，改为图例 + 悬停读数
          itemStyle: {
            normal: {
              label: { show: false },
              labelLine: { show: false },
            },
          },
        },
      ],
    };
  }, [data]);

  const brandChartOption = useMemo(() => {
    return {
      title: { text: "按品牌分类统计", left: "center", top: "0" },
      tooltip: {
        trigger: "item",
        formatter: "{a} <br/>{b}: {c} ({d}%)",
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "品牌分类",
          type: "pie",
          radius: "58%",
          center: ["50%", "45%"],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          data: Object.entries(
            group(data, (item) => (item as any).brandName ?? "未填写"),
          ).map((i) => ({
            name: i[0],
            value: (i[1] as any[]).length,
          })),
          // 1/4 宽度下外部标签会互相遮挡，改为图例 + 悬停读数
          itemStyle: {
            normal: {
              label: { show: false },
              labelLine: { show: false },
            },
          },
        },
      ],
    };
  }, [data]);

  // ===== 经营分析（复用同一份 data，纯前端聚合，不改上方三张饼图） =====
  const analysis = useMemo(() => {
    const rows: any[] = data ?? [];
    const sum = (key: string) =>
      rows.reduce((acc, r) => acc + (Number(r?.[key]) || 0), 0);
    const income = sum("proIncome");
    const profit = sum("profit");
    const statusDist = Object.entries(
      group(rows, (item: any) => item.state ?? "未知"),
    ).map((i) => ({ name: i[0], value: (i[1] as any[]).length }));
    // 按业务条线收入占比
    const lineIncome = Object.entries(
      group(rows, (item: any) => item.businessLine ?? "未填写"),
    )
      .map((i) => ({
        name: i[0],
        value:
          Math.round(
            (i[1] as any[]).reduce(
              (acc, r) => acc + (Number(r?.proIncome) || 0),
              0,
            ) * 100,
          ) / 100,
      }))
      .sort((a, b) => b.value - a.value);
    // 各业务组 收入 vs 成本
    const groupCompare = Object.entries(
      group(rows, (item: any) => item.businessGroup ?? "未填写"),
    )
      .map((i) => {
        const list = i[1] as any[];
        return {
          name: i[0],
          income:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.proIncome) || 0), 0) *
                100,
            ) / 100,
          cost:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.proCost) || 0), 0) * 100,
            ) / 100,
          profit:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.profit) || 0), 0) * 100,
            ) / 100,
          count: list.length,
        };
      })
      .sort((a, b) => b.income - a.income);
    // 月度收入与利润趋势（按发运日期的年-月分组）
    const monthly = Object.entries(
      group(
        rows.filter((item: any) => String(item?.projectDate ?? "").length >= 7),
        (item: any) => String(item.projectDate).slice(0, 7),
      ),
    )
      .map((i) => {
        const list = i[1] as any[];
        return {
          month: i[0],
          count: list.length,
          income:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.proIncome) || 0), 0) *
                100,
            ) / 100,
          profit:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.profit) || 0), 0) * 100,
            ) / 100,
        };
      })
      .sort((a, b) => (a.month < b.month ? -1 : 1));
    // 客户收入 Top10
    const customerIncome = Object.entries(
      group(rows, (item: any) => item.customName ?? "未填写"),
    )
      .map((i) => ({
        name: i[0],
        value:
          Math.round(
            (i[1] as any[]).reduce(
              (acc, r) => acc + (Number(r?.proIncome) || 0),
              0,
            ) * 100,
          ) / 100,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
    // 利润 Top10：只取利润字段有值的行（null/""/undefined 视为未填）
    const withProfit = rows.filter(
      (r) => r?.profit !== null && r?.profit !== undefined && r?.profit !== "",
    );
    const topProfit = withProfit
      .sort((a, b) => (Number(b.profit) || 0) - (Number(a.profit) || 0))
      .slice(0, 10)
      .map((r: any) => ({
        name: `${r?.name ?? "-"}（${r?.projectNum ?? "-"}）`,
        value: Math.round((Number(r.profit) || 0) * 100) / 100,
      }));
    // 利润率分布（按收入>0 的项目分桶，风险视图）
    const rateOf = (r: any) => {
      const inc = Number(r?.proIncome) || 0;
      return inc > 0 ? ((Number(r?.profit) || 0) / inc) * 100 : null;
    };
    const rateBuckets = [
      { name: "亏损(<0%)", min: -Infinity, max: 0, color: "#A32D2D" },
      { name: "预警(0~2%)", min: 0, max: 2, color: "#BA7517" },
      { name: "一般(2~5%)", min: 2, max: 5, color: "#EF9F27" },
      { name: "良好(5~10%)", min: 5, max: 10, color: "#5DCAA5" },
      { name: "优秀(10~20%)", min: 10, max: 20, color: "#1D9E75" },
      { name: "卓越(≥20%)", min: 20, max: Infinity, color: "#198348" },
    ].map((b) => ({
      name: b.name,
      color: b.color,
      value: rows.filter((r) => {
        const rate = rateOf(r);
        return rate !== null && rate >= b.min && rate < b.max;
      }).length,
    }));
    // 收入 × 利润率 散点（亏损红 / 预警橙 / 正常绿）
    const scatterPoints = rows
      .map((r: any) => {
        const rate = rateOf(r);
        if (rate === null) return null;
        const color = rate < 0 ? "#A32D2D" : rate < 2 ? "#BA7517" : "#198348";
        return {
          name: `${r?.name ?? "-"}（${r?.projectNum ?? "-"}）`,
          value: [
            Math.round((Number(r?.proIncome) || 0) * 100) / 100,
            Math.round(rate * 100) / 100,
          ],
          itemStyle: { color },
        };
      })
      .filter(Boolean);
    // 业务员（操作人）业绩 Top10
    const salesmanTop = Object.entries(
      group(rows, (item: any) => item.userName ?? "未填写"),
    )
      .map((i) => {
        const list = i[1] as any[];
        return {
          name: i[0],
          income:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.proIncome) || 0), 0) *
                100,
            ) / 100,
          profit:
            Math.round(
              list.reduce((acc, r) => acc + (Number(r?.profit) || 0), 0) * 100,
            ) / 100,
        };
      })
      .sort((a, b) => b.income - a.income)
      .slice(0, 10);
    // 通用：按字段分组累计收入 TopN（金额维度，与数量饼图互补）
    const r2 = (v: number) => Math.round(v * 100) / 100;
    const topByIncome = (keyFn: (r: any) => string) =>
      Object.entries(group(rows, keyFn))
        .map((i) => ({
          name: i[0],
          value: r2(
            (i[1] as any[]).reduce(
              (acc, r) => acc + (Number(r?.proIncome) || 0),
              0,
            ),
          ),
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    const typeIncome = topByIncome((r: any) => r.typeName ?? "未填写");
    const productIncome = topByIncome((r: any) => r.productName ?? "未填写");
    const brandIncome = topByIncome((r: any) => r.brandName ?? "未填写");
    // 各状态收入与利润贡献
    const stateAmount = Object.entries(
      group(rows, (item: any) => item.state ?? "未知"),
    )
      .map((i) => {
        const list = i[1] as any[];
        return {
          name: i[0],
          income: r2(
            list.reduce((acc, r) => acc + (Number(r?.proIncome) || 0), 0),
          ),
          profit: r2(
            list.reduce((acc, r) => acc + (Number(r?.profit) || 0), 0),
          ),
        };
      })
      .sort((a, b) => b.income - a.income);
    // 业务条线 × 月度收入热力图（条线取收入前 8）
    const heatLines = lineIncome.slice(0, 8).map((l) => l.name);
    const heatMonths = monthly.map((m) => m.month);
    const heatCell = new Map<string, number>();
    rows.forEach((r: any) => {
      const line = r?.businessLine ?? "未填写";
      const m = String(r?.projectDate ?? "").slice(0, 7);
      if (!heatLines.includes(line) || !heatMonths.includes(m)) return;
      const k = `${m}|${line}`;
      heatCell.set(k, (heatCell.get(k) || 0) + (Number(r?.proIncome) || 0));
    });
    const heatData: [number, number, number][] = [];
    let heatMax = 0;
    heatMonths.forEach((m, x) =>
      heatLines.forEach((l, y) => {
        const v = r2(heatCell.get(`${m}|${l}`) || 0);
        heatData.push([x, y, v]);
        if (v > heatMax) heatMax = v;
      }),
    );
    // 业务组综合雷达（Top5，五维归一化由 max 控制）
    const radarGroups = groupCompare.slice(0, 5).map((g) => ({
      ...g,
      avgRate: g.income ? r2((g.profit / g.income) * 100) : 0,
    }));
    const maxOf = (k: "income" | "cost" | "profit" | "count" | "avgRate") =>
      Math.max(1, ...radarGroups.map((g: any) => Number(g[k]) || 0));
    const minOf = (k: "income" | "cost" | "profit" | "count" | "avgRate") =>
      Math.min(0, ...radarGroups.map((g: any) => Number(g[k]) || 0));
    const groupRadar = {
      indicators: [
        {
          name: "收入",
          max: Math.ceil(maxOf("income") * 1.15),
          min: Math.floor(minOf("income") * 1.15),
        },
        {
          name: "成本",
          max: Math.ceil(maxOf("cost") * 1.15),
          min: Math.floor(minOf("cost") * 1.15),
        },
        {
          name: "利润",
          max: Math.ceil(maxOf("profit") * 1.15),
          min: Math.floor(minOf("profit") * 1.15),
        },
        {
          name: "项目数",
          max: Math.ceil(maxOf("count") * 1.15),
          min: Math.floor(minOf("count") * 1.15),
        },
        {
          name: "平均利润率%",
          max: Math.ceil(maxOf("avgRate") * 1.15),
          min: Math.floor(minOf("avgRate") * 1.15),
        },
      ],
      series: radarGroups.map((g) => ({
        name: g.name,
        value: [g.income, g.cost, g.profit, g.count, g.avgRate],
      })),
    };
    // 运力（班列号/船名）使用频次 Top10（按项目数）
    const trainFreq = Object.entries(
      group(rows, (item: any) => item.trainNumName ?? "未填写"),
    )
      .map((i) => ({ name: i[0], value: (i[1] as any[]).length }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
    // 服务内容分布（按项目数）
    const serviceDist = Object.entries(
      group(rows, (item: any) => item.serviceName ?? "未填写"),
    )
      .map((i) => ({ name: i[0], value: (i[1] as any[]).length }))
      .sort((a, b) => b.value - a.value);
    return {
      count: rows.length,
      income,
      cost: sum("proCost"),
      profit,
      deductProfit: sum("deductProfit"),
      avgRate: income ? Math.round((profit / income) * 10000) / 100 : 0,
      statusDist,
      lineIncome,
      groupCompare,
      monthly,
      customerIncome,
      topProfit,
      rateBuckets,
      scatterPoints,
      salesmanTop,
      typeIncome,
      productIncome,
      brandIncome,
      stateAmount,
      heat: {
        months: heatMonths,
        lines: heatLines,
        data: heatData,
        max: heatMax,
      },
      groupRadar,
      trainFreq,
      serviceDist,
    };
  }, [data]);

  // 统一色板（以系统主色 #198348 为基）
  const PALETTE = [
    "#198348",
    "#378ADD",
    "#EF9F27",
    "#7F77DD",
    "#D4537E",
    "#5DCAA5",
    "#BA7517",
    "#1D9E75",
    "#85B7EB",
    "#888780",
    "#F0997B",
    "#B4B2A9",
  ];
  const titleStyle = {
    text: "",
    left: "center",
    top: "8",
    textStyle: { fontSize: 14, fontWeight: 500 as const, color: "#374151" },
  };
  const withTitle = (text: string, extra: any) => ({
    ...extra,
    title: { ...titleStyle, text },
    color: PALETTE,
  });
  // 金额类 tooltip：统一 formatNumber
  const amountTooltip = {
    trigger: "item" as const,
    formatter: (p: any) =>
      `${p.name}<br/>${p.seriesName}: ${formatNumber(Number(p.value))}`,
  };
  // 横向收入 Top 榜通用 option（金额）
  const rankBarOption = (title: string, items: any[], color?: string) => {
    const list = [...items].reverse();
    return withTitle(title, {
      tooltip: amountTooltip,
      grid: { left: 110, right: 60, top: 48, bottom: 20 },
      xAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      yAxis: {
        type: "category",
        data: list.map((i) => i.name),
        axisLabel: { width: 90, overflow: "truncate" },
      },
      series: [
        {
          name: "收入",
          type: "bar",
          data: list.map((i) => i.value),
          barMaxWidth: 18,
          itemStyle: { color: color || "#378ADD", borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            formatter: (p: any) => formatNumber(Number(p.value)),
          },
        },
      ],
    });
  };

  const stateChartOption = useMemo(() => {
    return withTitle("按项目状态分布", {
      tooltip: {
        trigger: "item" as const,
        formatter: (p: any) => `${p.name}: ${p.value} 个（${p.percent}%）`,
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "项目状态",
          type: "pie",
          radius: ["38%", "62%"],
          center: ["50%", "48%"],
          data: analysis.statusDist,
          label: { formatter: "{b}: {c}" },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.3)",
            },
          },
        },
      ],
    });
  }, [analysis]);

  const lineChartOption = useMemo(() => {
    return withTitle("按业务条线收入占比", {
      tooltip: {
        trigger: "item" as const,
        formatter: (p: any) =>
          `${p.name}<br/>收入: ${formatNumber(Number(p.value))}（${p.percent}%）`,
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "业务条线",
          type: "pie",
          radius: ["38%", "62%"],
          center: ["50%", "48%"],
          data: analysis.lineIncome,
          label: { formatter: "{b}" },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.3)",
            },
          },
        },
      ],
    });
  }, [analysis]);

  const groupChartOption = useMemo(() => {
    return withTitle("各业务组收入与成本对比", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>` +
          ps
            .map(
              (p) =>
                `${p.marker}${p.seriesName}: ${formatNumber(Number(p.value))}`,
            )
            .join("<br/>"),
      },
      legend: { bottom: "0" },
      grid: { left: 90, right: 30, top: 48, bottom: 44 },
      xAxis: {
        type: "category",
        data: analysis.groupCompare.map((g) => g.name),
      },
      yAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      series: [
        {
          name: "收入",
          type: "bar",
          data: analysis.groupCompare.map((g) => g.income),
          itemStyle: { borderRadius: [4, 4, 0, 0] },
        },
        {
          name: "成本",
          type: "bar",
          data: analysis.groupCompare.map((g) => g.cost),
          itemStyle: { borderRadius: [4, 4, 0, 0] },
        },
      ],
    });
  }, [analysis]);

  const trendChartOption = useMemo(() => {
    return withTitle("月度收入与利润趋势（按发运日期）", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>` +
          ps
            .map(
              (p) =>
                `${p.marker}${p.seriesName}: ${formatNumber(Number(p.value))}`,
            )
            .join("<br/>"),
      },
      legend: { bottom: "0" },
      grid: { left: 90, right: 40, top: 48, bottom: 44 },
      xAxis: { type: "category", data: analysis.monthly.map((m) => m.month) },
      yAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      series: [
        {
          name: "收入",
          type: "line",
          smooth: true,
          data: analysis.monthly.map((m) => m.income),
          lineStyle: { width: 2.5 },
          areaStyle: { opacity: 0.08 },
        },
        {
          name: "利润",
          type: "line",
          smooth: true,
          data: analysis.monthly.map((m) => m.profit),
          lineStyle: { width: 2.5 },
        },
      ],
    });
  }, [analysis]);

  const customerChartOption = useMemo(() => {
    // 横向条形：y 轴类别自下而上排列，反转让最大值在最上方
    const items = [...analysis.customerIncome].reverse();
    return withTitle("客户收入 Top10", {
      tooltip: amountTooltip,
      grid: { left: 110, right: 60, top: 48, bottom: 20 },
      xAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      yAxis: {
        type: "category",
        data: items.map((i) => i.name),
        axisLabel: { width: 90, overflow: "truncate" },
      },
      series: [
        {
          name: "收入",
          type: "bar",
          data: items.map((i) => i.value),
          barMaxWidth: 18,
          itemStyle: { borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            formatter: (p: any) => formatNumber(Number(p.value)),
          },
        },
      ],
    });
  }, [analysis]);

  const topProfitChartOption = useMemo(() => {
    // 横向条形：y 轴类别自下而上排列，反转让最大值在最上方
    const items = [...analysis.topProfit].reverse();
    return withTitle("利润 Top10 项目", {
      tooltip: amountTooltip,
      grid: { left: 200, right: 80, top: 48, bottom: 20 },
      xAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      yAxis: {
        type: "category",
        data: items.map((i) => i.name),
        axisLabel: { width: 180, overflow: "truncate" },
      },
      series: [
        {
          name: "利润",
          type: "bar",
          data: items.map((i) => i.value),
          barMaxWidth: 18,
          itemStyle: { color: "#198348", borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            formatter: (p: any) => formatNumber(Number(p.value)),
          },
        },
      ],
    });
  }, [analysis]);

  // 利润率分布（风险视图：分桶柱状，桶色即风险色）
  const rateBucketChartOption = useMemo(() => {
    return withTitle("项目利润率分布", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>项目数: ${ps[0]?.value ?? 0} 个`,
      },
      grid: { left: 50, right: 30, top: 48, bottom: 44 },
      xAxis: {
        type: "category",
        data: analysis.rateBuckets.map((b) => b.name),
        axisLabel: { interval: 0, rotate: 24 },
      },
      yAxis: { type: "value", minInterval: 1 },
      series: [
        {
          name: "项目数",
          type: "bar",
          barMaxWidth: 34,
          data: analysis.rateBuckets.map((b) => ({
            value: b.value,
            itemStyle: { color: b.color, borderRadius: [4, 4, 0, 0] },
          })),
          label: { show: true, position: "top" },
        },
      ],
    });
  }, [analysis]);

  // 收入 × 利润率 散点（红=亏损，橙=低利润预警）
  const scatterChartOption = useMemo(() => {
    return withTitle("项目收入 × 利润率（亏损预警视图）", {
      tooltip: {
        trigger: "item" as const,
        formatter: (p: any) =>
          `${p.name}<br/>收入: ${formatNumber(Number(p.value?.[0] ?? 0))}<br/>利润率: ${p.value?.[1] ?? 0}%`,
      },
      grid: { left: 90, right: 40, top: 48, bottom: 44 },
      xAxis: {
        type: "value",
        name: "收入",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      yAxis: {
        type: "value",
        name: "利润率(%)",
        axisLabel: { formatter: "{value}%" },
      },
      series: [
        {
          name: "项目",
          type: "scatter",
          symbolSize: 11,
          data: analysis.scatterPoints,
          itemStyle: { opacity: 0.75 },
        },
      ],
    });
  }, [analysis]);

  // 业务员（操作人）业绩 Top10：收入 + 利润
  const salesmanChartOption = useMemo(() => {
    // 横向条形：反转使最大值在最上方
    const items = [...analysis.salesmanTop].reverse();
    return withTitle("业务员收入与利润 Top10", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>` +
          ps
            .map(
              (p) =>
                `${p.marker}${p.seriesName}: ${formatNumber(Number(p.value))}`,
            )
            .join("<br/>"),
      },
      legend: { bottom: "0" },
      grid: { left: 110, right: 60, top: 48, bottom: 44 },
      xAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      yAxis: {
        type: "category",
        data: items.map((i) => i.name),
        axisLabel: { width: 90, overflow: "truncate" },
      },
      series: [
        {
          name: "收入",
          type: "bar",
          data: items.map((i) => i.income),
          barMaxWidth: 14,
          itemStyle: { borderRadius: [0, 4, 4, 0] },
        },
        {
          name: "利润",
          type: "bar",
          data: items.map((i) => i.profit),
          barMaxWidth: 14,
          itemStyle: { color: "#5DCAA5", borderRadius: [0, 4, 4, 0] },
        },
      ],
    });
  }, [analysis]);

  // 平均利润率仪表盘
  const gaugeChartOption = useMemo(() => {
    const rate = analysis.avgRate;
    return withTitle("整体平均利润率", {
      series: [
        {
          name: "平均利润率",
          type: "gauge",
          center: ["50%", "58%"],
          radius: "88%",
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 25,
          splitNumber: 5,
          progress: { show: true, width: 14, roundCap: true },
          axisLine: {
            lineStyle: {
              width: 14,
              color: [
                [0.08, "#A32D2D"],
                [0.2, "#BA7517"],
                [0.48, "#5DCAA5"],
                [1, "#198348"],
              ],
            },
          },
          pointer: { length: "60%", width: 5 },
          axisTick: { show: false },
          splitLine: { length: 8, distance: -22 },
          axisLabel: { distance: -32, fontSize: 10, color: "#9CA3AF" },
          detail: {
            valueAnimation: true,
            formatter: "{value}%",
            fontSize: 26,
            fontWeight: 500,
            color: "#198348",
            offsetCenter: [0, "68%"],
          },
          data: [{ value: rate, name: "" }],
        },
      ],
    });
  }, [analysis]);

  // 业务品种 / 货物 / 品牌 收入 Top10（金额维度）
  const typeIncomeChartOption = useMemo(
    () => rankBarOption("业务品种收入 Top10", analysis.typeIncome, "#198348"),
    [analysis],
  );
  const productIncomeChartOption = useMemo(
    () => rankBarOption("货物收入 Top10", analysis.productIncome, "#378ADD"),
    [analysis],
  );
  const brandIncomeChartOption = useMemo(
    () => rankBarOption("品牌收入 Top10", analysis.brandIncome, "#7F77DD"),
    [analysis],
  );

  // 月度项目数（发运节奏）
  const monthlyCountChartOption = useMemo(() => {
    return withTitle("月度项目数（发运节奏）", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>项目数: ${ps[0]?.value ?? 0} 个`,
      },
      grid: { left: 50, right: 30, top: 48, bottom: 44 },
      xAxis: {
        type: "category",
        data: analysis.monthly.map((m) => m.month),
        axisLabel: { interval: 0, rotate: 30 },
      },
      yAxis: { type: "value", minInterval: 1 },
      series: [
        {
          name: "项目数",
          type: "bar",
          barMaxWidth: 22,
          data: analysis.monthly.map((m) => m.count),
          itemStyle: { color: "#5DCAA5", borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: "top" },
        },
      ],
    });
  }, [analysis]);

  // 各状态收入与利润贡献
  const stateAmountChartOption = useMemo(() => {
    return withTitle("各项目状态金额贡献", {
      tooltip: {
        trigger: "axis" as const,
        formatter: (ps: any[]) =>
          `${ps[0]?.name ?? ""}<br/>` +
          ps
            .map(
              (p) =>
                `${p.marker}${p.seriesName}: ${formatNumber(Number(p.value))}`,
            )
            .join("<br/>"),
      },
      legend: { bottom: "0" },
      grid: { left: 100, right: 40, top: 48, bottom: 44 },
      xAxis: {
        type: "category",
        data: analysis.stateAmount.map((s) => s.name),
      },
      yAxis: {
        type: "value",
        axisLabel: { formatter: (v: number) => formatNumber(v) },
      },
      series: [
        {
          name: "收入",
          type: "bar",
          barMaxWidth: 30,
          data: analysis.stateAmount.map((s) => s.income),
          itemStyle: { borderRadius: [4, 4, 0, 0] },
        },
        {
          name: "利润",
          type: "bar",
          barMaxWidth: 30,
          data: analysis.stateAmount.map((s) => s.profit),
          itemStyle: { color: "#5DCAA5", borderRadius: [4, 4, 0, 0] },
        },
      ],
    });
  }, [analysis]);

  // 业务条线 × 月度收入热力图
  const heatChartOption = useMemo(() => {
    return withTitle("业务条线 × 月度收入热力图", {
      tooltip: {
        position: "top",
        formatter: (p: any) =>
          `${analysis.heat.lines[p.value?.[1]]} · ${analysis.heat.months[p.value?.[0]]}<br/>收入: ${formatNumber(Number(p.value?.[2] ?? 0))}`,
      },
      grid: { left: 110, right: 30, top: 48, bottom: 70 },
      xAxis: {
        type: "category",
        data: analysis.heat.months,
        splitArea: { show: true },
        axisLabel: { rotate: 30 },
      },
      yAxis: {
        type: "category",
        data: analysis.heat.lines,
        splitArea: { show: true },
        axisLabel: { width: 90, overflow: "truncate" },
      },
      visualMap: {
        min: 0,
        max: analysis.heat.max || 1,
        calculable: true,
        orient: "horizontal",
        left: "center",
        bottom: "0",
        itemWidth: 12,
        inRange: { color: ["#EAF3DE", "#97C459", "#3B6D11"] },
      },
      series: [
        {
          name: "收入",
          type: "heatmap",
          data: analysis.heat.data,
        },
      ],
    });
  }, [analysis]);

  // 业务组综合雷达（Top5）
  const groupRadarChartOption = useMemo(() => {
    return withTitle("业务组综合对比（Top5）", {
      tooltip: { trigger: "item" as const },
      legend: { bottom: "0", type: "scroll" },
      radar: {
        indicator: analysis.groupRadar.indicators,
        center: ["50%", "48%"],
        radius: "58%",
        axisName: { color: "#6B7280", fontSize: 11 },
        splitArea: { areaStyle: { color: ["#fff", "#F9FAFB"] } },
      },
      series: [
        {
          name: "业务组",
          type: "radar",
          data: analysis.groupRadar.series.map((s) => ({
            name: s.name,
            value: s.value,
            areaStyle: { opacity: 0.12 },
            lineStyle: { width: 2 },
            symbolSize: 4,
          })),
        },
      ],
    });
  }, [analysis]);

  // 运力（班列号/船名）使用频次 Top10（按项目数）
  const trainFreqChartOption = useMemo(() => {
    const items = [...analysis.trainFreq].reverse();
    return withTitle("运力使用频次 Top10（班列号/船名）", {
      tooltip: {
        trigger: "item" as const,
        formatter: (p: any) => `${p.name}<br/>项目数: ${p.value} 个`,
      },
      grid: { left: 140, right: 60, top: 48, bottom: 20 },
      xAxis: { type: "value", minInterval: 1 },
      yAxis: {
        type: "category",
        data: items.map((i) => i.name),
        axisLabel: { width: 120, overflow: "truncate" },
      },
      series: [
        {
          name: "项目数",
          type: "bar",
          data: items.map((i) => i.value),
          barMaxWidth: 18,
          itemStyle: { color: "#EF9F27", borderRadius: [0, 4, 4, 0] },
          label: { show: true, position: "right" },
        },
      ],
    });
  }, [analysis]);

  // 服务内容分布（按项目数）
  const serviceDistChartOption = useMemo(() => {
    return withTitle("服务内容分布", {
      tooltip: {
        trigger: "item" as const,
        formatter: (p: any) => `${p.name}: ${p.value} 个（${p.percent}%）`,
      },
      legend: { bottom: "0", type: "scroll" },
      series: [
        {
          name: "服务内容",
          type: "pie",
          radius: ["40%", "62%"],
          center: ["50%", "45%"],
          data: analysis.serviceDist,
          // 1/4 宽度下外部标签会互相遮挡，改为图例 + 悬停读数
          label: { show: false },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.3)",
            },
          },
        },
      ],
    });
  }, [analysis]);

  useEffect(() => {
    const charts = [
      { ref: typeChartRef, option: typeChartOption },
      { ref: productChartRef, option: productChartOption },
      { ref: brandChartRef, option: brandChartOption },
      { ref: stateChartRef, option: stateChartOption },
      { ref: lineChartRef, option: lineChartOption },
      { ref: groupChartRef, option: groupChartOption },
      { ref: trendChartRef, option: trendChartOption },
      { ref: customerChartRef, option: customerChartOption },
      { ref: topProfitChartRef, option: topProfitChartOption },
      { ref: rateBucketChartRef, option: rateBucketChartOption },
      { ref: scatterChartRef, option: scatterChartOption },
      { ref: salesmanChartRef, option: salesmanChartOption },
      { ref: gaugeChartRef, option: gaugeChartOption },
      { ref: typeIncomeChartRef, option: typeIncomeChartOption },
      { ref: productIncomeChartRef, option: productIncomeChartOption },
      { ref: brandIncomeChartRef, option: brandIncomeChartOption },
      { ref: monthlyCountChartRef, option: monthlyCountChartOption },
      { ref: stateAmountChartRef, option: stateAmountChartOption },
      { ref: heatChartRef, option: heatChartOption },
      { ref: groupRadarChartRef, option: groupRadarChartOption },
      { ref: trainFreqChartRef, option: trainFreqChartOption },
      { ref: serviceDistChartRef, option: serviceDistChartOption },
    ]
      .filter((c) => c.ref.current)
      .map((c) => {
        const chart = echarts.init(c.ref.current);
        chart.setOption(c.option);
        return chart;
      });

    return () => {
      charts.forEach((chart) => chart.dispose());
    };
  }, [
    typeChartOption,
    productChartOption,
    brandChartOption,
    stateChartOption,
    lineChartOption,
    groupChartOption,
    trendChartOption,
    customerChartOption,
    topProfitChartOption,
    rateBucketChartOption,
    scatterChartOption,
    salesmanChartOption,
    gaugeChartOption,
    typeIncomeChartOption,
    productIncomeChartOption,
    brandIncomeChartOption,
    monthlyCountChartOption,
    stateAmountChartOption,
    heatChartOption,
    groupRadarChartOption,
    trainFreqChartOption,
    serviceDistChartOption,
  ]);

  return (
    <Modal
      title={"近1000个项目业务分类数据"}
      open={open}
      onCancel={onCancel}
      footer={null}
      style={{
        minWidth: "90%",
        height: "90%",
      }}
      styles={{ body: { maxHeight: "72vh", overflowY: "auto" } }}
    >
      {/* ===== 业务分类与经营分析 ===== */}
      <div className="w-full mt-6 mb-2 rounded-xl bg-gray-50 border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm font-bold text-gray-800">
            <div className="w-1 h-4 bg-[#198348] rounded mr-2 flex-shrink-0" />
            经营分析
          </div>
          <div className="text-xs text-gray-400">
            统计口径：近 1000 个项目（业务审核可见范围）
          </div>
        </div>

        {/* 统计卡 */}
        <div className="w-full grid grid-cols-6 gap-3 mb-4">
          {[
            {
              label: "项目总数",
              value: String(analysis.count),
              unit: "个",
              color: "#378ADD",
            },
            {
              label: "收入合计",
              value: formatNumber(analysis.income),
              unit: "",
              color: "#198348",
            },
            {
              label: "成本合计",
              value: formatNumber(analysis.cost),
              unit: "",
              color: "#EF9F27",
            },
            {
              label: "利润合计",
              value: formatNumber(analysis.profit),
              unit: "",
              color: "#1D9E75",
            },
            {
              label: "扣除后利润",
              value: formatNumber(analysis.deductProfit),
              unit: "",
              color: "#7F77DD",
            },
            {
              label: "平均利润率",
              value: `${analysis.avgRate}`,
              unit: "%",
              color: "#D4537E",
            },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-lg border border-gray-100 px-3 py-3 shadow-sm"
            >
              <div className="flex items-center text-xs text-gray-500 mb-1">
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5 flex-shrink-0"
                  style={{ backgroundColor: card.color }}
                />
                {card.label}
              </div>
              <div
                className="text-xl font-medium tabular-nums leading-6 truncate"
                style={{ color: card.color }}
                title={card.value}
              >
                {card.value}
                {card.unit && (
                  <span className="text-xs text-gray-400 ml-0.5 font-normal">
                    {card.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 图表：第一行 业务分类（产品/货物/品牌/服务内容） */}
        <div className="w-full grid grid-cols-4 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={typeChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={productChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={brandChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={serviceDistChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第二行 状态/条线/业务组 */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={stateChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={lineChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={groupChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第二行 趋势(2/3) + 客户Top10(1/3) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1 col-span-2">
            <div
              ref={trendChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={customerChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第三行 利润Top10 通栏 */}
        <div className="w-full bg-white rounded-lg border border-gray-100 shadow-sm p-1 mb-3">
          <div
            ref={topProfitChartRef}
            style={{ width: "100%", height: "340px" }}
          />
        </div>

        {/* 图表：第四行 利润率分布(1/3) + 收入×利润率散点(2/3) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={rateBucketChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1 col-span-2">
            <div
              ref={scatterChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第五行 业务员Top10(2/3) + 平均利润率仪表盘(1/3) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1 col-span-2">
            <div
              ref={salesmanChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={gaugeChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第六行 品种/货物/品牌 收入Top10 */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={typeIncomeChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={productIncomeChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={brandIncomeChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第七行 月度项目数(1/3) + 各状态金额贡献(2/3) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={monthlyCountChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1 col-span-2">
            <div
              ref={stateAmountChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第八行 条线×月度热力图(2/3) + 业务组雷达(1/3) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-3">
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1 col-span-2">
            <div
              ref={heatChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-1">
            <div
              ref={groupRadarChartRef}
              style={{ width: "100%", height: "340px" }}
            />
          </div>
        </div>

        {/* 图表：第九行 运力频次Top10 通栏 */}
        <div className="w-full bg-white rounded-lg border border-gray-100 shadow-sm p-1">
          <div
            ref={trainFreqChartRef}
            style={{ width: "100%", height: "340px" }}
          />
        </div>
      </div>
    </Modal>
  );
};

export default memo(StaticModal);
