import { useEffect, useState, useRef, useMemo } from "react";
import {
  Button,
  Space,
  DatePicker,
  message,
  Tooltip,
  Popconfirm,
  Popover,
  Checkbox,
} from "antd";
import {
  Calendar,
  Eye,
  Stop,
  CheckCircle,
  Grid,
  Chart,
  Gift,
  Rocket,
} from "reicon-react";
import {
  getProjectsFHList,
  logsOne,
  exportProject,
  approveOne,
  rejectOne,
  FHOne,
  transProject,
} from "@/restApi/project";
import { ModalType } from "@/types";
import { getDictById } from "@/restApi/dict";
import { getCustomersList } from "@/restApi/customer";
import YSYFModal from "@/components/YSYFModal";
import StateTag, { STATE_TEXT_COLORS } from "@/components/StateTag";
import RejectModal from "@/components/RejectModal";
import AuditLogModal from "@/components/AuditLogModal";
import TransModal from "@/components/TransModal";
import MoreButton from "@/components/MoreButton";
import { formatNumber } from "@/utils";
import ProjectYWStaticModal from "@/components/ProjectYWStaticModal";
import ResizeTable from "@/components/ResizeTable";
import clsx from "clsx";
import SearchInput from "@/components/SearchInput";
import { useOperatorFilters } from "@/components/OperatorFilter";
import { getUserInfo } from "@/utils/auth";

const Project = () => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchValue, setSearchValue] = useState("");
  const [searchNumValue, setSearchNumValue] = useState("");

  const [logs, setLogs] = useState();

  const [customer, setCustomer] = useState();

  const [fileName, setFileName] = useState();

  const [loading, setLoading] = useState(true);

  const [dict, setDict] = useState();

  const [projectId, setProjectId] = useState();

  const [rejectId, setRejectId] = useState();
  const [detail, setDetail] = useState();
  const [normalTransId, setNormalTransId] = useState<string>("");
  const [leaveTransId, setLeaveTransId] = useState<string>("");

  const [projectDateSort, setProjectDateSort] = useState();
  const [productId, setProductId] = useState();
  const [projectType, setProjectType] = useState();
  const [projectBrand, setProjectBrand] = useState();
  const [projectState, setProjectState] = useState();
  const [customerId, setCustomerId] = useState();
  const [date, setDate] = useState(""); //发运日期
  const [projectYear, setProjectYear] = useState(); //项目年份
  const [trainNumName, setTrainNumName] = useState("");
  const [userId, setUserId] = useState("");

  const operatorFilters = useOperatorFilters();
  const hasMoveRight = !!getUserInfo()?.businessGroupId;

  const [staticModal, setStaticModal] = useState(false);

  const [exportEnabled, setExportEnabled] = useState(true);

  const [businessGroupId, setBusinessGroupId] = useState();
  const [businessLineId, setBusinessLineId] = useState();

  useEffect(() => {
    (async () => {
      const res = await getDictById();
      const customer = await getCustomersList(1, 1000);
      setDict(res.entity);
      setCustomer(customer.entity.data);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!customer || !Array.isArray(customer)) return;
      const data = await getProjectsFHList(
        page,
        pageSize,
        searchValue,
        searchNumValue,
        projectDateSort,
        productId,
        projectType,
        projectBrand,
        projectState,
        customerId,
        date,
        businessGroupId,
        businessLineId,
        projectYear,
        trainNumName,
        userId,
      );
      // const file = await exportProject();
      setLoading(false);
      setData(data);
      // setFileName(file.msg);
    })();
  }, [
    page,
    pageSize,
    searchValue,
    searchNumValue,
    projectDateSort,
    productId,
    projectType,
    projectBrand,
    projectState,
    customerId,
    date,
    businessGroupId,
    businessLineId,
    projectYear,
    trainNumName,
    userId,
    customer,
  ]);

  const option = useMemo(() => {
    return {
      title: { text: "项目图", left: "center" },
      tooltip: {
        trigger: "axis",
      },
      legend: {
        data: ["收入小计", "成本小计", "利润", "扣除后利润"],
        show: true,
        right: "20px",
        orient: "vertical",
      },
      yAxis: {
        type: "category",
        data: data?.entity?.data?.map((c) => c.name),
        axisPointer: {
          type: "shadow",
        },
        axisLabel: {
          rotate: 45,
        },
      },
      xAxis: {
        type: "value",
      },
      series: [
        {
          data: data?.entity?.data?.map((c) => c.proIncome),
          type: "bar",
          name: "收入小计",
        },
        {
          data: data?.entity?.data?.map((c) => c.proCost),
          type: "bar",
          name: "成本小计",
        },
        {
          data: data?.entity?.data?.map((c) => c.profit),
          type: "bar",
          name: "利润",
        },
        {
          data: data?.entity?.data?.map((c) => c.deductProfit),
          type: "bar",
          name: "扣除后利润",
        },
      ],
    };
  }, [data]);

  // useEffect(() => {
  //   const chart = echarts.init(chartRef.current);

  //   chart.setOption(option);

  //   return () => {
  //     chart.dispose();
  //   };
  // }, [option]);

  const handleLogsOne = async (id: string) => {
    const res = await logsOne(id);
    setLogs(res.entity.data);
  };

  const handleApproveOne = async (id) => {
    await FHOne(id);
    message.success({ content: "复核完成", type: "success" });
    setDetail(undefined);
    const data = await getProjectsFHList(
      page,
      pageSize,
      searchValue,
      searchNumValue,
      projectDateSort,
      productId,
      projectType,
      projectBrand,
      projectState,
      customerId,
      date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    );
    setData(data);
    setLoading(false);
  };

  const handleRejectOne = async (projectId: string, remark: string) => {
    await rejectOne(projectId, remark, "FH");
    message.success({ content: "复核退回", type: "success" });
    setRejectId(undefined);
    const data = await getProjectsFHList(
      page,
      pageSize,
      searchValue,
      searchNumValue,
      projectDateSort,
      productId,
      projectType,
      projectBrand,
      projectState,
      customerId,
      date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    );
    setData(data);
    setLoading(false);
  };

  const handleNormalTrans = async (transUserId: string) => {
    await transProject(normalTransId, transUserId, 1);
    const data = await getProjectsFHList(
      page,
      pageSize,
      searchValue,
      searchNumValue,
      projectDateSort,
      productId,
      projectType,
      projectBrand,
      projectState,
      customerId,
      date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    );
    setData(data);
    setLoading(false);
    setNormalTransId("");
    message.success("普通转移成功");
  };

  const handleLeaveTrans = async (transUserId: string) => {
    await transProject(leaveTransId, transUserId, 0);
    const data = await getProjectsFHList(
      page,
      pageSize,
      searchValue,
      searchNumValue,
      projectDateSort,
      productId,
      projectType,
      projectBrand,
      projectState,
      customerId,
      date,
      businessGroupId,
      businessLineId,
      projectYear,
      trainNumName,
      userId,
    );
    setData(data);
    setLoading(false);
    setLeaveTransId("");
    message.success("离职转移成功");
  };

  const handleExport = async () => {
    setExportEnabled(false);
    try {
      const file = await exportProject();
      setExportEnabled(true);
      window.open(
        `http://115.175.21.89/zhc/common/download?fileName=${file.msg}&delete=false`,
      );
    } catch {}
  };

  const stateFilters = [
    {
      text: "未完结",
      value: "0",
    },
    {
      text: "待复核",
      value: "01",
    },
    {
      text: "待完结审批",
      value: "1",
    },
    {
      text: "已完结",
      value: "2",
    },
    {
      text: "已退回",
      value: "-1",
    },
  ];

  const customerFilters = useMemo(() => {
    return customer?.map((item) => ({
      text: item.name,
      value: item.id,
    }));
  }, [customer]);

  const columns = useMemo(() => {
    return [
      {
        label: "项目编号",
        value: "项目编号",
        title: "项目编号",
        dataIndex: "projectNum",
        align: "center",
        fixed: "left",
        key: "projectNum",
      },
      {
        label: "项目名称",
        value: "项目名称",
        title: "项目名称",
        dataIndex: "name",
        align: "center",
        fixed: "left",
        key: "name",
        ellipsis: {
          showTitle: false,
        },
        render: (name) => (
          <Tooltip placement="topLeft" title={name}>
            {name}
          </Tooltip>
        ),
      },
      {
        label: "业务品种",
        value: "业务品种",
        title: "业务品种",
        dataIndex: "typeName",
        align: "center",
        key: "typeName",
        filterMultiple: false,
        filters: dict
          ?.find((con) => con.code === "sys_project_type")
          .childList?.map((con) => ({
            value: con.id,
            text: con.dictLabel,
          })),
        filterSearch: true,
        onFilter: (value: string, record) => record.typeId === value,
      },
      {
        label: "客户",
        value: "客户",
        title: "客户",
        dataIndex: "customName",
        align: "center",
        key: "customName",
        ellipsis: {
          showTitle: false,
        },
        render: (customName) => (
          <Tooltip placement="topLeft" title={customName}>
            {customName}
          </Tooltip>
        ),
        filterMultiple: false,
        filters: customerFilters,
        filterSearch: true,
        onFilter: (value: string, record) => record.customId === value,
      },
      {
        title: "业务组",
        label: "业务组",
        value: "业务组",
        dataIndex: "businessGroup",
        align: "center",
        key: "businessGroup",
        filterMultiple: false,
        filters: dict
          ?.find((con) => con.code === "sys_business_group")
          .childList?.map((con) => ({
            value: con.id,
            text: con.dictLabel,
          })),
        filterSearch: true,
        onFilter: (value: string, record) => record.businessGroupId === value,
      },
      {
        title: "业务条线",
        label: "业务条线",
        value: "业务条线",
        dataIndex: "businessLine",
        align: "center",
        key: "businessLine",
        filterMultiple: false,
        filters: dict
          ?.find((con) => con.code === "sys_business_line")
          .childList?.map((con) => ({
            value: con.id,
            text: con.dictLabel,
          })),
        filterSearch: true,
        onFilter: (value: string, record) => record.businessLineId === value,
      },
      {
        label: "品牌",
        value: "品牌",
        title: "品牌",
        dataIndex: "brandName",
        align: "center",
        key: "brandName",
        filterMultiple: false,
        filters: dict
          ?.find((con) => con.code === "sys_project_brand")
          .childList?.map((con) => ({
            value: con.id,
            text: con.dictLabel,
          })),
        filterSearch: true,
        onFilter: (value: string, record) => record.brandId === value,
      },
      {
        label: "货物",
        value: "货物",
        title: "货物",
        dataIndex: "productName",
        align: "center",
        key: "productName",
        filterMultiple: false,
        filters: dict
          ?.find((con) => con.code === "sys_product_type")
          .childList?.map((con) => ({
            value: con.id,
            text: con.dictLabel,
          })),
        filterSearch: true,
        onFilter: (value: string, record) => record.productId === value,
      },
      {
        title: "发运日期",
        label: "发运日期",
        value: "发运日期",
        dataIndex: "projectDate",
        align: "center",
        key: "projectDate",
        sortDirections: ["ascend", "descend"],
        sorter: true,
      },
      {
        label: "服务内容",
        value: "服务内容",
        title: "服务内容",
        dataIndex: "serviceName",
        align: "center",
        key: "serviceName",
      },
      {
        label: "班列号/船名",
        value: "班列号/船名",
        title: "班列号/船名",
        dataIndex: "trainNumName",
        align: "center",
        key: "trainNumName",
      },
      {
        label: "数量",
        value: "数量",
        title: "数量",
        dataIndex: "num",
        align: "center",
        key: "num",
      },
      {
        title: "折合台数",
        label: "折合台数",
        value: "折合台数",
        dataIndex: "eqUnits",
        align: "center",
        key: "eqUnits",
      },
      {
        label: "收入小计",
        value: "收入小计",
        title: "收入小计",
        // dataIndex: "proIncome",
        align: "center",
        key: "proIncome",
        render: (record) => formatNumber(record?.proIncome),
      },
      {
        label: "成本小计",
        value: "成本小计",
        title: "成本小计",
        // dataIndex: "proCost",
        align: "center",
        key: "proCost",
        render: (record) => formatNumber(record?.proCost),
      },
      {
        label: "利润",
        value: "利润",
        title: "利润",
        // dataIndex: "profit",
        align: "center",
        key: "profit",
        render: (record) => formatNumber(record?.profit),
      },
      {
        label: "扣除后利润",
        value: "扣除后利润",
        title: "扣除后利润",
        // dataIndex: "deductProfit",
        align: "center",
        key: "deductProfit",
        render: (record) => formatNumber(record?.deductProfit),
      },
      {
        label: "创建者",
        value: "创建者",
        title: "创建者",
        dataIndex: "creater",
        align: "center",
        key: "creater",
      },
      {
        label: "所属者",
        value: "所属者",
        title: "所属者",
        dataIndex: "userName",
        align: "center",
        key: "userId",
        filterMultiple: false,
        filters: operatorFilters,
        filterSearch: true,
        onFilter: () => true, // 筛选值取自用户 id，过滤由服务端按 userId 完成
      },

      {
        title: "项目状态",
        label: "项目状态",
        value: "项目状态",
        width: 100,
        // dataIndex: "state",
        align: "center",
        key: "state",
        render: (record) => {
          const returnNum = Number(record?.returnNum) || 0;
          const waitApproveNum = Number(record?.waitApproveNum) || 0;
          return (
            <span className="inline-flex flex-wrap items-center justify-center gap-1">
              <StateTag text={record?.state}>
                {record?.state}
                {/* 未完结且待复核数 > 0：括号内数字按「待复核」着色（本页为业务复核环节） */}
                {record?.state === "未完结" && waitApproveNum > 0 ? (
                  <span style={{ color: STATE_TEXT_COLORS.待复核 }}>
                    {`(${waitApproveNum})`}
                  </span>
                ) : (
                  `(${record?.waitApproveNum})`
                )}
              </StateTag>
              {returnNum > 0 && (
                <span
                  className="inline-flex items-center rounded-full bg-red-500 px-1.5 py-px text-[11px] font-medium leading-none text-white"
                  title={`已退回 ${returnNum} 次`}
                >
                  退{returnNum}
                </span>
              )}
            </span>
          );
        },
        filterMultiple: false,
        filters: stateFilters,
        filterSearch: true,
        onFilter: (value: string, record) =>
          record.state ===
          stateFilters.find((item) => value === item.value)?.text,
      },
      {
        title: "备注",
        label: "备注",
        value: "备注",
        dataIndex: "remark",
        align: "center",
        key: "remark",
        ellipsis: {
          showTitle: false,
        },
        render: (remark) => (
          <Tooltip placement="topLeft" title={remark}>
            {remark}
          </Tooltip>
        ),
      },
      {
        label: "操作",
        value: "操作",
        title: "操作",
        align: "center",
        fixed: "right",
        width: 120,
        key: "action",
        render: (_, record: any) => {
          const unSubmit =
            record.state === "未完结" || record.state === "已退回";
          const isApprove = record.state === "待复核";
          // const isFinished = record.state === "已完结";
          const transItems: any[] = hasMoveRight
            ? [
                {
                  key: "normalTrans",
                  label: "普通转移",
                  icon: <Rocket size={16} />,
                  onClick: () => setNormalTransId(record.id),
                },
                {
                  key: "leaveTrans",
                  label: "离职转移",
                  icon: <Gift size={16} />,
                  onClick: () => setLeaveTransId(record.id),
                },
              ]
            : [];
          // 按钮总数 ≤3 时直接平铺，超过才收进「更多」
          const baseCount = 1 + (isApprove ? 1 : 0) + (!unSubmit ? 1 : 0);
          const transInline = baseCount + transItems.length <= 3;
          return (
            <Space
              size="middle"
              className="flex flex-row !gap-x-1 justify-center"
            >
              <Tooltip title="查看应收应付">
                <Button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "3px 5px",
                  }}
                  onClick={() => setProjectId(record.id)}
                >
                  <Eye size={16} />
                </Button>
              </Tooltip>

              {isApprove && (
                <Tooltip title="完成复核">
                  <Popconfirm
                    placement="bottom"
                    getPopupContainer={() => document.body}
                    title="是否通过复核？"
                    okButtonProps={{ style: { backgroundColor: "#198348" } }}
                    onConfirm={() => handleApproveOne(record?.id)}
                  >
                    <Button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "3px 5px",
                      }}
                    >
                      <CheckCircle size={16} />
                    </Button>
                  </Popconfirm>
                </Tooltip>
              )}

              {!unSubmit && (
                <Tooltip title="退回">
                  <Popconfirm
                    title="是否退回申请？"
                    okButtonProps={{ style: { backgroundColor: "#198348" } }}
                    placement="bottom"
                    getPopupContainer={() => document.body}
                    onConfirm={() => setRejectId(record.id)}
                  >
                    <Button
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "3px 5px",
                      }}
                    >
                      <Stop size={16} />
                    </Button>
                  </Popconfirm>
                </Tooltip>
              )}
              {transInline
                ? transItems.map((item) => (
                    <Tooltip title={item.label} key={item.key}>
                      <Button
                        style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "3px 5px",
                        }}
                        onClick={item.onClick}
                      >
                        {item.icon}
                      </Button>
                    </Tooltip>
                  ))
                : transItems.length > 0 && (
                    <Tooltip title="更多">
                      <MoreButton items={transItems} />
                    </Tooltip>
                  )}
            </Space>
          );
        },
      },
    ];
  }, [dict, operatorFilters]);

  const [options, setOptions] = useState(columns.map((c) => c.value));

  const filterOption = (
    input: string,
    option?: { label: string; value: string },
  ) => (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  const onOptionChange = (con) => {
    setOptions(con);
  };

  const displayColumn = useMemo(() => {
    return options.map((con) => {
      return columns.find((item) => {
        return con === item.value;
      });
    });
  }, [options, dict]);

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order === "ascend") {
      setProjectDateSort("0");
    } else if (sorter.order === "descend") {
      setProjectDateSort("1");
    } else {
      setProjectDateSort("");
    }

    setProductId(filters.productName?.[0]);
    setProjectType(filters.typeName?.[0]);
    setProjectBrand(filters.brandName?.[0]);
    setProjectState(filters.state?.[0]);
    setUserId(filters.userId?.[0] ?? "");
    setCustomerId(filters.customName?.[0]);
    setBusinessGroupId(filters.businessGroup?.[0]);
    setBusinessLineId(filters.businessLine?.[0]);
  };

  const handleDateChange = (date, dateString) => {
    setDate(dateString);
  };

  const handleProjectYearChange = (date, dateString) => {
    setProjectYear(dateString);
  };

  return (
    <div className="w-full p-2" style={{ color: "#000" }}>
      <div className="flex flex-row gap-y-3 justify-between my-4 pr-5 sticky top-[0px] z-[100] bg-[#fff]">
        <div className="flex flex-row gap-x-10">
          <div className="flex flex-row gap-x-4">
            <Button
              disabled={!exportEnabled}
              onClick={handleExport}
              type="primary"
              style={{
                // marginBottom: 16,
                background: "#198348",
                height: "40px",
                width: "100px",
              }}
            >
              导出
            </Button>
          </div>

          <div className="flex flex-row gap-x-4">
            <SearchInput
              placeholder="按项目编号搜索"
              onSearch={setSearchNumValue}
            />
            <SearchInput
              placeholder="按项目名称搜索"
              onSearch={setSearchValue}
            />
            <DatePicker
              style={{ minWidth: "180px" }}
              picker="month"
              placeholder="按发运日期搜索"
              onChange={handleDateChange}
            />
            <DatePicker
              style={{ minWidth: "180px" }}
              picker="year"
              placeholder="按项目年份搜索"
              onChange={handleProjectYearChange}
            />
            <SearchInput
              placeholder="按班列号/船名搜索"
              onSearch={setTrainNumName}
            />
          </div>
        </div>

        <Space>
          <Popover
            content={
              <Checkbox.Group
                style={{ display: "flex", flexDirection: "column" }}
                options={columns?.map((c) => ({
                  label: c.label,
                  value: c.value,
                }))}
                defaultValue={columns.map((c) => c.value)}
                onChange={onOptionChange}
              ></Checkbox.Group>
            }
            title="显隐列"
            trigger="click"
          >
            <Grid
              size={22}
              style={{ fontSize: "30px" }}
              className="mr-[10px] hover:text-[#198348]"
            />
          </Popover>
          <Tooltip title="统计数据">
            <Chart
              size={22}
              className="hover:text-[#198348]"
              style={{ fontSize: "30px", cursor: "pointer" }}
              onClick={() => setStaticModal(true)}
            />
          </Tooltip>
        </Space>
      </div>

      <ResizeTable
        bordered
        loading={loading}
        dataSource={data?.entity?.data}
        // scroll={{ scrollToFirstRowOnChange: true, y: "800px" }}
        columns={displayColumn}
        pagination={{
          // 设置总条数
          total: data?.entity?.total,
          // 显示总条数
          showTotal: (total) => `共 ${total} 条`,
          // 是否可以改变 pageSize
          showSizeChanger: true,
          pageSize: pageSize,

          // 改变页码时
          onChange: async (page) => {
            setPage(page);
          },
          // pageSize 变化的回调
          onShowSizeChange: async (page, size) => {
            setPage(page);
            setPageSize(size);
          },
        }}
        onRow={(record) => {
          return {
            onDoubleClick: () => setProjectId(record.id),
          };
        }}
        onChange={handleTableChange}
      />

      <AuditLogModal logs={logs} onClose={() => setLogs(undefined)} />

      {!!projectId && (
        <YSYFModal
          modalType={ModalType.FH}
          projectId={projectId}
          onClose={() => setProjectId(undefined)}
        />
      )}

      {!!rejectId && (
        <RejectModal
          open={!!rejectId}
          onClose={() => setRejectId(undefined)}
          onReject={(value) => handleRejectOne(rejectId, value)}
        />
      )}

      {!!staticModal && (
        <ProjectYWStaticModal
          open={staticModal}
          onCancel={() => {
            setStaticModal(false);
          }}
        />
      )}

      {!!normalTransId && (
        <TransModal
          transId={normalTransId}
          onClose={() => setNormalTransId("")}
          onConfirm={(userId: string) => handleNormalTrans(userId)}
        />
      )}

      {!!leaveTransId && (
        <TransModal
          transId={leaveTransId}
          onClose={() => setLeaveTransId("")}
          onConfirm={(userId: string) => handleLeaveTrans(userId)}
        />
      )}
    </div>
  );
};

export default Project;
