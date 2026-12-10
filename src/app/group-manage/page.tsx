import { Suspense } from "react";
import { GroupManage } from "./GroupManage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <GroupManage />
    </Suspense>
  );
}
