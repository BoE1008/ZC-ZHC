import axiosInstance from "./axiosInstance";

export const getRoleList = async (pageNo: number, pageSize: number) => {
  const res = await axiosInstance.get(`/zhc/role/list`, {
    params: {
      pageNo,
      pageSize,
    },
  });
  return res.data;
};

export const addRole = async (info) => {
  const res = await axiosInstance.post("/zhc/role/add", {
    ...info,
  });

  return res.data;
};

export const updateRole = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/role/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const deleteRole = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/role/del`, {
    params: { id },
  });

  return res.data;
};
