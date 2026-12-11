"use client";

import { useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { DecisionPoint } from "@/components/decision/DecisionPoint";
import { myWageEmployee } from "@/mocks/data";
import { backTo, h } from "@/lib/nav";
import { WageDetailView } from "@/modules/wage/WageDetailView";
import styles from "./page.module.css";

export function WageMinePage() {
  const params = useSearchParams();
  const title = params.get("title") || "2026年9月工资条";
  const from = params.get("from");
  const backHref = from ? backTo(from) : h("group-detail", { id: "g1" });
  return (
    <div className={styles.page}>
      <NavBar
        title={
          <DecisionPoint
            index={3}
            label="员工确认"
            title="是否要做员工确认工资条（签字或点确认）"
            tagPlace="right"
            inline
          >
            {title}
          </DecisionPoint>
        }
        backHref={backHref}
      />
      <WageDetailView employee={myWageEmployee} dateOrDept="2026-10-25" readOnly />
    </div>
  );
}
