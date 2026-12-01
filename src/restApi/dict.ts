import axiosInstance from "./axiosInstance";

export const getDictById = async () => {
  const res = await axiosInstance.get(`/zhc/dict/tree/list`);

  return res.data;
};

export const getDictList = async (pageNo: number, pageSize: number) => {
  const res = await axiosInstance.get(`/zhc/dict/list`, {
    params: {
      pageNo,
      pageSize,
    },
  });

  return res.data;
};

export const addDict = async (info) => {
  const res = await axiosInstance.post(`/zhc/dict/add`, {
    ...info,
  });

  return res.data;
};

export const addDictData = async (info) => {
  const res = await axiosInstance.post(`/zhc/dict/data/add`, {
    ...info,
  });

  return res.data;
};

export const updateDict = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/dict/update`, {
    ...info,
    id,
  });

  return res.data;
};

export const updateDictData = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/dict/data/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const deleteDict = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/dict/del`, {
    params: { id },
  });

  return res.data;
};

export const deleteDictData = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/dict/data/del`, {
    params: { id },
  });

  return res.data;
};

export const getDictDetail = async (
  dictTypeId: string,
  pageNo: number,
  pageSize: number
) => {
  const res = await axiosInstance.get(`/zhc/dict/data/list`, {
    params: {
      dictTypeId,
      pageNo,
      pageSize,
    },
  });

  return res.data;
};

export const getDictByCode = async (code) => {
  const res = await axiosInstance.get("/zhc/dict/data/list/code", {
    params: { code },
  });

  return res.data;
};
