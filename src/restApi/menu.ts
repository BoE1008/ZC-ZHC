import axiosInstance from "./axiosInstance";

export const getMenu = async () => {
  const res = await axiosInstance.get("/zhc/menu/tree");

  return res.data;
};

export const getBadge = async () => {
  const res = await axiosInstance.get("/zhc/menu/redDot");

  return res.data;
};
