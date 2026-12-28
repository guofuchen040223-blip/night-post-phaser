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
  function check(rule, slots) {
    const [type, a, b] = rule;
    const x = slots.indexOf(a);
    const y = type === "at" || type === "notAt" ? b : slots.indexOf(b);
    if (x < 0 || y < 0) return null;
    switch (type) {
      case "at": return x === y;
      case "notAt": return x !== y;
      case "left": return x < y;
      case "next": return x + 1 === y;
      case "near": return Math.abs(x - y) === 1;
      case "far": return Math.abs(x - y) > 1;
      case "apart": return Math.abs(x - y) === 2;
      default: throw new Error("Unknown rule " + type);
    }
  }
  function solutions(round, fixed = Array(round.n).fill(null)) {
    const found = [];
    function visit(row) {
      if (row.length === round.n) {
        if (round.rules.every(rule => check(rule, row))) found.push(row);
        return;
      }
      for (let i=0; i<round.n; i++) {
        const target = fixed[row.length];
        if (target !== null && target !== i) continue;
        if (!row.includes(i)) visit([...row,i]);
      }
    }
    visit([]);
    return found;
  }
  function game(level=0) {
    const question = rounds[level];
    const empty = () => Array(question.n).fill(null);
    let slots = empty(), pick = null, moves = 0, hints = 0, cleared = false;
    const past = [];
    const legal = x => Number.isInteger(x) && x >= 0 && x < question.n;
    function remember() {
      past.push(slots.slice());
      moves++;
    }
    return {
      get board() { return slots.slice(); },
      get selected() { return pick; },
      get stats() { return { moves, hints, cleared }; },
      choose(id) {
        if (cleared || !legal(id)) return;
        pick = pick === id ? null : id;
      },
      dock(index) {
        if (cleared || !legal(index)) return;
        if (pick === null) { pick = slots[index]; return; }
        const origin = slots.indexOf(pick);
        if (origin !== index) {
          remember();
          if (origin !== -1) slots[origin] = slots[index];
          slots[index] = pick;
        }
        pick = null;
      },
      undo() {
        if (cleared) return;
        if (past.length) slots = past.pop();
        pick = null;
      },
      clear() {
        if (cleared) return;
        if (slots.some(v=>v!==null)) { remember(); slots = empty(); }
        pick = null;
      },
      hint() {
        if (cleared) return "";
        const solution = solutions(question)[0];
        const bad = slots.findIndex((v,i)=>v!==null && v!==solution[i]);
        if (bad >= 0) {
          hints++;
          return "再想想 " + (bad+1) + " 号泊位，这里可以换艘船。";
        }
        const missing = slots.indexOf(null);
        if (missing === -1) return "所有线索已吻合，可以发船。";
        hints++;
        return "试着把" + names[solution[missing]] + "停到 " + (missing+1) + " 号泊位。";
      },
      submit() {
        if (slots.includes(null)) return "incomplete";
        if (!question.rules.every(rule => check(rule, slots))) return "conflict";
        cleared = true;
        pick = null;
        return "ok";
      }
    };
  }
  const api = { names, rounds, describe, check, solutions, game };
  if (typeof module !== "undefined") module.exports = api;
  else root.NightPost = api;
})(globalThis);
