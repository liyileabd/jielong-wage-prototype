import type { WageDeliveryState, WageEmployee } from "@/types";

export function formatMoney(value: number) {
  return value.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function grossPay(employee: WageEmployee) {
  return employee.baseSalary + employee.positionAllowance;
}

export function deductions(employee: WageEmployee) {
  return (
    employee.personalLeaveDeduction +
    employee.sickLeaveDeduction +
    employee.socialSecurity +
    employee.housingFund
  );
}

export function netPay(employee: WageEmployee) {
  return grossPay(employee) - deductions(employee);
}

/** 复制员工数据并重置成待发送状态，用于新建批次和复刻上月。 */
export function createUnsentEmployees(employees: WageEmployee[]) {
  return employees.map((employee) => ({
    ...employee,
    state: "unsent" as const,
    previousState: undefined,
  }));
}

export function stateLabel(state: WageDeliveryState) {
  return {
    unsent: "未发送",
    unread: "未查看",
    read: "已查看",
    revoked: "已撤回",
  }[state];
}

export function titleForMonth(month: string) {
  const [year, value] = month.split("-");
  return `${year}年${Number(value)}月工资条`;
}
