import type { WageEmployee } from "@/types";
import { Icon } from "@/components/ui/Icon";
import { DecisionPoint } from "@/components/decision/DecisionPoint";
import { deductions, formatMoney, grossPay, netPay } from "./wage";
import styles from "./WageDetailView.module.css";

interface WageDetailViewProps {
  employee: WageEmployee;
  dateOrDept: string;
  readOnly?: boolean;
}

const rows = [
  ["baseSalary", "基本工资"],
  ["positionAllowance", "岗位补贴"],
  ["attendanceDays", "应出勤天数"],
  ["personalLeave", "事假"],
  ["sickLeave", "病假"],
  ["personalLeaveDeduction", "事假扣款"],
  ["sickLeaveDeduction", "病假扣款"],
  ["socialSecurity", "个人社保"],
  ["housingFund", "个人公积金"],
] as const;

export function WageDetailView({ employee, dateOrDept, readOnly = false }: WageDetailViewProps) {
  /** 合计区：员工端是「确认」落点，负责人的查看页不挂决策标注 */
  const totals = (
    <>
      <p className={styles.section}>合计</p>
      <div className={styles.list}>
        <div className={styles.row}><span>应发合计</span><span>{formatMoney(grossPay(employee))}</span></div>
        <div className={styles.row}><span>扣款合计</span><span>{formatMoney(deductions(employee))}</span></div>
        <div className={`${styles.row} ${styles.total}`}><span>实发工资</span><span>{formatMoney(netPay(employee))}</span></div>
      </div>
    </>
  );

  return (
    <div className={styles.scroll}>
      <div data-tour="wage-mine-body">
        <div className={styles.person}>
          <span className={styles.avatar}>{employee.name.slice(0, 1)}</span>
          <div>
            <div className={styles.name}>{employee.name}</div>
            <div className={styles.sub}>{dateOrDept}</div>
          </div>
        </div>

        <div className={styles.list}>
          <div className={styles.row}><span>工号</span><span>{employee.no}</span></div>
          <div className={styles.row}><span>部门</span><span>{employee.dept}</span></div>
          <div className={styles.row}><span>职位</span><span>{employee.job}</span></div>
          {rows.map(([key, label]) => {
            const value = employee[key];
            const isInteger = key === "attendanceDays" || key === "personalLeave" || key === "sickLeave";
            return (
              <div className={styles.row} key={key}>
                <span>{label}</span>
                <span>{isInteger ? value : formatMoney(value)}</span>
              </div>
            );
          })}
        </div>

        {readOnly ? (
          <DecisionPoint
            index={3}
            label="员工确认"
            title="是否要做员工确认工资条（签字或点确认）"
          >
            {totals}
          </DecisionPoint>
        ) : (
          totals
        )}

        {readOnly && (
          <p className={styles.readOnly}><Icon name="check" size={13} />仅展示发给你的工资条</p>
        )}
      </div>
    </div>
  );
}
