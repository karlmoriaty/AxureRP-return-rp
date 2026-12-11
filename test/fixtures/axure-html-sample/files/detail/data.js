// 合成测试夹具：详情页 data.js
// 覆盖：宽松解析（注释 + 尾随逗号）、无 objectPaths 时的扁平模式、显式 text 字段
$axure.loadCurrentPage({
  url: "detail.html",
  page: {
    name: "详情",
    style: { fill: 4294572795 },
    diagram: {
      objects: [
        {
          id: "u1",
          label: "容器",
          type: "shape",
          style: {
            location: { x: 20, y: 20 },
            size: { width: 300, height: 160 },
            fill: { fillType: 0, color: 4294967295 },
            /* 卡片圆角 */
            cornerRadius: 6,
          },
        },
        {
          id: "u2",
          label: "详情标题",
          type: "text",
          text: "详情页标题",
          style: {
            location: { x: 40, y: 48 },
            size: { width: 260, height: 28 },
            fontSize: 20,
            bold: true,
            color: 4280232247,
          },
        },
      ],
    },
  },
});
