(function (root) {
  "use strict";
  const names = ["蓝鲸", "赤狐", "夜枭", "白兔", "黑猫"];
  const rounds = [
    { title: "薄暮湾", n: 3, rules: [["at", 0, 1], ["left", 2, 1]] },
    { title: "珊瑚港", n: 4, rules: [["apart", 0, 2], ["next", 3, 0], ["left", 3, 2]] },
    { title: "雾灯岛", n: 5, rules: [["far", 4, 1], ["near", 2, 0], ["near", 0, 3], ["next", 1, 2]] },
    { title: "北极星港", n: 5, rules: [["left", 4, 3], ["far", 4, 3], ["near", 2, 1], ["notAt", 4, 0], ["apart", 3, 1]] }
  ];
  function describe([type, a, b]) {
    const x = names[a], y = names[b];
    return {
      at: x + "在 " + (b + 1) + " 号泊位",
      notAt: x + "不在 " + (b + 1) + " 号泊位",
      left: x + "在" + y + "左边",
      next: x + "紧挨着" + y + "，且在它左边",
      near: x + "和" + y + "相邻",
      far: x + "和" + y + "不相邻",
      apart: x + "和" + y + "中间恰好隔一艘船"
    }[type];
  }
  // 请按题面 R1—R5 实现。已提供关卡、视图、输入、引擎和接口。
  function check(rule, slots) {
    // 返回 true、false 或 null。
    return null;
  }
  function solutions(question, fixed = Array(question.n).fill(null)) {
    // 返回满足线索及已有非空位置的所有完整序列。
    return [];
  }
  function game(level=0) {
    const question = rounds[level];
    const slots = Array(question.n).fill(null);
    let pick = null;
    return {
      get board() { return slots.slice(); },
      get selected() { return pick; },
      get stats() { return {moves:0, hints:0, cleared:false}; },
      choose(id) {
        if(Number.isInteger(id) && id>=0 && id<question.n) pick = pick===id?null:id;
      },
      dock(index) { /* TODO 放置、替换、移位、交换 */ },
      undo() { /* TODO 撤销 */ },
      clear() { /* TODO 清空 */ },
      hint() { return "请先实现提示功能。"; },
      submit() { return "incomplete"; }
    };
  }

  const api = { names, rounds, describe, check, solutions, game };
  if (typeof module !== "undefined") module.exports = api;
  else root.NightPost = api;
})(globalThis);
