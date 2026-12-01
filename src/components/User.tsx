import { useRouter } from "next/router";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import clsx from "clsx";
import {
  BellRing,
  Boombox,
  Building2,
  ChevronDown,
  Female,
  Iphone,
  Key,
  Logout3,
  Mailbox,
  Male,
  Personalcard,
  Profile,
  UserId,
  UserSquare,
} from "reicon-react";
import { logout } from "@/restApi/user";
import { getDeptList } from "@/restApi/dept";
import { Modal, Form, Input, message, Badge, Col, Row } from "antd";
import { updatePassword } from "@/restApi/user";
import { sm2 } from "sm-crypto";
import { SM_PUBLIC_KEY } from "@/utils/const";
import { getBadge } from "@/restApi/menu";
import { useClickAway } from "ahooks";
import NoticeCard from "./NoticeCard";
import {
  clearAuth,
  consumeFirstEnterFx,
  getUserInfo,
  getUsername,
} from "@/utils/auth";

// 未读数滚轮：数字增加时逐位翻转（旧值上滚出、新值下滚入）。
// 位数变化（9→10）时不滚，直接替换，避免角标宽度突变。
// 喇叭声波：一组同心圆弧定向波束——圆心在声源（viewBox 原点 = 屏幕中心），
// 6 道弧半径逐道递增、张角相同（彼此平行、严格同心）；整组再由 CSS 沿铃铛方向平移推进，
// 所以视觉上是「同心弧朝右上角涌过去」，而不是在中心原地膨胀。
// ⛔ 方向烘进几何：centerRad=atan2(dy,dx) 指向右上铃铛（SVG y 向下，与 cos/sin 同坐标系），
//   每道弧只覆盖 centerRad±HALF 的窄扇区（喇叭波束），⛔ 不用 CSS rotate（filter/viewBox 会偏）。
const makeSoundWaves = (dx: number, dy: number) => {
  const centerRad = Math.atan2(dy, dx);
  const HALF = (30 * Math.PI) / 180; // 定向波束：约 60°，比宽扇面更像朝铃铛吹的喇叭
  const steps = 72;
  const radii = [54, 92, 130, 168, 206, 244]; // 6 道同心弧，等间距 38px
  return radii.map((R) => {
    const pts: string[] = [];
    for (let s = 0; s <= steps; s++) {
      const ang = centerRad - HALF + (2 * HALF * s) / steps;
      pts.push(
        `${(Math.cos(ang) * R).toFixed(1)},${(Math.sin(ang) * R).toFixed(1)}`,
      );
    }
    return `M${pts.join(" L")}`;
  });
};

const DigitRoll = ({
  prev,
  value,
  dir,
}: {
  prev: number;
  value: number;
  dir?: "up" | "down";
}) => {
  const a = String(prev);
  const b = String(value);
  if (a.length !== b.length) return <>{b}</>;
  const down = dir === "down";
  return (
    <span className="zc-roll">
      {b.split("").map((d, i) => (
        <span className="zc-roll-col" key={`${i}-${b}`}>
          <span className={clsx("zc-roll-track", down && "zc-roll-reverse")}>
            {down ? (
              <>
                <i>{d}</i>
                <i>{a[i]}</i>
              </>
            ) : (
              <>
                <i>{a[i]}</i>
                <i>{d}</i>
              </>
            )}
          </span>
        </span>
      ))}
    </span>
  );
};

// 特效合流窗口：同一轮数据抖动（切回可见时「补放后台攒的增量」与「补拉回来的新增」
// 常前后脚到达）在 400ms 内到达的多次播放请求合并成一次，
// 否则会先滚 3→5、200ms 后再滚 5→7，看着像卡了一下重放一遍。
const FX_MERGE_MS = 400;

// 中心铃铛飘回右上角的时刻：zc-center-bell 78% × 1800ms = 1404ms。
// 在此之前右上角铃铛整体隐藏（铃铛本体正在中心演出）；到点后瞬时恢复，接手终值。
const BELL_NUM_ARRIVE_MS = 1404;

// 光点飞抵右上角铃铛并收尾的时刻: zc-sound-spark 1280ms + 60ms delay。
// 新增消息时, 角标数字要等光点抵达这一刻才推进到新值(用户要求「数字增加在光点到达之后」),
// 之前的声波飞行期间角标保持旧值不动。
const SPARK_ARRIVE_MS = 1340;

// 动效模式：center = 登录首屏铃铛居中演出（保持既有方案）；
// inline = 运行期新增消息，铃铛留在右上角做数字翻页 + 中心涟漪归于右上铃铛
type FxMode = "center" | "inline";

// 页面是否可见：后台标签页里 rAF 与 CSS 动画都会被浏览器挂起，特效只在可见时播，
// 数据照常更新（见 pendingFxRef / lastSeenRef）
const isPageVisible = () =>
  typeof document !== "undefined" && document.visibilityState === "visible";

// SSR 下退回 useEffect（避免 useLayoutEffect 的服务端警告）；客户端在绘制前同步隐藏角标，
// 杜绝「数字先闪一下再被隐藏」——角标必须等飞入结束才出现。
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// 新密码规则，与原逐字符判定等价：>=6 位、只允许字母/数字/!@#$%&*、且三类都要有。
// 抽到模块级后 Form.Item 里只剩一行 validator 引用
const PWD_MESSAGE =
  "密码不能小于六位，为字母（不区分大小写）、数字、特殊字符（!@#$%&*）的组合！";

const validateNewPassword = (rule: any, value: unknown) => {
  const v = typeof value === "string" ? value : "";
  if (!v.trim()) {
    rule.message = "密码必填！";
    return Promise.reject();
  }
  const ok =
    v.length >= 6 &&
    /^[0-9a-zA-Z!@#$%&*]+$/.test(v) &&
    /[0-9]/.test(v) &&
    /[a-zA-Z]/.test(v) &&
    /[!@#$%&*]/.test(v);
  if (ok) return Promise.resolve();
  rule.message = PWD_MESSAGE;
  return Promise.reject();
};

// 铃铛下拉面板的卡片：外层数组 = 一行（Row gutter 16），内层 = 该行的卡片。
// 原来是每端 9~12 组手写的 <Row><Col><NoticeCard/></Col></Row>，约 110 行
type NoticeItem = {
  field: string; // badges 里的键，值为 0 时整张卡不渲染
  title: string;
  href: string;
  accent: string;
};

// 面板配置
const NOTICE_ROWS: NoticeItem[][] = [
  [
    {
      field: "projectFhNum",
      title: "项目复核",
      href: "/projectFH",
      accent: "#198348",
    },
    {
      field: "projectNum",
      title: "项目业务审核",
      href: "/projectYW",
      accent: "#F19BB3",
    },
    {
      field: "projectThNum",
      title: "项目退回代办数",
      href: "/projectSubmit",
      accent: "#fa8c16",
    },
  ],
  [
    {
      field: "ifhNum",
      title: "开票复核",
      href: "/invoicingYW",
      accent: "#198348",
    },
    {
      field: "iywNum",
      title: "开票业务审核",
      href: "/invoicingYW",
      accent: "#F19BB3",
    },
    {
      field: "icwNum",
      title: "开票财务审核",
      href: "/invoicingCW",
      accent: "#fa541c",
    },
    {
      field: "ithNum",
      title: "开票退回代办数",
      href: "/invoicingSubmit",
      accent: "#fa8c16",
    },
  ],
  [
    {
      field: "pfhNum",
      title: "付款复核",
      href: "/paymentYW",
      accent: "#198348",
    },
    {
      field: "pywNum",
      title: "付款业务审核",
      href: "/paymentYW",
      accent: "#F19BB3",
    },
    {
      field: "pldNum",
      title: "付款领导审核",
      href: "/paymentLD",
      accent: "#fa541c",
    },
    {
      field: "pcwNum",
      title: "付款财务审核",
      href: "/paymentCW",
      accent: "#fa541c",
    },
    {
      field: "pthNum",
      title: "付款退回代办数",
      href: "/paymentSubmit",
      accent: "#fa8c16",
    },
  ],
];

// 个人中心的信息行：字段描述在模块级只建一次，取值推迟到渲染时。
// 原来这 7 组对象连图标元素都写在 Modal 的 JSX 里，每次渲染重建一遍
type ProfileField = {
  label: string;
  icon: (session: any) => JSX.Element;
  value: (session: any, deptName: string) => string | number;
};

const PROFILE_FIELDS: ProfileField[] = [
  {
    label: "用户名",
    icon: () => <UserSquare size={16} />,
    value: (s) => s?.userName || "-",
  },
  {
    label: "登录名",
    icon: () => <UserId size={16} />,
    value: (s) => s?.loginName || "-",
  },
  {
    label: "用户编号",
    icon: () => <Personalcard size={16} />,
    value: (s) => s?.userNum || "-",
  },
  {
    label: "所属部门",
    icon: () => <Building2 size={16} />,
    value: (s, deptName) => deptName || s?.deptName || "-",
  },
  {
    label: "邮箱",
    icon: () => <Mailbox size={16} />,
    value: (s) => s?.email || "-",
  },
  {
    label: "手机",
    icon: () => <Iphone size={16} />,
    value: (s) => s?.mobile || "-",
  },
  {
    label: "性别",
    icon: (s) => (s?.sex === "1" ? <Female size={16} /> : <Male size={16} />),
    value: (s) => (s?.sex === "1" ? "女" : "男"),
  },
];

const User = () => {
  const router = useRouter();
  const [form] = Form.useForm();

  const [hovered, setHovered] = useState(false);

  const [username, setUsername] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [session, setSession] = useState<any>();
  const [passModal, setPassModal] = useState(false);
  const [badges, setBadges] = useState<any>();
  const [noticeModal, setNoticeModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  // 「未读数增加」爆发特效：整组胀起 + 铃铛左右摇 + 三圈涟漪，约 1.2s 自动结束；减少时安静更新
  const [bursting, setBursting] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  // 全局提醒（C 色温 / D 声呐弧 / E 数字滚轮）：fxKey 每变一次即整套重放
  const [fxKey, setFxKey] = useState(0);
  // 当前动效模式：决定中心层是「铃铛居中演出」还是「涟漪归于右上铃铛」
  const [fxMode, setFxMode] = useState<FxMode>("center");
  const [arc, setArc] = useState({ x: 0, y: 0 });
  const [hdrH, setHdrH] = useState(50);
  // 声波弧线随铃铛方向实时生成：dx/dy 与光点用的 --bell-dx/dy 同源（首屏未挂载回退右上角）。
  // typeof 保护是给 SSR：这段只在新消息（fxKey>0，客户端）渲染，但 useMemo 在顶层执行。
  // 铃铛相对视口中心的偏移（首屏未挂载回退右上角），弧线与光点起点同源。
  const bellDxDy = useMemo(
    () => ({
      dx:
        (arc.x > 0
          ? arc.x
          : typeof window !== "undefined"
            ? window.innerWidth - 52
            : 828) -
        (typeof window !== "undefined" ? window.innerWidth / 2 : 400),
      dy:
        (arc.y > 0 ? arc.y : 25) -
        (typeof window !== "undefined" ? window.innerHeight / 2 : 300),
    }),
    [arc.x, arc.y],
  );
  const soundWaves = useMemo(
    () => makeSoundWaves(bellDxDy.dx, bellDxDy.dy),
    [bellDxDy],
  );
  // 光点起点 = 同心弧圆心(SVG viewBox 原点 0,0)，不偏移到任何一道弧上。
  const [roll, setRoll] = useState({
    prev: 0,
    next: 0,
    dir: "up" as "up" | "down",
  });

  const noticeContainerRef = useRef<HTMLDivElement>(null);
  const bellIconRef = useRef<HTMLSpanElement>(null);
  // 登录后首屏特效的延迟定时器：等菜单/表格首屏渲染稳定再放，不至于一进系统就炸
  const firstFxTimerRef = useRef<number | null>(null);
  // 「数据更新」与「特效播放」解耦：后台标签页照常轮询，但特效只在可见时放。
  // pendingFxRef 记「后台攒了尚未播放的增量」，lastSeenRef 记「用户最后真正看到的数字」，
  // 切回可见时从 lastSeenRef 补放到当前值，期间连续多次增加合并成一次。
  const pendingFxRef = useRef(false);
  const lastSeenRef = useRef(0);
  // 最新未读总数：切回可见的处理器只注册一次，靠 ref 取当前值（不进 deps）
  const countRef = useRef(0);
  // 播放合流队列：timer 非空表示已有一笔排队等待落地，from 记这一轮最早的起点。
  // 窗口内再来的请求只把终点往后推，不叠加成第二次播放。
  const fxQueueRef = useRef<{
    timer: number | null;
    from: number;
    mode: FxMode;
  }>({
    timer: null,
    from: 0,
    mode: "inline",
  });

  // 声呐弧圆心是否已量到：0 → N 首帧铃铛才挂载，量不到就先不画，避免弧从 (0,0) 飞出
  const [arcReady, setArcReady] = useState(false);
  // E 滚轮的显示窗口：仅数字减少时翻页用；增加特效由中心数字负责，角标直接接手终值
  const [rolling, setRolling] = useState(false);
  // 右上角真实铃铛是否在场：初始必须隐藏——登录首屏铃铛从中心飞入，抵达前右上角不该出现。
  // 普通刷新时由首帧 layout effect 立即恢复显示（绘制前同步生效，不会闪）；
  // center 演出则等中心铃铛飘回抵达（BELL_NUM_ARRIVE_MS）后再恢复。
  const [bellNumVisible, setBellNumVisible] = useState(false);
  const bellNumTimerRef = useRef<number | null>(null);
  // 角标显示值: 与真实 count 解耦——新增消息时先保持旧值, 等光点抵达铃铛后再推进到新值并翻页。
  // 这样视觉上「光点到达 -> 数字增加」; 减少消息没有光点, 立即同步。
  const [displayCount, setDisplayCount] = useState(0);
  const sparkNumTimerRef = useRef<number | null>(null);
  // 光点抵达右上角铃铛那一刻让铃铛摇一次：与 bursting（仅 center 首屏的整组爆发+三环）解耦，
  // 只摇铃铛本体、不叠 bump/三环。bellSwinging 控制 class，bellSwingKey 变化重挂载以重播动画。
  const [bellSwinging, setBellSwinging] = useState(false);
  const [bellSwingKey, setBellSwingKey] = useState(0);
  const bellSwingTimerRef = useRef<number | null>(null);

  // 真正播放：量位置、置 roll 值、递增 fxKey/burstKey，一次触发驱动全部特效。
  // 外部一律走 requestFx，不要直接调它，否则短时间内的两次更新会各放一遍。
  const fireFx = useCallback((prev: number, next: number, mode: FxMode) => {
    // 放完即代表用户已经「看到」这个数，补放的起点随之推进
    // （requestFx 已提前写过一次，这里是兜底）
    lastSeenRef.current = next;
    const readPos = () => {
      const rect = bellIconRef.current?.getBoundingClientRect();
      const hdr =
        typeof document === "undefined"
          ? null
          : document.querySelector(".ant-layout-header");
      return {
        x: rect ? rect.left + rect.width / 2 : 0,
        y: rect ? rect.top + rect.height / 2 : 0,
        hdrH: hdr ? Math.round(hdr.getBoundingClientRect().height) : 50,
        ok: !!rect,
      };
    };
    // 先就地量一次铃铛圆心与顶栏高度，再 setState，避免声呐弧首帧闪在 (0,0)
    const pos = readPos();
    setArcReady(pos.ok);
    setArc({ x: pos.x, y: pos.y });
    setHdrH(pos.hdrH);
    // 0 → N 时铃铛是这一帧才挂载的，ref 还没接上：下一帧补测一次
    if (!pos.ok) {
      requestAnimationFrame(() => {
        const again = readPos();
        if (!again.ok) return;
        setArcReady(true);
        setArc({ x: again.x, y: again.y });
        setHdrH(again.hdrH);
      });
    }
    setFxMode(mode);
    // center（登录首屏）：铃铛本体正在中心演出，右上角整体让位，飞回抵达才恢复；
    // inline（新增消息）：铃铛留在右上角不让位，靠角标数字翻页反馈，涟漪从中心归于铃铛。
    if (mode === "center") {
      if (bellNumTimerRef.current !== null) {
        window.clearTimeout(bellNumTimerRef.current);
      }
      setBellNumVisible(false);
      bellNumTimerRef.current = window.setTimeout(() => {
        bellNumTimerRef.current = null;
        setDisplayCount(next);
        setBellNumVisible(true);
      }, BELL_NUM_ARRIVE_MS);
    } else {
      // 上一次 center 演出可能还没结束，主动恢复右上角铃铛，让翻页可见
      if (bellNumTimerRef.current !== null) {
        window.clearTimeout(bellNumTimerRef.current);
        bellNumTimerRef.current = null;
      }
      setBellNumVisible(true);
    }
    // prev/next 是触发瞬间锁定的一对值，翻页全程用它们；
    // center：中心铃铛自带终值角标，不翻角标滚轮；inline：右上角角标 prev→next 向上翻页
    setRoll({ prev, next, dir: "up" });
    if (mode === "inline") {
      // 光点抵达前角标保持旧值; 到点后推进显示值并翻页(数字增加发生在光点到达之后)
      if (sparkNumTimerRef.current !== null) {
        window.clearTimeout(sparkNumTimerRef.current);
      }
      sparkNumTimerRef.current = window.setTimeout(() => {
        sparkNumTimerRef.current = null;
        setDisplayCount(next);
        setRolling(true);
        // 光点抵达铃铛：铃铛摇一次（只摇本体，不叠顶栏 bump/三环涟漪）
        if (bellSwingTimerRef.current !== null) {
          window.clearTimeout(bellSwingTimerRef.current);
        }
        setBellSwinging(true);
        setBellSwingKey((k) => k + 1);
        bellSwingTimerRef.current = window.setTimeout(() => {
          bellSwingTimerRef.current = null;
          setBellSwinging(false);
        }, 800);
      }, SPARK_ARRIVE_MS);
    } else {
      // 首屏 center 演出: 中心铃铛自带终值, 角标在 BELL_NUM_ARRIVE_MS 到达时同步;
      // 清掉可能残留的 inline 推进计时器, 避免两套逻辑打架
      if (sparkNumTimerRef.current !== null) {
        window.clearTimeout(sparkNumTimerRef.current);
        sparkNumTimerRef.current = null;
      }
      setRolling(false);
    }
    setFxKey((k) => k + 1);
    // 顶栏铃铛的 bump / 摇动 / 局部三环只在 center（登录）演出里出现；
    // inline（新增消息）铃铛留在右上保持安静，反馈交给角标翻页 + 中心归于铃铛的涟漪，
    // 避免顶栏三圈局部涟漪与中心涟漪两处同时出现
    setBurstKey((k) => k + 1);
    setBursting(mode === "center");
  }, []);

  // 请求播放：把 FX_MERGE_MS 内的多次请求合并成一次（起点取最早、终点取最新）。
  // 数据一到就先把 lastSeenRef 推到最新，避免同一笔增量被后面的判断重复排队。
  // wait = 0 表示不排队、立即放（首屏用：那一次之后 60s 内不会有第二笔更新）。
  const requestFx = useCallback(
    (
      prev: number,
      next: number,
      wait = FX_MERGE_MS,
      mode: FxMode = "inline",
    ) => {
      lastSeenRef.current = next;
      // center：合流等待的 400ms 里右上角铃铛就该让位；inline：铃铛留原位，不动
      if (mode === "center") {
        if (bellNumTimerRef.current !== null) {
          window.clearTimeout(bellNumTimerRef.current);
          bellNumTimerRef.current = null;
        }
        setBellNumVisible(false);
      }
      const q = fxQueueRef.current;
      if (q.timer === null) {
        q.from = prev; // 这一轮的第一笔决定起点与动效模式
        q.mode = mode;
      } else {
        window.clearTimeout(q.timer); // 窗口内再来的，只把终点往后推
      }
      const from = q.from;
      const runMode = q.mode;
      const run = () => {
        q.timer = null;
        // 窗口内增减相抵（后台先 +2 又 -2）时不放，免得滚轮倒着跳
        if (next <= from) {
          setDisplayCount(countRef.current);
          setBellNumVisible(true);
          return;
        }
        // 这 400ms 内又被切到后台：rAF 停摆、动画不推进，放了等于白放。
        // 把基准退回起点并记账，等切回可见时一次性补放
        if (!isPageVisible()) {
          lastSeenRef.current = from;
          pendingFxRef.current = true;
          setBellNumVisible(true);
          return;
        }
        fireFx(from, next, runMode);
      };
      if (wait <= 0) {
        run();
        return;
      }
      q.timer = window.setTimeout(run, wait);
    },
    [fireFx],
  );

  // 作废排队中的播放：终点数字已经过期（未读数又被处理掉了）
  const cancelFxQueue = useCallback(() => {
    const q = fxQueueRef.current;
    if (q.timer !== null) {
      window.clearTimeout(q.timer);
      q.timer = null;
    }
  }, []);

  const closeNotice = () => setNoticeModal(false);

  useEffect(() => {
    setUsername(getUsername());
    const res = getUserInfo();
    setSession(res);
    // 所属部门名称：登录态自带 deptName 直接用；否则按 deptId 从部门列表反查
    if (res?.deptName) {
      setDeptName(res.deptName);
    } else if (res?.deptId) {
      getDeptList(1, 1000)
        .then((d: any) => {
          const hit = (d?.entity?.data ?? []).find(
            (dept: any) => String(dept?.id) === String(res.deptId),
          );
          setDeptName(hit?.name ?? "");
        })
        .catch(() => {
          /* 反查失败时显示「-」，不影响弹窗 */
        });
    }
  }, []);

  useEffect(() => {
    // 每分钟轮询未读数。不区分标签页是否可见——后台标签页也照常更新，
    // 切回来时数字已经是最新的（浏览器对后台定时器有降频，实际间隔可能略长于 60s）
    const pullBadge = async () => {
      try {
        const res = await getBadge();
        setBadges(res?.entity);
      } catch {
        // 轮询失败静默跳过，下个周期再试。不加 try 会产生未处理的 rejection
        // （dev 下控制台红字、后台标签页每次失败都刷一条）
      }
    };
    const timer = setInterval(pullBadge, 60000);
    pullBadge();

    // 切回当前页做两件事，合并在同一个监听里（原来注册了两个 visibilitychange）：
    // ① 立刻补拉一次，不必等满一个轮询周期；
    // ② 把后台攒下的增量补放掉。补拉是异步的，不等它回来就放，
    //    稍后回来的新值会落进 requestFx 的合流窗口，仍只播一次。
    const onVisibilityChange = () => {
      pullBadge();
      // 切到后台：收掉正在播放的翻页覆盖层，动画只留在可见时。
      // 翻页窗口靠 rolling 控制，后台 CSS 动画会被挂起、520ms 计时却被降频，
      // 不主动清会让切回来时看到半截动画。数据照常拉取记账，回到前台再补放
      if (!isPageVisible()) {
        setRolling(false);
        return;
      }
      if (!pendingFxRef.current) return;
      pendingFxRef.current = false;
      // 后台期间数字反而减少了（被处理掉），只同步基准，不放特效
      const latest = countRef.current;
      if (latest <= lastSeenRef.current) return;
      requestFx(lastSeenRef.current, latest);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
    // deps 只放 requestFx：它由 fireFx 派生、两者都无外部依赖，所以这个 effect
    // 实际只跑一次。若将来把 requestFx 改得不稳定，这里会反复重建定时器与监听
    // （不会泄漏，但会把 60s 轮询周期重置掉）
  }, [requestFx]);

  useClickAway(() => {
    setNoticeModal(false);
  }, [noticeContainerRef]);

  const count = useMemo(() => {
    // 角标 = 各业务未读数之和。后端偶发返回 null/字符串时按 0 计，
    // 否则会拼成 "03" 或 NaN，角标直接显示脏值
    return badges
      ? Object.values(badges).reduce(
          (sum: number, v: any) => sum + (Number(v) || 0),
          0,
        )
      : 0;
  }, [badges]);

  const prevCountRef = useRef(0);
  const gotFirstCountRef = useRef(false);

  // 计数变化：只有「增加」才触发爆发特效；首屏第一次拿到数据只记基准，不放烟花
  useIsomorphicLayoutEffect(() => {
    // 供「切回可见」的处理器读最新值：它在 deps 只有 [requestFx] 的 effect 里，
    // 捕不到 count，所以每次变化都同步一份到 ref
    countRef.current = count;
    // 接口还没回来，先不参与比较（否则首屏 0 → N 会被当成增加）
    if (!badges) return;
    if (!gotFirstCountRef.current) {
      gotFirstCountRef.current = true;
      prevCountRef.current = count;
      // 登录成功后的首次进入：已有未读提醒时让整套特效跑一次。
      // 标记必须无条件消费——否则「登录当时无提醒、之后才来」会被误判成首次进入。
      const fromLogin = consumeFirstEnterFx();
      if (fromLogin && count > 0) {
        // 右上角铃铛从这一刻就让位：600ms 入场等待 + 400ms 合流 + 飞入途中都不该看到它
        setBellNumVisible(false);
        // 登录进系统后先留一段入场时间（首屏表格、字体、菜单定位都还在收尾），
        // 再放整套特效；延迟期间若真实未读数又增加，下面的普通分支会先清掉它，
        // 不会出现「刚进系统炸一次、两秒后又炸一次」。
        firstFxTimerRef.current = window.setTimeout(() => {
          firstFxTimerRef.current = null;
          // 用 prevCountRef 而不是闭包里的 count：这 600ms 内数字可能已经被处理掉，
          // 拿旧值会让滚轮从 0 滚到一个已经不存在数字上
          const latest = prevCountRef.current;
          if (latest <= 0) {
            setBellNumVisible(true);
            return;
          }
          // 这 600ms 内也可能被切走：同样只在可见时放，否则记账等切回补放
          if (isPageVisible()) requestFx(0, latest, 0, "center");
          else {
            pendingFxRef.current = true;
            setBellNumVisible(true);
          }
        }, 600);
      } else {
        // 不放特效时（普通刷新/直接进入），当前值就是用户看到的基准。
        // 铃铛初始隐藏，这里恢复显示；useLayoutEffect 内绘制前同步生效，不会闪。
        lastSeenRef.current = count;
        setDisplayCount(count);
        setBellNumVisible(true);
      }
      return;
    }
    if (prevCountRef.current === count) return;
    const prev = prevCountRef.current;
    prevCountRef.current = count;
    // 首屏延迟还没播时数字就变了（增或减），一律作废那次未播的特效：
    // 增加分支下面会按真实增量重新 requestFx；减少分支则彻底不播，
    // 避免 600ms 后 timer 从一个已被处理掉的数字滚起
    if (firstFxTimerRef.current !== null) {
      window.clearTimeout(firstFxTimerRef.current);
      firstFxTimerRef.current = null;
      // 首屏特效作废：角标不该继续空着，后面增加会由 requestFx 再空一次
      setBellNumVisible(true);
    }
    if (count > prev && count > 0) {
      if (isPageVisible()) {
        requestFx(prev, count, FX_MERGE_MS, "inline");
      } else {
        // 后台标签页：只记账不放。后台 rAF 被浏览器暂停，弧线画不出来、
        // 动画也不推进，放了等于白消耗一次触发，用户切回来只剩静态数字
        pendingFxRef.current = true;
      }
    } else if (isPageVisible()) {
      // 数字减少（提醒被处理掉）：只有用户看得见时才更新基准。
      // 看不见时保持原值——否则「后台先减后增」会让补放从一个用户根本没见过的
      // 数字开始滚（如 3→1→4，会从 1 滚到 4，而用户屏幕上一直是 3）
      // 排队中的那一笔终点也已过期（要滚到一个已经不存在的数），一并作废
      cancelFxQueue();
      lastSeenRef.current = count;
      // 数字减少：右上角角标数字向下翻页一下（与增加的向上翻相反），不放大幅特效。
      // 停掉可能还在播的增加爆发态，避免铃铛摇/涟漪与翻页叠加
      setBursting(false);
      // 减少消息不摇铃铛：清掉可能挂起的光点抵达摇动
      if (bellSwingTimerRef.current !== null) {
        window.clearTimeout(bellSwingTimerRef.current);
        bellSwingTimerRef.current = null;
      }
      setBellSwinging(false);
      // 数字减少不飞中心：若上一次飞入还在等待，直接让角标显示当前值，
      // 免得角标空着等一个已经被处理掉的数字
      if (bellNumTimerRef.current !== null) {
        window.clearTimeout(bellNumTimerRef.current);
        bellNumTimerRef.current = null;
      }
      // 减少消息没有光点: 清掉可能还在等的增加推进计时器, 立即同步显示值再向下翻页
      if (sparkNumTimerRef.current !== null) {
        window.clearTimeout(sparkNumTimerRef.current);
        sparkNumTimerRef.current = null;
      }
      setDisplayCount(count);
      setBellNumVisible(true);
      setRoll({ prev, next: count, dir: "down" });
      setRolling(true);
    }
  }, [count, badges, requestFx, cancelFxQueue]);

  // 爆发态约 1.2s 自动结束（第三圈涟漪 300+860ms 为最长）
  useEffect(() => {
    if (!bursting) return;
    const timer = setTimeout(() => setBursting(false), 1200);
    return () => clearTimeout(timer);
  }, [bursting, burstKey]);

  // 滚轮覆盖层窗口：动画 380ms + 余量。增加特效时要等数字飞抵铃铛、
  // 角标重新出现才开始滚；减少时角标本来就在场，立即滚。
  useEffect(() => {
    if (!rolling || !bellNumVisible) return;
    const timer = setTimeout(() => setRolling(false), 520);
    return () => clearTimeout(timer);
  }, [rolling, bellNumVisible, fxKey]);

  // 卸载时清掉挂起的延迟触发（登录首屏延迟 + 播放合流队列），
  // 避免在已经离开的页面上放特效
  useEffect(() => {
    return () => {
      if (firstFxTimerRef.current !== null) {
        window.clearTimeout(firstFxTimerRef.current);
        firstFxTimerRef.current = null;
      }
      if (bellNumTimerRef.current !== null) {
        window.clearTimeout(bellNumTimerRef.current);
        bellNumTimerRef.current = null;
      }
      if (sparkNumTimerRef.current !== null) {
        window.clearTimeout(sparkNumTimerRef.current);
        sparkNumTimerRef.current = null;
      }
      if (bellSwingTimerRef.current !== null) {
        window.clearTimeout(bellSwingTimerRef.current);
        bellSwingTimerRef.current = null;
      }
      cancelFxQueue();
    };
  }, [cancelFxQueue]);

  const handleConfirmPass = async () => {
    const values = form.getFieldsValue();
    const { oldPassword, newPassword } = values;

    const sm_old = sm2.doEncrypt(oldPassword, SM_PUBLIC_KEY, 0);
    const sm_new = sm2.doEncrypt(newPassword, SM_PUBLIC_KEY, 0);

    const params = {
      oldPassword: `04${sm_old}`,
      newPassword: `04${sm_new}`,
      id: session?.id,
    };
    await updatePassword(params);
    setPassModal(false);
    message.success("修改密码成功");
  };

  return (
    <div className="pr-5 text-[#198348] flex flex-row items-center gap-x-10 z-[101]">
      {/* C 色温侵入：整屏一层极淡暖色 + 顶栏下沿 1px 线，2.6s 自消 */}
      {fxKey > 0 && (
        <span key={`zc-veil-${fxKey}`} className="zc-veil" aria-hidden />
      )}
      {fxKey > 0 && (
        <span
          key={`zc-hdr-line-${fxKey}`}
          className="zc-hdr-line"
          style={{ top: hdrH }}
          aria-hidden
        />
      )}
      {/* D 动效层：center（登录首屏）= 铃铛居中演出；inline（新增消息）= 铃铛留右上翻页、
          中心涟漪扩散后归于右上铃铛。整层 pointer-events: none，不拦截操作 */}
      {fxKey > 0 && (
        <div
          key={`zc-center-fx-${fxKey}`}
          className="zc-center-fx"
          style={
            {
              // 铃铛圆心相对视口中心的偏移：center 供铃铛飘回、inline 供涟漪归位；
              // 首屏铃铛未挂载时回退到右上角估计位置，避免飞向左上角 (0,0)
              "--bell-dx": `${(arc.x > 0 ? arc.x : window.innerWidth - 52) - window.innerWidth / 2}px`,
              "--bell-dy": `${(arc.y > 0 ? arc.y : 25) - window.innerHeight / 2}px`,
            } as React.CSSProperties
          }
          aria-hidden
        >
          {fxMode === "center" && <span className="zc-center-fx-glow" />}
          {fxMode === "center" ? (
            <>
              <span className="zc-center-fx-ring" />
              <span className="zc-center-fx-ring zc-center-fx-ring-mid" />
              <span className="zc-center-fx-ring zc-center-fx-ring-late" />
              <span className="zc-center-fx-ring zc-center-fx-ring-last" />
              {/* 外层负责弹出与飘回位移，内层只负责摇动，两个 transform 分层互不干扰 */}
              <span className="zc-center-bell">
                <span className="zc-center-bell-swing">
                  <Badge
                    count={roll.next}
                    size="small"
                    color="red"
                    overflowCount={999}
                    className="zc-center-bell-badge"
                  >
                    <BellRing
                      size={24}
                      color="#198348"
                      style={{ fontSize: "25px" }}
                    />
                  </Badge>
                </span>
              </span>
            </>
          ) : (
            <>
              {/* 新增消息：中心声源朝铃铛方向发射六组同心声波弧，尾段光点收于右上铃铛 */}
              <span className="zc-sound-waves" aria-hidden>
                <svg className="zc-sound-svg" viewBox="-190 -190 380 380">
                  {soundWaves.map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      className="zc-sound-arc"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {/* 唯一光点画在 SVG 内：cx=cy=0=viewBox 原点=同心弧圆心，与弧共用坐标系绝对同心；
                      ⛔ 不再用 DOM span（translate(-50%) 与 SVG viewBox 两套坐标系、叠加 filter 会漂移） */}
                  <circle className="zc-sound-spark" cx="0" cy="0" r="4.5" />
                </svg>
              </span>
              <span className="zc-sound-arrive" />
            </>
          )}
        </div>
      )}
      {count > 0 && (
        <div
          ref={noticeContainerRef}
          className="relative w-[25px] h-[50px] cursor-pointer"
        >
          <div
            className={clsx(
              "absolute inset-0 w-full h-full",
              !bellNumVisible && "zc-bell-away",
            )}
            onClick={() => setNoticeModal(true)}
          >
            {/* 未读数增加时：整组胀起回落 + 铃铛左右摇 + 三圈涟漪 + 角标提亮 */}
            <span
              key={burstKey}
              className={clsx(
                "relative inline-flex",
                bursting && "zc-badge-burst",
              )}
            >
              {/* 角标 count 恒为真实值：避免 antd Badge 在 N→0→N 时播放内置缩放动画。
                  center 模式整体让位（zc-bell-away）后瞬时接手；inline 模式用 zc-rolling
                  覆盖层翻页，不隐藏真实 count，全程无「数字先出现又消失」 */}
              <Badge
                size="small"
                color="red"
                count={displayCount}
                overflowCount={999}
                className={rolling ? "zc-rolling" : undefined}
              >
                <span
                  key={`bell-${bellSwingKey}`}
                  ref={bellIconRef}
                  className={clsx(
                    "inline-flex",
                    (bursting || bellSwinging) && "zc-badge-swing",
                  )}
                >
                  <BellRing
                    size={24}
                    color="#198348"
                    style={{ fontSize: "25px", cursor: "pointer" }}
                  />
                </span>
                {rolling && bellNumVisible && (
                  // 数字翻页覆盖层：复用 antd 角标类叠在原生角标同一位置。
                  // inline 新增（向上翻）与减少（向下翻）都用它，窗口内隐藏原生角标
                  <span
                    key="roll"
                    aria-hidden
                    className={clsx(
                      "zc-roll-pill",
                      "ant-badge-count",
                      "ant-badge-count-sm",
                      "ant-badge-color-red",
                      String(displayCount).length > 1 &&
                        "ant-badge-multiple-words",
                    )}
                  >
                    <DigitRoll
                      prev={roll.prev}
                      value={roll.next}
                      dir={roll.dir}
                    />
                  </span>
                )}
              </Badge>
            </span>
            {bursting && (
              // 涟漪放在缩放组之外（锚定图标中心 14,14）：最大 26×1.92≈50px，
              // 不会被整组 1.46 倍缩放再放大一轮，避免顶出视口上沿被裁
              <span className="pointer-events-none absolute left-[14px] top-[14px] z-10 -ml-[13px] -mt-[13px] h-[26px] w-[26px]">
                <span className="zc-badge-ring absolute inset-0 rounded-full border-[2.5px] border-[#D92D20]" />
                <span className="zc-badge-ring-mid absolute inset-0 rounded-full border-[2.5px] border-[#D92D20]" />
                <span className="zc-badge-ring-late absolute inset-0 rounded-full border-[2.5px] border-[#D92D20]" />
              </span>
            )}
          </div>

          <section
            className={clsx(
              "absolute top-10 right-0 z-10 border-[1px] px-5 py-2 bg-[#fff] w-max  flex flex-col gap-y-4",
              !noticeModal && "hidden",
            )}
          >
            {NOTICE_ROWS.map((row, rowIndex) => (
              <Row key={rowIndex} gutter={[16, 16]}>
                {row
                  .filter((item) => !!badges?.[item.field])
                  .map((item) => (
                    <Col key={item.field}>
                      <NoticeCard
                        title={item.title}
                        value={badges[item.field]}
                        href={item.href}
                        onClose={closeNotice}
                        accent={item.accent}
                      />
                    </Col>
                  ))}
              </Row>
            ))}
          </section>
        </div>
      )}

      <div
        className="flex font-medium tracking-wider w-full py-2.5 px-3.5 relative justify-center items-center"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex flex-row gap-x-3 items-center">
          <span className="text-[#198348] flex flex-row items-center gap-x-2">
            <Boombox />
            {username}
          </span>
          <ChevronDown
            size={16}
            className={clsx(
              "w-5 stroke-white transform transition-transform",
              hovered && "rotate-180",
            )}
          />
        </div>
        <ul
          className={clsx(
            "font-medium tracking-wider leading-8 <md:w-full min-w-20 w-max top-10 z-[102] absolute border-[1px] px-5 py-2 bg-[#fff] flex flex-col gap-y-2",
            !hovered && "hidden",
          )}
        >
          <li
            onClick={() => setModalOpen(true)}
            className="cursor-pointer px-7.5 transform transition-all hover:scale-110 text-center flex flex-row items-center gap-x-2"
          >
            <Profile size={16} />
            {"个人中心"}
          </li>
          <li
            onClick={() => setPassModal(true)}
            className="cursor-pointer px-7.5 transform transition-all hover:scale-110 text-center flex flex-row items-center gap-x-2"
          >
            <Key size={16} />
            {"修改密码"}
          </li>
          <li
            onClick={async () => {
              try {
                await logout();
              } catch {
                // 注销接口失败也继续清理本地登录态，避免卡在页面上
              }
              clearAuth();
              setHovered(false);
              router.push("/login");
            }}
            className="cursor-pointer px-7.5 transform transition-all hover:scale-110 text-center flex flex-row items-center gap-x-2"
          >
            <Logout3 size={16} />
            {"退出登录"}
          </li>
        </ul>
      </div>
      <Modal
        centered
        title="个人中心"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        maskClosable={false}
        width={520}
      >
        {/* 头像卡 */}
        <div className="flex flex-col items-center pt-1 pb-4">
          <div className="w-16 h-16 rounded-full bg-[#198348] text-white flex items-center justify-center text-2xl font-medium select-none shadow-sm">
            {(session?.userName || "用").slice(0, 1)}
          </div>
          <div className="mt-2 text-base font-medium text-gray-800">
            {session?.userName || "-"}
          </div>
          <div className="mt-1 px-2.5 py-0.5 rounded-full bg-[#198348]/10 text-xs text-[#198348]">
            {session?.loginName || "-"}
          </div>
        </div>
        {/* 信息行 */}
        <div className="rounded-lg border border-gray-100 overflow-hidden">
          {PROFILE_FIELDS.map((row) => {
            const value = row.value(session, deptName);
            return (
              <div
                key={row.label}
                className="flex items-center gap-3 px-4 py-2.5 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
              >
                <span className="w-7 h-7 rounded-md bg-[#198348]/10 text-[#198348] flex items-center justify-center flex-shrink-0">
                  {row.icon(session)}
                </span>
                <span className="text-sm text-gray-500 w-14 flex-shrink-0">
                  {row.label}
                </span>
                <span
                  className="text-sm text-gray-800 truncate"
                  title={String(value)}
                >
                  {value}
                </span>
              </div>
            );
          })}
        </div>
      </Modal>

      <Modal
        centered
        title="修改密码"
        open={passModal}
        onOk={handleConfirmPass}
        onCancel={() => setPassModal(false)}
        afterClose={() => form.resetFields()}
        maskClosable={false}
      >
        <Form form={form} className="w-full min-w-40 text-center">
          <Form.Item name="oldPassword">
            <Input.Password size="large" placeholder="请输入旧密码" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            validateTrigger="onChange"
            rules={[{ validator: validateNewPassword }]}
          >
            <Input.Password
              size="large"
              placeholder="请输入新密码，不能小于六位，为字母、数字、特殊字符的组合！"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default User;
