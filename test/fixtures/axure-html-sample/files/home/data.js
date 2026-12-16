// 合成测试夹具：首页 data.js
// 覆盖：母版引用展开、HTML 文本回填（u2/u3/u5）、矩形/分隔线/圆形、
//       图片成功与缺图降级、visible:false 跳过、动态面板首状态
$axure.loadCurrentPage({
  url: "home.html",
  page: {
    name: "首页",
    style: { fill: 4294967295 },
    diagram: {
      objects: [
        {
          id: "u1",
          label: "页头",
          type: "master",
          widgetType: "Axure:ReferenceDiagramObject",
          referenceMaster: "页头",
          style: {
            location: { x: 0, y: 0 },
            size: { width: 400, height: 48 },
          },
        },
        {
          id: "u2",
          label: "主标题",
          type: "text",
          style: {
            location: { x: 24, y: 64 },
            size: { width: 352, height: 36 },
            fontSize: 26,
            bold: true,
            color: 4280232247,
            textAlign: 0,
          },
        },
        {
          id: "u3",
          label: "说明文字",
          type: "text",
          style: {
            location: { x: 24, y: 108 },
            size: { width: 352, height: 40 },
            fontSize: 14,
            color: 4281545523,
            lineHeight: 22,
            letterSpacing: 0.5,
          },
        },
        {
          id: "u4",
          label: "卡片",
          type: "shape",
          style: {
            location: { x: 24, y: 170 },
            size: { width: 352, height: 96 },
            fill: { fillType: 0, color: 4294178038 },
            cornerRadius: 8,
            borderWidth: 1,
            borderColor: 4294967295,
          },
        },
        {
          id: "u5",
          label: "卡片标题",
          type: "text",
          style: {
            location: { x: 16, y: 16 },
            size: { width: 200, height: 24 },
            fontSize: 16,
            bold: true,
            color: 4280232247,
          },
        },
        {
          id: "u6",
          label: "分隔线",
          shapeType: "horizontalLine",
          style: {
            location: { x: 24, y: 290 },
            size: { width: 352, height: 1 },
            lineColor: 4281348144,
          },
        },
        {
          id: "u7",
          label: "头像",
          shapeType: "ellipse",
          style: {
            location: { x: 300, y: 60 },
            size: { width: 48, height: 48 },
            fill: { fillType: 0, color: 4280640491 },
            borderWidth: 2,
            borderColor: 4294967295,
          },
        },
        {
          id: "u8",
          label: "Logo 图片",
          type: "image",
          style: {
            location: { x: 24, y: 220 },
            size: { width: 64, height: 32 },
            fill: { fillType: 3, image: "images/logo.png" },
          },
        },
        {
          id: "u9",
          label: "隐藏备注",
          type: "text",
          visible: false,
          text: "不应出现在 spec 中",
          style: {
            location: { x: 24, y: 260 },
            size: { width: 200, height: 20 },
          },
        },
        {
          id: "u10",
          label: "动态面板",
          type: "dynamicPanel",
          style: {
            location: { x: 24, y: 300 },
            size: { width: 352, height: 80 },
          },
          states: [
            {
              name: "状态1",
              diagram: {
                objects: [
                  {
                    id: "u10a",
                    label: "面板文本",
                    type: "text",
                    text: "面板内文本",
                    style: {
                      location: { x: 16, y: 20 },
                      size: { width: 200, height: 24 },
                      fontSize: 15,
                      color: 4281545523,
                      lineHeight: "24px",
                    },
                  },
                ],
              },
            },
            {
              name: "状态2",
              diagram: {
                objects: [
                  {
                    id: "u10b",
                    label: "状态二文本",
                    type: "text",
                    text: "第二个状态",
                    style: {
                      location: { x: 16, y: 20 },
                      size: { width: 200, height: 24 },
                    },
                  },
                ],
              },
            },
          ],
        },
        {
          id: "u11",
          label: "缺失图片",
          type: "image",
          style: {
            location: { x: 240, y: 220 },
            size: { width: 64, height: 32 },
            fill: { fillType: 3, image: "images/missing.png" },
          },
        },
        {
          id: "u12",
          label: "渐变条",
          type: "shape",
          style: {
            location: { x: 24, y: 252 },
            size: { width: 200, height: 32 },
            cornerRadius: 6,
            fill: {
              fillType: 1,
              colorStops: [
                { position: 0, color: 4294901760 },
                { position: 100, color: 4278190335 },
              ],
            },
          },
        },
      ],
      objectPaths: {
        u1: ["u1"],
        u2: ["u2"],
        u3: ["u3"],
        u4: ["u4"],
        u5: ["u4", "u5"],
        u6: ["u6"],
        u7: ["u7"],
        u8: ["u8"],
        u9: ["u9"],
        u10: ["u10"],
        u10a: ["u10", "u10a"],
        u10b: ["u10", "u10b"],
        u11: ["u11"],
        u12: ["u12"],
      },
    },
  },
  interactionMap: {
    // 卡片：OnClick → linkWindow 跳转到详情页（页面跳转），外加一个非跳转动作（应被跳过并计数）
    u4: [
      {
        event: "OnClick",
        actions: [
          { action: "linkWindow", targetType: 1, targetPage: "详情", targetUrl: "detail.html", windowType: 0 },
          { action: "setVarValue", targetVariable: "visited", value: "1" },
        ],
      },
    ],
  },
});
