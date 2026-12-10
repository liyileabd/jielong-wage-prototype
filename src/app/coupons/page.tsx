import { NavBar } from "@/components/layout/NavBar";
import { Empty } from "@/components/ui/Empty";
import styles from "./page.module.css";

export default function CouponsPage() {
  return (
    <div className={styles.page}>
      <NavBar title="我的卡券" />
      <div className={styles.body}>
        <Empty title="还没有卡券" description="开通会员或参与活动后可获得卡券" />
      </div>
    </div>
  );
}
