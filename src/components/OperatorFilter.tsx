import { useEffect, useState } from "react";
import { getAllUsers } from "@/restApi/user";
import type { User } from "@/types";

/**
 * 模块级缓存：整个会话只请求一次 /zhc/user/list。
 * 多个页面共用同一份 Promise，避免每页重复请求；
 * 失败时清空缓存，下次挂载可重试。
 */
let usersCache: Promise<User[]> | null = null;

const fetchUsers = (): Promise<User[]> => {
  if (!usersCache) {
    usersCache = getAllUsers().catch(() => {
      usersCache = null;
      return [] as User[];
    });
  }
  return usersCache;
};

/**
 * 预热：在 layout 挂载时调用，让用户列表在进入系统后即开始加载，
 * 避免用户第一次点开操作人列筛选时选项尚未返回（显示"无筛选选项"）。
 */
export const prefetchOperatorFilters = () => {
  fetchUsers();
};

/**
 * 操作人列筛选项 hook：选项来自 /zhc/user/list 全量操作员。
 * 返回 antd Table column filters 所需的 [{ text, value }]，
 * text 为展示用的 userName，value 为 userId（后端按 userId 过滤）。
 */
export const useOperatorFilters = () => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchUsers().then((list) => {
      if (mounted) setUsers(list);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return users
    .filter((u) => Boolean(u.id))
    .map((u) => ({ text: u.userName, value: u.id as string }));
};
