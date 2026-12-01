import { useEffect, useState, useRef, useMemo } from "react";
import {
  Button,
  Space,
  DatePicker,
  message,
  Tooltip,
  Popover,
  Checkbox,
} from "antd";
import { Calendar, Eye, Grid, Chart } from "reicon-react";
import {
  getProjectsCWList,
  logsOne,
  exportProject,
  rejectOne,
} from "@/restApi/project";
import { ModalType } from "@/types";
import { getDictById } from "@/restApi/dict";
import { getCustomersList } from "@/restApi/customer";
import YSYFModal from "@/components/YSYFModal";
import StateTag, { STATE_TEXT_COLORS } from "@/components/StateTag";
import RejectModal from "@/components/RejectModal";
import AuditLogModal from "@/components/AuditLogModal";
import { formatNumber } from "@/utils";
import ProjectCWStaticModal from "@/components/ProjectCWStaticModal";
import ResizeTable from "@/components/ResizeTable";
import clsx from "clsx";
import SearchInput from "@/components/SearchInput";
import { useOperatorFilters } from "@/components/OperatorFilter";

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

      const data = await getProjectsCWList(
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

  const handleLogsOne = async (id: string) => {
    const res = await logsOne(id);
    setLogs(res.entity.data);
  };

  const handleRejectOne = async (projectId: string, remark: string) => {
    await rejectOne(projectId, remark);
    message.success({ content: "审核退回", type: "success" });
    setRejectId(undefined);
    const data = await getProjectsCWList(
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
        render: (name: string) => (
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
        render: (customName: string) => (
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
        label: "发运日期",
        value: "发运日期",
        title: "发运日期",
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
                {/* 未完结且待审批数 > 0：括号内数字按「待财务审批」着色（本页为财务审批环节） */}
                {record?.state === "未完结" && waitApproveNum > 0 ? (
                  <span style={{ color: STATE_TEXT_COLORS.待财务审批 }}>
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
        render: (remark: string) => (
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
        key: "action",
        render: (_, record: any) => {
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

        <Space className="flex flex-row !gap-x-[10px]">
          <Tooltip title="显隐列">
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
                className="hover:text-[#198348]"
                style={{ fontSize: "30px", cursor: "pointer" }}
              />
            </Popover>
          </Tooltip>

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
          modalType={ModalType.CW}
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
        <ProjectCWStaticModal
          open={staticModal}
          onCancel={() => {
            setStaticModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Project;
