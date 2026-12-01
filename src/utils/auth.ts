/**
 * 登录态存取统一收口（sessionStorage）。
 *
 * ⚠ 为什么 key 必须带子系统前缀：
 * 导航门户将 /zhcl/（本系统）、/container/（集装箱系统）、/boat/（船系统）
 * 部署在同一个域名下，同源页面共享同一个 sessionStorage（同一标签页内，
 * 以及 window.open 打开新窗口时的复制副本）。若各子系统使用相同的裸 key
 * （username / userInfo / menu），后登录的系统会覆盖先登录系统的用户信息，
 * 造成"两个系统 token/登录身份变成一样"的串号问题。
 */
const NS = "zhcl:";

/** 登录后首屏提醒特效标记：与登录态同生命周期，退出登录时一并清除 */
const FIRST_ENTER_FX_KEY = `${NS}firstEnterFx`;

export const AUTH_SESSION_KEYS = [
  `${NS}username`,
  `${NS}userInfo`,
  `${NS}menu`,
  FIRST_ENTER_FX_KEY,
];

export function getUsername(): string {
  return sessionStorage.getItem(`${NS}username`) || "";
}

export function setUsername(username: string) {
  sessionStorage.setItem(`${NS}username`, username);
}

export function getUserInfo(): any {
  try {
    return JSON.parse(sessionStorage.getItem(`${NS}userInfo`) || "null");
  } catch (e) {
    return null;
  }
}

export function setUserInfo(userInfo: any) {
  sessionStorage.setItem(`${NS}userInfo`, JSON.stringify(userInfo));
}

export function getMenu<T = any[]>(): T {
  try {
    return JSON.parse(sessionStorage.getItem(`${NS}menu`) || "[]") as T;
  } catch (e) {
    return [] as unknown as T;
  }
}

export function setMenu(menu: any) {
  sessionStorage.setItem(`${NS}menu`, JSON.stringify(menu));
}

/* ───────────────────────── 登录态清理 ───────────────────────── */

/**
 * 本系统接口前缀。
 * 它同时是 nginx 对该系统登录 cookie 做路径隔离后的 Path
 * （见 ZC-Nav/deploy/nginx.conf 的 `proxy_cookie_path ~*^/$ /zhc;`）。
 */
const API_PREFIX = "/zhc";

/**
 * 后端登录后下发的鉴权 cookie 名。
 * 退出登录 / 登录态失效时一并清除；若后端还有其它会话 cookie，把名字加进来即可。
 */
const AUTH_COOKIE_NAMES = ["zctoken"];

/** 鉴权 cookie 可能落地的路径：未做路径隔离时是 "/"，隔离后是本系统前缀 */
const AUTH_COOKIE_PATHS = ["/", API_PREFIX, `${API_PREFIX}/`];

/** 清除本系统的鉴权 cookie（按「名称 × 路径」逐一置为过期） */
export function clearAuthCookies() {
  if (typeof document === "undefined") return;
  AUTH_COOKIE_NAMES.forEach((name) => {
    AUTH_COOKIE_PATHS.forEach((path) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path};`;
    });
  });
}

/** 清除本系统 sessionStorage 中的登录态键 */
export function clearAuthSession() {
  if (typeof sessionStorage === "undefined") return;
  AUTH_SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
}

/**
 * 清除本系统在 localStorage 中的缓存。
 * 只删带本系统前缀（`${NS}`）的键，绝不动同域其他系统的 localStorage。
 */
export function clearAuthLocalStorage() {
  if (typeof localStorage === "undefined") return;
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(NS))
      .forEach((key) => localStorage.removeItem(key));
  } catch (e) {
    /* 隐私模式等场景下可能不可用，忽略 */
  }
}

/**
 * 退出登录 / 登录态失效时统一调用：
 * 清空本系统的鉴权 cookie、登录态 sessionStorage 键，以及本系统前缀的 localStorage 缓存。
 *
 * 只影响本系统：同域下的 container / boat 登录态不受影响
 * （各自 cookie 已被 nginx 隔离到 /jzx、/cw，storage 键也带各自前缀）。
 */
export function clearAuth() {
  clearAuthCookies();
  clearAuthSession();
  clearAuthLocalStorage();
}

/* ───────────────── 登录后首屏提醒特效 ───────────────── */

/**
 * 登录成功标记：进入系统后若已有未读提醒，让顶栏特效跑一次。
 * 只在「本次登录后的首次进入」生效——登录成功时写，User 首屏消费后立即删除，
 * 因此刷新页面不会重复触发。用 sessionStorage 与登录态同生命周期。
 */
export function markFirstEnterFx() {
  try {
    sessionStorage.setItem(FIRST_ENTER_FX_KEY, "1");
  } catch (e) {
    /* 隐私模式等场景下 sessionStorage 不可用，忽略 */
  }
}

/** 读取并消费标记：读到即删除，保证一次登录只触发一次 */
export function consumeFirstEnterFx(): boolean {
  try {
    if (sessionStorage.getItem(FIRST_ENTER_FX_KEY) !== "1") return false;
    sessionStorage.removeItem(FIRST_ENTER_FX_KEY);
    return true;
  } catch (e) {
    return false;
  }
}
