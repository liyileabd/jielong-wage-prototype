"use client";

import { useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { wageBatches } from "@/mocks/data";
import { h } from "@/lib/nav";
import { WageDetailView } from "@/modules/wage/WageDetailView";
import styles from "./page.module.css";

export function WageDetailPage() {
  const params = useSearchParams();
  const employeeId = params.get("id") ?? "w1";
  const employee = wageBatches[0].employees.find((item) => item.id === employeeId) ?? wageBatches[0].employees[0];
  const statusRoute = params.get("month") === "2026-10" ? "wage-status-oct" : "wage-status";

  return (
    <div className={styles.page}>
      <NavBar title="薪资明细" backHref={h(statusRoute, { id: "g1" })} />
      <WageDetailView employee={employee} dateOrDept={employee.dept} />
    </div>
  );
}
