// 合成测试夹具：Axure HTML 导出（发布 > 生成 HTML 文件）的 document.js
// 覆盖：sitemap 递归页面发现 + 母版定义
$axure.loadDocument({
  sitemap: {
    rootNodes: [
      {
        pageName: "首页",
        url: "home.html",
        children: [
          { pageName: "详情", url: "detail.html", children: [] },
        ],
      },
    ],
  },
  masters: [
    {
      name: "页头",
      diagram: {
        objects: [
          {
            id: "m1",
            label: "页头背景",
            type: "shape",
            style: {
              location: { x: 0, y: 0 },
              size: { width: 400, height: 48 },
              fill: { fillType: 0, color: 4280640491 },
            },
          },
        ],
      },
    },
  ],
});
