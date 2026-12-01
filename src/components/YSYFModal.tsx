import {
  getProjectYSList,
  addProjectYS,
  updateProjectYS,
  addProjectYf,
  updateProjectYf,
  approveYF,
  rejectYF,
  rejectYS,
  approveYS,
  logsOne,
  getProjectDetailById,
  submitYF,
  submitYS,
  deleteYF,
  deleteYS,
  updateYFThreeStatus,
  updateYSThreeStatus,
  withDrawYS,
  withDrawYF,
  approveYSToYW,
  approveYFToYW,
} from "@/restApi/project";
import { useEffect, useState, useCallback, FC } from "react";
import {
  Form,
  Table,
  Modal,
  Input,
  Button,
  Space,
  Select,
  InputNumber,
  message,
  Tooltip,
  Popconfirm,
  List,
  Avatar,
  Switch,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  Edit,
  PlusSquare,
  Trash,
  CheckCircle,
  Stop,
  Calendar,
  Chat,
  Wallet,
} from "reicon-react";
import { Operation, ModalType } from "@/types";
import { getCustomersList } from "@/restApi/customer";
import { getSuppliersList } from "@/restApi/supplyer";
import dayjs from "dayjs";
import RejectModal from "@/components/RejectModal";
import StateTag from "@/components/StateTag";
import { formatNumber } from "@/utils";
import BuildTitle from "./DragM";
import YSDrawer from "./YSDrawer";
import YFDrawer from "./YFDrawer";
import { getDictByCode } from "@/restApi/dict";
import { getExchangeRateList } from "@/restApi/exchangeRate";
import clsx from "clsx";

/** 操作列按钮的统一内联样式（原文件中重复 23 次） */
const BTN_STYLE = { display: "flex", alignItems: "center", padding: "3px 5px" };

/** Popconfirm 确认按钮统一配色 */
const OK_BTN_PROPS = { style: { backgroundColor: "#198348" } };

/** 弹层挂载到 body，避免被表格滚动容器裁切 */
const POPUP_TO_BODY = () => document.body;

/**
 * 列渲染工厂：可操作场景渲染 Switch，其余只读显示 √ / ×（原先 7 处重复实现）
 * hover 时 Tooltip 提示该条记录当前的审核状态；点击直接切换，不做二次确认。
 */
const switchColumn = (
  title: string,
  dataKey: string,
  enabled: boolean,
  onChange: (id: string, value: boolean) => void,
): TableColumnsType<any>[number] => ({
  title,
  key: dataKey,
  align: "center",
  render: (record: any) =>
    enabled ? (
            <Tooltip
        title={
          <div className="flex flex-col items-center gap-1.5 py-0.5 text-center">
            <span
              className="text-xs leading-4"
              style={{ color: "rgba(255,255,255,0.65)" }}
            >
              当前审核状态
            </span>
            <StateTag text={record?.state} className="!shadow-sm" />
          </div>
        }
      >
        <Switch
          checked={record[dataKey] === "0"}
          onChange={(value) => onChange(record.id, value)}
        />
      </Tooltip>
    ) : record[dataKey] === "0" ? (
      "√"
    ) : (
      "×"
    ),
});

const Item: FC<{
  projectId: string;
  onClose: () => void;
  modalType: ModalType;
  userName?: string;
}> = ({ projectId, onClose, modalType, userName }) => {
  const [data, setData] = useState<any>();
  const [ysModalOpen, setYsModalOpen] = useState(false);
  const [yfModalOpen, setYfModalOpen] = useState(false);
  const [operation, setOperation] = useState<Operation>(Operation.Add);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [ysEditId, setYsEditId] = useState("");
  const [yfEditId, setYfEditId] = useState("");

  const [loading, setLoading] = useState(true);

  const [form] = Form.useForm();
  const [form1] = Form.useForm();

  const [customer, setCustomer] = useState<any>();
  const [suppliers, setSuppliers] = useState<any>();

  const [logs, setLogs] = useState<any>();
  const [projectState, setProjectState] = useState("");

  const [rejectId, setRejectId] = useState<any>();
  const [rejectType, setRejectType] = useState<any>();

  const [YSRecord, setYSRecord] = useState<any>(undefined);
  const [YFRecord, setYFRecord] = useState<any>(undefined);

  const [moneyTypes, setMoneyTypes] = useState<any>();

  const [projectDate, setProjectDate] = useState<any>();

  /** 对账 / 预留利润支付：业务审核场景可操作 */
  const isCheckingSwitch =
    modalType === ModalType.Approve || modalType === ModalType.OTHERS_APPROVE;

  /** 开票 / 付款 / 收款：财务审核场景可操作 */
  const isPaymentSwitch =
    modalType === ModalType.CW ||
    modalType === ModalType.CW_APPROVE ||
    modalType === ModalType.PAYMENTCW;

  /** 统一刷新应收应付列表（保持当前分页），所有操作成功后调用 */
  const refreshList = useCallback(async () => {
    const res = await getProjectYSList(projectId as string, page, pageSize);
    setData({
      ...res,
      entity: {
        ...res.entity,
        data: res.entity.data.map((item: any, index: number) => ({
          key: index,
          ...item,
        })),
      },
    });
  }, [projectId, page, pageSize]);

  // 客户 / 供应商 / 项目状态 / 币种字典 / 项目日期：只随项目变化取一次（原先每次翻页都会重新请求这 4 个接口）
  useEffect(() => {
    (async () => {
      const [customerData, supplierData, state, res] = await Promise.all([
        getCustomersList(1, 10000),
        getSuppliersList(1, 10000),
        getProjectDetailById(projectId),
        getDictByCode("sys_money_type"),
      ]);
      setCustomer(customerData.entity.data);
      setSuppliers(supplierData.entity.data);
      setProjectState(state.entity.data.state);
      setProjectDate(state.entity.data.projectDate);
      setMoneyTypes(res.entity);
    })();
  }, [projectId]);

  // 应收应付列表：随项目或分页变化拉取
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await refreshList();
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshList]);

  const handleYfAddClick = (record: any) => {
    setYsEditId(record.id);
    setOperation(Operation.Add);
    setYfModalOpen(true);
  };

  const handleEditYfOne = async (record: any) => {
    setOperation(Operation.Edit);
    setYfEditId(record.id);
    form1.setFieldsValue(record);
    setYfModalOpen(true);
  };

  const handleYfOk = async () => {
    form1.validateFields().then(async () => {
      const values = form1.getFieldsValue();
      const params = {
        ...values,
        yfDate: dayjs(values.yfDate).format("YYYY-MM-DD"),
        moneyType: values.moneyType?.label || values.moneyType,
      };

      const { code } =
        operation === Operation.Add
          ? await addProjectYf({ ...params, projectId, ysId: ysEditId })
          : await updateProjectYf(yfEditId, params);

      if (code === 200) {
        setYfModalOpen(false);
        await refreshList();
        message.success(operation === Operation.Add ? "添加成功" : "编辑成功");
      }
    });
  };

  const handleLogs = async (id: string) => {
    const res = await logsOne(id);
    setLogs(res.entity.data);
  };

  const handleApproveYFToYW = async (id: string) => {
    await approveYFToYW(projectId, id);
    await refreshList();
  };

  const handleApproveYF = async (id: string) => {
    await approveYF(projectId, id);
    await refreshList();
  };

  const handleApproveYS = async (id: string) => {
    await approveYS(projectId, id);
    await refreshList();
  };

  const handleApproveYSToYW = async (id: string) => {
    await approveYSToYW(projectId, id);
    await refreshList();
  };

  const handleRejectOne = async (id: string, value: string) => {
    rejectType === "YF"
      ? modalType === ModalType.FH
        ? await rejectYF(projectId, id, value, "FH")
        : await rejectYF(projectId, id, value, "YW")
      : modalType === ModalType.FH
        ? await rejectYS(projectId, id, value, "FH")
        : await rejectYS(projectId, id, value, "YW");
    setRejectId(undefined);
    await refreshList();
  };

  const handleWithdrawYS = async (id: string) => {
    await withDrawYS(projectId, id);
    await refreshList();
  };

  const handleWithdrawYF = async (id: string) => {
    await withDrawYF(projectId, id);
    await refreshList();
  };

  const handleSubmitYF = async (record: any) => {
    await submitYF(projectId, record?.id);
    message.success("已发起复核");
    await refreshList();
  };

  const handleSubmitYS = async (record: any) => {
    await submitYS(projectId, record?.id);
    message.success("已发起复核");
    await refreshList();
  };

  const handleDeleteYF = async (id: string) => {
    await deleteYF(id, projectId);
    await refreshList();
  };

  const handleDeleteYS = async (id: string) => {
    await deleteYS(id, projectId);
    await refreshList();
  };

  const handleYFChecking = async (id: string, value: boolean) => {
    await updateYFThreeStatus({ id, yfChecking: value ? "0" : "1" });
    await refreshList();
  };
  const handleYFInvoicing = async (id: string, value: boolean) => {
    await updateYFThreeStatus({ id, yfInvoice: value ? "0" : "1" });
    await refreshList();
  };
  const handleYFCollection = async (id: string, value: boolean) => {
    await updateYFThreeStatus({ id, yfCollection: value ? "0" : "1" });
    await refreshList();
  };

  const handleYfPay = async (id: string, value: boolean) => {
    await updateYFThreeStatus({ id, isPay: value ? "0" : "1" });
    await refreshList();
  };

  const handleYSChecking = async (id: string, value: boolean) => {
    await updateYSThreeStatus({ id, ysChecking: value ? "0" : "1" });
    await refreshList();
  };
  const handleYSInvoicing = async (id: string, value: boolean) => {
    await updateYSThreeStatus({ id, ysInvoice: value ? "0" : "1" });
    await refreshList();
  };
  const handleYSCollection = async (id: string, value: boolean) => {
    await updateYSThreeStatus({ id, ysCollection: value ? "0" : "1" });
    await refreshList();
  };

  const expandedRowRender = (record: any) => {
    const baseColumn: TableColumnsType<any> = [
      {
        title: "",
        dataIndex: "",
        key: "",
        width: 60,
      },
      {
        title: "供应商",
        dataIndex: "supplierName",
        key: "supplierName",
        align: "center",
      },
      // {
      //   title: "人民币",
      //   key: "yfRmb",
      //   align: "center",
      //   render: (record) => formatNumber(record?.yfRmb),
      // },
      // {
      //   title: "美金",
      //   key: "yfDollar",
      //   align: "center",
      //   render: (record) => formatNumber(record?.yfDollar),
      // },
      {
        title: "金额",
        // label: "金额",
        // value: "金额",
        // dataIndex: "fee",
        key: "fee",
        align: "center",
        render: (record) => formatNumber(record?.fee),
      },
      {
        title: "币种",
        dataIndex: "moneyType",
        key: "moneyType",
        align: "center",
      },
      {
        title: "汇率",
        dataIndex: "yfExrate",
        key: "yfExrate",
        align: "center",
      },
      {
        title: "明细",
        dataIndex: "yfPurpose",
        key: "yfPurpose",
        align: "center",
      },
      switchColumn("对账", "yfChecking", isCheckingSwitch, handleYFChecking),
      switchColumn("开票", "yfInvoice", isPaymentSwitch, handleYFInvoicing),
      switchColumn("付款", "yfCollection", isPaymentSwitch, handleYFCollection),
      {
        title: "预留利润名称",
        dataIndex: "ylProfitName",
        key: "ylProfitName",
        align: "center",
      },
      {
        title: "预留利润金额",
        dataIndex: "ylProfitMoney",
        key: "ylProfitMoney",
        align: "center",
        render: (record) => formatNumber(record?.ylProfitMoney),
      },
      switchColumn("预留利润支付", "isPay", isCheckingSwitch, handleYfPay),

      {
        title: "审核状态",
        dataIndex: "state",
        key: "state",
        align: "center",
        render: (state: string) => <StateTag text={state} />,
      },
      {
        title: "备注",
        dataIndex: "remark",
        key: "remark",
        align: "center",
      },
    ];

    const littleTableColumn: TableColumnsType<any> =
      modalType === ModalType.OTHERS ||
      modalType === ModalType.OTHERS_APPROVE ||
      modalType === ModalType.CW_APPROVE
        ? baseColumn
        : [
            ...baseColumn,
            {
              title: "操作",
              key: "operation",
              align: "center",
              width: 120,
              fixed: "right",
              render: (_, record) => {
                return (
                  <Space size="middle" className="flex flex-row !gap-x-1">
                    {modalType === ModalType.Submit &&
                      (projectState === "未完结" ||
                        projectState === "已退回") && (
                        <>
                          {(record?.state === "未提交" ||
                            record?.state === "已退回") && (
                            <Tooltip title="编辑">
                              <Button
                                style={BTN_STYLE}
                                onClick={() => handleEditYfOne(record)}
                              >
                                <Edit size={16} />
                              </Button>
                            </Tooltip>
                          )}
                          {(record?.state === "未提交" ||
                            record?.state === "已退回") && (
                            <Tooltip title="发起复核">
                              <Button
                                style={BTN_STYLE}
                                onClick={() => handleSubmitYF(record)}
                              >
                                <Chat size={16} />
                              </Button>
                            </Tooltip>
                          )}

                          {record?.state !== "审批通过" &&
                            record?.state !== "待复核" && (
                              <Tooltip title="删除">
                                <Popconfirm
                                  title="是否删除？"
                                  okButtonProps={OK_BTN_PROPS}
                                  placement="bottom"
                                  getPopupContainer={POPUP_TO_BODY}
                                  onConfirm={() => handleDeleteYF(record.id)}
                                >
                                  <Button style={BTN_STYLE}>
                                    <Trash size={16} color="#ff4d4f" />
                                  </Button>
                                </Popconfirm>
                              </Tooltip>
                            )}
                        </>
                      )}
                    {modalType === ModalType.Submit &&
                      record?.yfCollection === "1" && (
                        <Tooltip title={<span>付款申请</span>}>
                          <Button
                            onClick={() => setYFRecord(record)}
                            style={BTN_STYLE}
                          >
                            <Wallet size={16} />
                          </Button>
                        </Tooltip>
                      )}
                    {modalType === ModalType.Submit &&
                      record?.state === "待复核" && (
                        <Tooltip title={<span>撤回</span>}>
                          <Button
                            onClick={() => handleWithdrawYF(record.id)}
                            style={BTN_STYLE}
                          >
                            <Stop size={16} />
                          </Button>
                        </Tooltip>
                      )}

                    {modalType === ModalType.FH &&
                      record.state !== "审批通过" && (
                        <>
                          {record?.state === "待复核" && (
                            <Tooltip title="通过复核">
                              <Popconfirm
                                title="是否通过复核？"
                                okButtonProps={OK_BTN_PROPS}
                                placement="bottom"
                                getPopupContainer={POPUP_TO_BODY}
                                onConfirm={() => handleApproveYFToYW(record.id)}
                              >
                                <Button style={BTN_STYLE}>
                                  <CheckCircle size={16} />
                                </Button>
                              </Popconfirm>
                            </Tooltip>
                          )}
                        </>
                      )}

                    {modalType === ModalType.FH &&
                      (projectState === "未完结" ||
                        projectState === "已退回") &&
                      record.state !== "未提交" &&
                      record.state !== "已退回" && (
                        <Tooltip title="退回">
                          <Popconfirm
                            title="是否退回申请？"
                            okButtonProps={OK_BTN_PROPS}
                            placement="bottom"
                            getPopupContainer={POPUP_TO_BODY}
                            onConfirm={() => {
                              setRejectId(record.id);
                              setRejectType("YF");
                            }}
                          >
                            <Button style={BTN_STYLE}>
                              <Stop size={16} />
                            </Button>
                          </Popconfirm>
                        </Tooltip>
                      )}
                    {modalType === ModalType.Approve &&
                      record.state !== "审批通过" && (
                        <>
                          {record?.state === "待业务审批" && (
                            <Tooltip title="批准">
                              <Popconfirm
                                title="是否通过审批？"
                                okButtonProps={OK_BTN_PROPS}
                                placement="bottom"
                                getPopupContainer={POPUP_TO_BODY}
                                onConfirm={() => handleApproveYF(record.id)}
                              >
                                <Button style={BTN_STYLE}>
                                  <CheckCircle size={16} />
                                </Button>
                              </Popconfirm>
                            </Tooltip>
                          )}
                        </>
                      )}

                    {modalType === ModalType.Approve &&
                      (projectState === "未完结" ||
                        projectState === "已退回") &&
                      record.state !== "未提交" &&
                      record.state !== "已退回" && (
                        <Tooltip title="退回">
                          <Popconfirm
                            title="是否退回申请？"
                            okButtonProps={OK_BTN_PROPS}
                            placement="bottom"
                            getPopupContainer={POPUP_TO_BODY}
                            onConfirm={() => {
                              setRejectId(record.id);
                              setRejectType("YF");
                            }}
                          >
                            <Button style={BTN_STYLE}>
                              <Stop size={16} />
                            </Button>
                          </Popconfirm>
                        </Tooltip>
                      )}

                    {modalType === ModalType.PAYMENTCW && (
                      <Tooltip title="编辑">
                        <Button
                          style={BTN_STYLE}
                          onClick={() => handleEditYfOne(record)}
                        >
                          <Edit size={16} />
                        </Button>
                      </Tooltip>
                    )}

                    <Tooltip title={<span>查看审核日志</span>}>
                      <Button
                        onClick={() => handleLogs(record.id)}
                        style={BTN_STYLE}
                      >
                        <Calendar size={16} />
                      </Button>
                    </Tooltip>
                  </Space>
                );
              },
            },
          ];

    return (
      <div>
        <Table
          bordered
          loading={loading}
          dataSource={record.yf_data}
          columns={littleTableColumn}
          pagination={false}
        />
      </div>
    );
  };

  const baseColumn: TableColumnsType<any> = [
    {
      title: "客户",
      dataIndex: "customName",
      key: "customName",
      align: "center",
    },
    // {
    //   title: "人民币",
    //   // dataIndex: "ysRmb",
    //   key: "ysRmb",
    //   align: "center",
    //   render: (record) => formatNumber(record?.ysRmb),
    // },
    // {
    //   title: "美金",
    //   // dataIndex: "ysDollar",
    //   key: "ysDollar",
    //   align: "center",
    //   render: (record) => formatNumber(record?.ysDollar),
    // },
    {
      title: "金额",
      // dataIndex: "fee",
      key: "fee",
      align: "center",
      render: (record) => formatNumber(record?.fee),
    },
    {
      title: "币种",
      dataIndex: "moneyType",
      key: "moneyType",
      align: "center",
    },
    {
      title: "汇率",
      dataIndex: "ysExrate",
      key: "ysExrate",
      align: "center",
    },
    {
      title: "明细",
      dataIndex: "ysPurpose",
      key: "ysPurpose",
      align: "center",
    },
    switchColumn("对账", "ysChecking", isCheckingSwitch, handleYSChecking),
    switchColumn("开票", "ysInvoice", isPaymentSwitch, handleYSInvoicing),
    switchColumn("收款", "ysCollection", isPaymentSwitch, handleYSCollection),
    {
      title: "审核状态",
      dataIndex: "state",
      align: "center",
      key: "state",
      render: (state: string) => <StateTag text={state} />,
    },
    {
      title: "备注",
      dataIndex: "remark",
      align: "center",
      key: "remark",
    },
  ];

  const columns: TableColumnsType<any> =
    modalType === ModalType.OTHERS ||
    modalType === ModalType.OTHERS_APPROVE ||
    modalType === ModalType.CW_APPROVE
      ? baseColumn
      : [
          ...baseColumn,
          {
            title: "操作",
            align: "center",
            width: 120,
            fixed: "right",
            key: "action",
            render: (_, record) => {
              return (
                <Space size="middle" className="flex flex-row !gap-x-1">
                  {modalType === ModalType.Submit && (
                    <>
                      {(projectState === "未完结" ||
                        projectState === "已退回") &&
                        (record?.state === "未提交" ||
                          record?.state === "已退回") && (
                          <Tooltip title="编辑">
                            <Button
                              style={BTN_STYLE}
                              onClick={() => handleEditYsOne(record)}
                            >
                              <Edit size={16} />
                            </Button>
                          </Tooltip>
                        )}
                      {(projectState === "未完结" ||
                        projectState === "已退回") && (
                        <Tooltip title="添加应付">
                          <Button
                            style={BTN_STYLE}
                            onClick={() => handleYfAddClick(record)}
                          >
                            <PlusSquare size={16} />
                          </Button>
                        </Tooltip>
                      )}
                      {(projectState === "未完结" ||
                        projectState === "已退回") &&
                        (record?.state === "未提交" ||
                          record?.state === "已退回") && (
                          <Tooltip title="发起复核">
                            <Popconfirm
                              title="发起复核？"
                              okButtonProps={OK_BTN_PROPS}
                              placement="bottom"
                              getPopupContainer={POPUP_TO_BODY}
                              onConfirm={() => handleSubmitYS(record)}
                            >
                              <Button
                                style={BTN_STYLE}
                                // onClick={() => handleSubmitYS(record)}
                              >
                                <Chat size={16} />
                              </Button>
                            </Popconfirm>
                          </Tooltip>
                        )}
                      {(projectState === "未完结" ||
                        projectState === "已退回") &&
                        record?.state === "待复核" && (
                          <Tooltip title="撤回">
                            <Popconfirm
                              title="是否撤回？"
                              okButtonProps={OK_BTN_PROPS}
                              placement="bottom"
                              getPopupContainer={POPUP_TO_BODY}
                              onConfirm={() => handleWithdrawYS(record.id)}
                            >
                              <Button style={BTN_STYLE}>
                                <Stop size={16} />
                              </Button>
                            </Popconfirm>
                          </Tooltip>
                        )}
                      {(projectState === "未完结" ||
                        projectState === "已退回") &&
                        record?.state !== "审批通过" &&
                        record?.state !== "待审批" && (
                          <Tooltip title="删除">
                            <Popconfirm
                              title="是否删除？"
                              okButtonProps={OK_BTN_PROPS}
                              placement="bottom"
                              getPopupContainer={POPUP_TO_BODY}
                              onConfirm={() => handleDeleteYS(record.id)}
                            >
                              <Button style={BTN_STYLE}>
                                <Trash size={16} color="#ff4d4f" />
                              </Button>
                            </Popconfirm>
                          </Tooltip>
                        )}
                    </>
                  )}
                  {modalType === ModalType.PAYMENTCW && (
                    <Tooltip title="编辑">
                      <Button
                        style={BTN_STYLE}
                        onClick={() => handleEditYsOne(record)}
                      >
                        <Edit size={16} />
                      </Button>
                    </Tooltip>
                  )}
                  {modalType === ModalType.FH &&
                    record.state !== "审批通过" &&
                    record?.state === "待复核" && (
                      <Tooltip title="通过复核">
                        <Popconfirm
                          title="是否通过复核？"
                          okButtonProps={OK_BTN_PROPS}
                          placement="bottom"
                          getPopupContainer={POPUP_TO_BODY}
                          onConfirm={() => handleApproveYSToYW(record.id)}
                        >
                          <Button style={BTN_STYLE}>
                            <CheckCircle size={16} />
                          </Button>
                        </Popconfirm>
                      </Tooltip>
                    )}
                  {modalType === ModalType.FH &&
                    (projectState === "未完结" || projectState === "已退回") &&
                    record.state !== "未提交" &&
                    record.state !== "已退回" && (
                      <Tooltip title="退回">
                        <Popconfirm
                          title="是否退回申请？"
                          placement="bottom"
                          getPopupContainer={POPUP_TO_BODY}
                          okButtonProps={OK_BTN_PROPS}
                          onConfirm={() => {
                            setRejectId(record.id);
                            setRejectType("YS");
                          }}
                        >
                          <Button style={BTN_STYLE}>
                            <Stop size={16} />
                          </Button>
                        </Popconfirm>
                      </Tooltip>
                    )}
                  {modalType === ModalType.Approve &&
                    record.state !== "审批通过" &&
                    record?.state === "待业务审批" && (
                      <Tooltip title="批准">
                        <Popconfirm
                          title="是否通过审批？"
                          okButtonProps={OK_BTN_PROPS}
                          placement="bottom"
                          getPopupContainer={POPUP_TO_BODY}
                          onConfirm={() => handleApproveYS(record.id)}
                        >
                          <Button style={BTN_STYLE}>
                            <CheckCircle size={16} />
                          </Button>
                        </Popconfirm>
                      </Tooltip>
                    )}
                  {modalType === ModalType.Approve &&
                    (projectState === "未完结" || projectState === "已退回") &&
                    record.state !== "未提交" &&
                    record.state !== "已退回" && (
                      <Tooltip title="退回">
                        <Popconfirm
                          title="是否退回申请？"
                          placement="bottom"
                          getPopupContainer={POPUP_TO_BODY}
                          okButtonProps={OK_BTN_PROPS}
                          onConfirm={() => {
                            setRejectId(record.id);
                            setRejectType("YS");
                          }}
                        >
                          <Button style={BTN_STYLE}>
                            <Stop size={16} />
                          </Button>
                        </Popconfirm>
                      </Tooltip>
                    )}
                  {modalType === ModalType.Submit &&
                    record?.ysInvoice === "1" && (
                      <Tooltip title={<span>开票申请</span>}>
                        <Button
                          onClick={() => setYSRecord(record)}
                          style={BTN_STYLE}
                        >
                          <Wallet size={16} />
                        </Button>
                      </Tooltip>
                    )}
                  <Tooltip title={<span>查看审核日志</span>}>
                    <Button
                      onClick={() => handleLogs(record.id)}
                      style={BTN_STYLE}
                    >
                      <Calendar size={16} />
                    </Button>
                  </Tooltip>
                </Space>
              );
            },
          },
        ];

  const handleYsAddClick = () => {
    setOperation(Operation.Add);
    setYsModalOpen(true);
  };

  const handleEditYsOne = async (record: any) => {
    setOperation(Operation.Edit);
    setYsEditId(record.id);
    form.setFieldsValue(record);
    setYsModalOpen(true);
  };

  const handleYsOk = async () => {
    form.validateFields().then(async () => {
      const values = form.getFieldsValue();
      const params = {
        ...values,
        ysDate: dayjs(values.ysDate).format("YYYY-MM-DD"),
        moneyType: values.moneyType?.label || values.moneyType,
      };
      const { code } =
        operation === Operation.Add
          ? await addProjectYS({ ...params, projectId: projectId })
          : await updateProjectYS(ysEditId, params);

      if (code === 200) {
        setYsModalOpen(false);
        await refreshList();
        message.success(operation === Operation.Add ? "添加成功" : "编辑成功");
      }
    });
  };

  const customerFilterOption = (
    input: string,
    option?: { label: string; value: string },
  ) => (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  const supplierFilterOption = (
    input: string,
    option?: { label: string; value: string },
  ) => (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  const handleYSMoneyTypeChange = async ({ value }: any) => {
    const res = await getExchangeRateList(
      dayjs(projectDate).format("YYYY-MM"),
      1,
      1,
      value,
    );
    form.setFieldValue("ysExrate", res?.entity?.data[0]?.exchangeRate);
  };

  const handleYFMoneyTypeChange = async ({ value }: any) => {
    const res = await getExchangeRateList(
      dayjs(projectDate).format("YYYY-MM"),
      1,
      1,
      value,
    );
    form1.setFieldValue("yfExrate", res?.entity?.data[0]?.exchangeRate);
  };

  const title = <BuildTitle title="应收应付列表" userName={userName} />;

  return (
    <>
      <Modal
        open={!!projectId}
        onCancel={onClose}
        centered
        footer={null}
        destroyOnClose
        title={title}
        style={{ minWidth: "90%" }}
        styles={{ body: { height: "800px", overflowY: "auto" } }}
        maskClosable={false}
      >
        {modalType === ModalType.Submit &&
          (projectState === "未完结" || projectState === "已退回") && (
            <>
              <Button
                onClick={handleYsAddClick}
                type="primary"
                style={{
                  marginBottom: 16,
                  marginTop: 16,
                  background: "#198348",
                  width: "100px",
                }}
              >
                添加应收
              </Button>
            </>
          )}

        <Table
          bordered
          loading={loading}
          dataSource={data?.entity?.data}
          columns={columns}
          expandable={{
            expandedRowRender: (record) => expandedRowRender(record),
            defaultExpandedRowKeys: ["0"],
            // expandRowByClick: true,
            indentSize: 300,
          }}
          pagination={{
            total: data?.entity.total,
            showTotal: (total) => `共 ${total} 条`,
            showSizeChanger: true,
            onChange: async (page) => {
              setPage(page);
            },
            onShowSizeChange: async (page, size) => {
              setPage(page);
              setPageSize(size);
            },
          }}
          className={clsx(modalType !== ModalType.Submit && "mt-10")}
        />

        {/* 应收弹窗 */}
        <Modal
          centered
          destroyOnClose
          open={ysModalOpen}
          title={operation === Operation.Add ? "添加应收" : "编辑应收"}
          onOk={handleYsOk}
          okButtonProps={{ style: { background: "#198348" } }}
          // confirmLoading={confirmLoading}
          onCancel={() => setYsModalOpen(false)}
          afterClose={() => form.resetFields()}
          style={{ minWidth: "650px" }}
          maskClosable={false}
        >
          <Form
            form={form}
            labelCol={{ span: 3 }}
            wrapperCol={{ span: 20 }}
            layout={"horizontal"}
          >
            <Form.Item
              label="客户"
              name="customId"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "客户名称不能为空" }]}
            >
              <Select
                showSearch
                placeholder="选择客户"
                optionFilterProp="children"
                filterOption={customerFilterOption}
                options={customer?.map((con: any) => ({
                  label: con.name,
                  value: con.id,
                }))}
              />
            </Form.Item>
            {/* <Form.Item label="人民币" name="ysRmb">
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item label="美金" name="ysDollar">
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item> */}

            <Form.Item
              label="金额"
              name="fee"
              rules={[{ required: true, message: "金额不能为空" }]}
            >
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item
              label="币种"
              name="moneyType"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "币种不能为空" }]}
            >
              <Select
                showSearch
                labelInValue
                placeholder="选择币种"
                optionFilterProp="children"
                filterOption={customerFilterOption}
                onChange={handleYSMoneyTypeChange}
                options={moneyTypes?.map((con: any) => ({
                  label: con.dictLabel,
                  value: con.dictLabel,
                }))}
              ></Select>
            </Form.Item>
            <Form.Item label="汇率" name="ysExrate">
              <InputNumber
                defaultValue={1}
                placeholder="请输入汇率"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item
              label="明细"
              name="ysPurpose"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "明细不能为空" }]}
            >
              <Input.TextArea placeholder="明细" maxLength={100} />
            </Form.Item>
            <Form.Item label="备注" name="remark">
              <Input.TextArea
                autoSize={{ minRows: 2, maxRows: 10 }}
                placeholder="备注"
                // maxLength={100}
              />
            </Form.Item>
          </Form>
        </Modal>

        {/* 应付弹窗 */}
        <Modal
          centered
          destroyOnClose
          open={yfModalOpen}
          title={operation === Operation.Add ? "添加应付" : "编辑应付"}
          onOk={handleYfOk}
          okButtonProps={{ style: { background: "#198348" } }}
          // confirmLoading={confirmLoading}
          onCancel={() => setYfModalOpen(false)}
          afterClose={() => form1.resetFields()}
          style={{ minWidth: "650px" }}
          maskClosable={false}
        >
          <Form
            form={form1}
            labelCol={{ span: 3 }}
            wrapperCol={{ span: 20 }}
            layout={"horizontal"}
          >
            <Form.Item
              label="供应商"
              name="supplierId"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "供应商名称不能为空" }]}
            >
              <Select
                showSearch
                placeholder="选择供应商"
                optionFilterProp="children"
                filterOption={supplierFilterOption}
                options={suppliers?.map((con: any) => ({
                  label: con.name,
                  value: con.id,
                }))}
              />
            </Form.Item>
            {/* <Form.Item label="人民币" labelCol={{ span: 5 }} name="yfRmb">
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item label="美金" labelCol={{ span: 5 }} name="yfDollar">
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item> */}
            <Form.Item
              label="金额"
              name="fee"
              rules={[{ required: true, message: "金额不能为空" }]}
            >
              <InputNumber
                defaultValue={0}
                placeholder="请输入金额"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item
              label="币种"
              name="moneyType"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "币种不能为空" }]}
            >
              <Select
                showSearch
                labelInValue
                placeholder="选择币种"
                optionFilterProp="children"
                filterOption={customerFilterOption}
                onChange={handleYFMoneyTypeChange}
                options={moneyTypes?.map((con: any) => ({
                  label: con.dictLabel,
                  value: con.dictLabel,
                }))}
              ></Select>
            </Form.Item>
            <Form.Item label="汇率" name="yfExrate">
              <InputNumber
                defaultValue={1}
                placeholder="请输入汇率"
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item
              label="明细"
              name="yfPurpose"
              validateTrigger="onBlur"
              rules={[{ required: true, message: "明细不能为空" }]}
            >
              <Input.TextArea placeholder="明细" maxLength={100} />
            </Form.Item>
            <Form.Item label="备注" name="remark">
              <Input.TextArea
                autoSize={{ minRows: 2, maxRows: 10 }}
                placeholder="备注"
              />
            </Form.Item>
            <Form.Item
              label="预留利润名称"
              labelCol={{ span: 5 }}
              name="ylProfitName"
            >
              <Input placeholder="预留利润名称" />
            </Form.Item>
            <Form.Item
              label="预留利润金额"
              labelCol={{ span: 5 }}
              name="ylProfitMoney"
            >
              <InputNumber
                defaultValue={0}
                placeholder="预留利润金额"
                className="w-full"
              />
            </Form.Item>
          </Form>
        </Modal>
      </Modal>

      <Modal
        centered
        destroyOnClose
        footer={null}
        title={"审核日志"}
        open={!!logs}
        style={{ minWidth: "650px" }}
        onCancel={() => setLogs(undefined)}
        maskClosable={false}
      >
        <List
          pagination={{ position: "bottom", align: "end" }}
          dataSource={logs}
          renderItem={(item: any, index) => (
            <List.Item>
              <List.Item.Meta
                avatar={
                  <Avatar
                    src={`https://xsgames.co/randomusers/avatar.php?g=pixel&key=${index}`}
                  />
                }
                title={item.state}
                description={`${item.userName} ${item.createTime} 备注：${
                  item.remark || ""
                } `}
              />
            </List.Item>
          )}
        />
      </Modal>

      {!!rejectId && (
        <RejectModal
          open={!!rejectId}
          onClose={() => setRejectId(undefined)}
          onReject={(value) => handleRejectOne(rejectId, value)}
        />
      )}

      {!!YSRecord && (
        <YSDrawer ysRecord={YSRecord} onClose={() => setYSRecord(undefined)} />
      )}

      {!!YFRecord && (
        <YFDrawer yfRecord={YFRecord} onClose={() => setYFRecord(undefined)} />
      )}
    </>
  );
};

export default Item;
