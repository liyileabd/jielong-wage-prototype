import { h } from "@/lib/nav";

/**
 * 根路径直接落到「群组」页。
 * 新增的工资条挂在群组里，一打开就该看见入口，而不是停在接龙首页。
 *
 * 跳转放在 HTML 里的内联脚本里，一解析就执行：
 * - 不用等 JS 包下载 + hydrate，首屏几乎没有空白等待
 * - 就算缓存里的旧 HTML 引用的 JS 包已经换名（404），跳转照样生效
 * 下面保留 noscript 兜底；dev / 静态导出 / file:// 都能跳。
 * 首页仍在 /home（底部「我的接龙」进得去）。
 */
const TARGET = h("groups", { tab: "group" });

const BOOT_JS = `(function(){try{location.replace(${JSON.stringify(TARGET)});}catch(e){location.replace("./groups.html?tab=group");}})();`;

export default function RootRedirect() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT_JS }} />
      <noscript>
        <meta httpEquiv="refresh" content="0;url=./groups.html?tab=group" />
      </noscript>
      <a href={h("groups", { tab: "group" })}>
        正在进入群组…
      </a>
    </>
  );
}
