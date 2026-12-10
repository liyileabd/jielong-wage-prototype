/** @type {import('next').NextConfig} */
const relativeAssets = process.env.REL_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: false,
  env: {
    NEXT_PUBLIC_REL_EXPORT: relativeAssets ? "1" : "0",
  },
  // 产物要放进 Open Design 的「项目名/」子路径下预览，
  // 页面都是同目录的 xxx.html，所以资源按同目录相对引用
  assetPrefix: relativeAssets ? "./" : undefined,
  images: { unoptimized: true },
};

export default nextConfig;
