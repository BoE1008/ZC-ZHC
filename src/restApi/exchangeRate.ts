import axiosInstance from "./axiosInstance";

export const getExchangeRateList = async (
  date: string,
  pageNo: number,
  pageSize: number,
  moneyType?: string
) => {
  const res = await axiosInstance.get(`/zhc/exchangeRate/list`, {
    params: {
      date,
      pageNo,
      pageSize,
      moneyType,
    },
  });
  return res.data;
};

export const addExchangeRate = async (info) => {
  const res = await axiosInstance.post("/zhc/exchangeRate/add", {
    ...info,
  });

  return res.data;
};

export const updateExchangeRate = async (id: string, info) => {
  const res = await axiosInstance.post(`/zhc/exchangeRate/update`, {
    id,
    ...info,
  });

  return res.data;
};

export const deleteExchangeRate = async (id: string) => {
  const res = await axiosInstance.get(`/zhc/exchangeRate/del`, {
    params: { id },
  });

  return res.data;
};
