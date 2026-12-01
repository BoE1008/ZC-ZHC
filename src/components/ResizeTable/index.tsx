import React, { useCallback, useEffect, useRef } from "react";
import { Table } from "antd";
import type { TableProps } from "antd";

// 表头单元格自定义扩展属性（列宽拖拽用）
interface ResizableCell extends HTMLTableCellElement {
  mouseDown?: boolean;
  oldX?: number;
  oldWidth?: number;
}

/**
 * 把 columns（可能含分组 children）展开成叶子列，
 * 与 colgroup 里 <col> 的顺序一一对应。
 */
const getLeafColumns = (
  columns: any[] = [],
): Array<{ width?: number | string } | undefined> => {
  const leaf: Array<{ width?: number | string } | undefined> = [];
  const walk = (list: any[] = []) => {
    list.forEach((c) => {
      if (c && Array.isArray(c.children)) walk(c.children);
      else leaf.push(c);
    });
  };
  walk(columns);
  return leaf;
};

/** 拖拽时会同步改宽度的目标：每张表的同一列 <col> 与各表当前宽度 */
interface DragTarget {
  table: HTMLTableElement;
  col: HTMLElement;
  width: number;
}

const ResizeTable = ({ columns, ...rest }: TableProps<any>) => {
  // findDOMNode 已废弃，用外层容器 ref 定位内部 <table>
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const columnRef = useRef<ResizableCell | null>(null);
  const dragRef = useRef<DragTarget[] | null>(null);
  // 拖拽/清理时读最新列定义与其余 props（effect 只在挂载时执行一次）
  const columnsRef = useRef<TableProps<any>["columns"]>(columns);
  columnsRef.current = columns;
  const restRef = useRef(rest);
  restRef.current = rest;

  /**
   * 只清「未声明 width」的列；声明过的保留，否则列上配置的 width 会被抹掉。
   * 兼容两类额外列（宽度都保持 antd 计算值、不清动）：
   * - rowSelection / expandable 在最前面多一个选择/展开列；
   * - scroll.y 固定表头时，表头表可能在末尾多一个滚动条占位 col
   *   （是否出现取决于平台滚动条宽度，不能预测，按实际列数判断）。
   * 列数对不上时退回旧行为：全部清空。
   */
  const clearColumnsWidth = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const props = restRef.current;
    const leaf = getLeafColumns((columnsRef.current ?? []) as any[]);
    const frontExtras = props.rowSelection || props.expandable ? 1 : 0;

    const tables = Array.from(container.getElementsByTagName("table"));
    tables.forEach((table) => {
      const colgroup = Array.from(table.children).find(
        (n) => (n as HTMLElement).tagName === "COLGROUP",
      ) as HTMLTableColElement | undefined;
      if (!colgroup) return;
      const cols = Array.from(colgroup.children) as HTMLElement[];
      // 末尾实际多出的列数（滚动条占位等）：0 或 1 才能安全映射
      const trailingExtras = cols.length - frontExtras - leaf.length;
      if (trailingExtras !== 0 && trailingExtras !== 1) {
        cols.forEach((node) => {
          node.style.width = "auto";
        });
        return;
      }
      cols.forEach((node, i) => {
        // 前置选择/展开列与末尾占位列保持 antd 宽度，只处理叶子列区间
        if (i < frontExtras || i >= frontExtras + leaf.length) return;
        const col = leaf[i - frontExtras];
        if (!col?.width) {
          node.style.width = "auto";
        }
      });
    });
  }, []);

  const handleMousedown = useCallback((event: MouseEvent) => {
    const target = event.currentTarget as ResizableCell;
    columnRef.current = target;
    dragRef.current = null;
    if (event.offsetX > target.offsetWidth - 10) {
      target.mouseDown = true;
      target.oldX = event.x;
      target.oldWidth = target.offsetWidth;

      // 记下所有表（固定表头时表头/表体是两张表）中同一列的下标位置，
      // fixed 布局下列宽由 <col> 决定，只改 <th> 的话只有表头会被拉长
      const container = containerRef.current;
      if (container) {
        const index = target.cellIndex;
        const targets: DragTarget[] = [];
        Array.from(container.getElementsByTagName("table")).forEach((t) => {
          const table = t as HTMLTableElement;
          const colgroup = Array.from(table.children).find(
            (n) => (n as HTMLElement).tagName === "COLGROUP",
          ) as HTMLTableColElement | undefined;
          const col = colgroup?.children[index] as HTMLElement | undefined;
          if (col) {
            targets.push({ table, col, width: table.offsetWidth });
          }
        });
        dragRef.current = targets.length ? targets : null;
      }
    }
  }, []);

  const handleMousemove = useCallback((event: MouseEvent) => {
    const target = event.currentTarget as ResizableCell;
    if (event.offsetX > target.offsetWidth - 10) {
      target.style.cursor = "col-resize";
    } else {
      target.style.cursor = "default";
    }
    if (!columnRef.current) {
      columnRef.current = target;
    }
    const column = columnRef.current;
    if (column.mouseDown && column.oldWidth !== undefined) {
      column.style.cursor = "default";
      const diff = event.x - (column.oldX ?? 0);
      // 最小保留 40px，避免拖成 0 宽后无法再拖回
      const nextWidth = Math.max(40, column.oldWidth + diff);
      const delta = nextWidth - column.oldWidth;

      // 同步所有表的该列 <col> 宽度与表宽，保证表头与表体一起拉伸
      const drag = dragRef.current;
      if (drag) {
        drag.forEach(({ table, col, width }) => {
          col.style.width = `${nextWidth}px`;
          table.style.width = `${width + delta}px`;
        });
      }
      column.style.cursor = "col-resize";
    }
  }, []);

  const handleMouseup = useCallback(() => {
    const column = columnRef.current;
    if (column) {
      column.mouseDown = false;
      column.style.cursor = "default";
    }
    dragRef.current = null;
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const table = el.getElementsByTagName("table")[0];
    if (!table) return;
    tableRef.current = table;
    table.setAttribute("data-table-resizable", "true");
    table.id = "rs_tb";

    // 表头单元格挂拖拽事件（mousemove 用捕获阶段，与原实现一致）
    const cells = table.rows[0] ? Array.from(table.rows[0].cells) : [];
    cells.forEach((cell) => {
      cell.addEventListener("mousedown", handleMousedown);
      cell.addEventListener("mousemove", handleMousemove, true);
    });
    table.addEventListener("mouseup", handleMouseup);
    clearColumnsWidth();

    // 卸载时清理事件（原 class 版本未做，这里补上避免泄漏）
    return () => {
      cells.forEach((cell) => {
        cell.removeEventListener("mousedown", handleMousedown);
        cell.removeEventListener("mousemove", handleMousemove, true);
      });
      table.removeEventListener("mouseup", handleMouseup);
    };
  }, [handleMousedown, handleMousemove, handleMouseup, clearColumnsWidth]);

  return (
    <div ref={containerRef}>
      <Table {...rest} columns={columns} />
    </div>
  );
};

export default ResizeTable;
