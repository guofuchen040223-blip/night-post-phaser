"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {rounds,check,game,solutions} = require("./rules.js");
const desk = require("./desk.js");
const expected = [[2,0,1],[3,0,1,2],[1,2,0,3,4],[0,4,1,2,3]];
const sequences = ["d1a2s3","f1a2s3d4","s1d2a3f4g5","a1g2s3d4f5"];
function play(session,sequence) { for(const key of sequence) session.key(key); }

test("R1 · 所有线索只在相关船只就位时判断，左侧与紧邻含义不同",()=>{
  for(const question of rounds) for(const rule of question.rules) {
    assert.equal(check(rule,Array(question.n).fill(null)),null);
  }
  assert.equal(check(["left",1,0],[1,null,0]),true);
  assert.equal(check(["next",1,0],[1,null,0]),false);
  assert.equal(check(["next",1,0],[1,0,null]),true);
  assert.equal(check(["far",1,0],[1,0,null]),false);
  assert.equal(check(["near",1,0],[1,0,null]),true);
  assert.equal(check(["apart",1,0],[0,2,1]),true);
  assert.equal(check(["notAt",0,0],[null,1,0]),true);
  assert.equal(check(["at",0,1],[0,1,null]),false);
});
for (const [level,q] of rounds.entries()) {
  test("R2 · "+q.title+" 的唯一解和线索必要性",()=>{
    const permutations=solutions({...q,rules:[]});
    assert.equal(permutations.length,[6,24,120,120][level]);
    assert.deepEqual(solutions(q),[expected[level]]);
    const fixed=Array(q.n).fill(null);
    fixed[0]=expected[level][0];
    const frozen=Object.freeze(fixed);
    assert.deepEqual(solutions(q,frozen),[expected[level]]);
    assert.deepEqual(solutions(q,[(fixed[0]+1)%q.n,...fixed.slice(1)]),[]);
    for (let j=0;j<q.rules.length;j++) {
      const subset=q.rules.filter((_,i)=>i!==j);
      assert.ok(solutions({...q,rules:subset}).length>1,"存在多余线索 "+j);
    }
    for(const row of permutations) {
      const g=game(level);
      row.forEach((ship,i)=>{g.choose(ship);g.dock(i);});
      assert.equal(g.submit(),row.join()===expected[level].join()?"ok":"conflict");
    }
  });
}
test("R3 · 点选、换位、岸上替换、撤销与清空",()=>{
  const g=game();
  g.choose(0);g.dock(0);g.choose(1);g.dock(1);
  g.dock(0);g.dock(1);
  assert.deepEqual(g.board,[1,0,null]);
  g.choose(2);g.dock(1);
  assert.deepEqual(g.board,[1,2,null]);
  g.undo();assert.deepEqual(g.board,[1,0,null]);
  g.clear();assert.deepEqual(g.board,[null,null,null]);
  g.undo();assert.deepEqual(g.board,[1,0,null]);
  g.dock(1);g.dock(2);
  assert.deepEqual(g.board,[1,null,0]);
  const before=g.board;
  g.choose(-1);g.dock(8);g.choose(0);g.choose(0);
  assert.deepEqual(g.board,before);
  assert.equal(g.selected,null);
  assert.equal(g.stats.moves,6);
});
test("R4 · 空位、冲突、提示、成功后锁盘",()=>{
  const g=game(); assert.equal(g.submit(),"incomplete");
  assert.match(g.hint(),/夜枭.*1/);
  for(const i of [0,1,2]) {g.choose(i);g.dock(i);}
  assert.equal(g.submit(),"conflict");
  assert.match(g.hint(),/1 号/);
  assert.equal(g.stats.hints,2);
  g.dock(0);g.dock(1);g.dock(0);g.dock(2);
  assert.equal(g.submit(),"ok");
  g.undo();g.clear();g.choose(2);g.dock(2);
  assert.deepEqual(g.board,expected[0]);
  assert.equal(g.stats.cleared,true);
  // 末关没有直接提到蓝鲸，四艘就能使所有航讯成立，此时仍不能发船。
  const last=game(3);
  expected[3].forEach((ship,i)=>{if(ship!==0){last.choose(ship);last.dock(i);}});
  assert.ok(rounds[3].rules.every(r=>check(r,last.board)));
  assert.equal(last.submit(),"incomplete");
  assert.match(last.hint(),/蓝鲸.*1/);
  last.choose(0);last.dock(0);
  assert.equal(last.submit(),"ok");
});
test("R5 · 键盘控制、指令隔离、通关和重启",()=>{
  const s=desk();
  play(s,"hda3");
  assert.equal(s.view.modal,"help");
  assert.deepEqual(s.view.board,[null,null,null]);
  s.key("Escape");s.key("d");s.key("Escape");
  assert.equal(s.view.selected,null);
  s.key("Enter");assert.match(s.view.info,/空泊位/);
  play(s,"a1s2d3");s.key("Enter");assert.match(s.view.info,/冲突/);
  play(s,"trz");assert.deepEqual(s.view.board,[0,1,2]);
  s.key("r");
  for(const [i,seq] of sequences.entries()){
    assert.equal(s.view.level,i);
    play(s,seq);s.key("Enter");
    assert.equal(s.view.modal,"success");
    assert.deepEqual(s.view.board,expected[i]);
    play(s,"zrha4");assert.equal(s.view.modal,"success");
    s.key("Enter");
  }
  assert.equal(s.view.level,0);
  assert.deepEqual(s.view.stats,{moves:0,hints:0,cleared:false});
});
test("R3 · 5000 次可复现交替操作中每艘船至多占一个泊位",()=>{
  let seed=38574;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  const g=game(3);
  for(let i=0;i<5000;i++){
    const action=rng()%12;
    if(action<5) g.choose(action);
    else if(action<10) g.dock(action-5);
    else if(action===10) g.undo();
    else g.clear();
    const used=g.board.filter(x=>x!==null);
    assert.equal(used.length,new Set(used).size);
    assert.equal(g.board.length,5);
  }
});
