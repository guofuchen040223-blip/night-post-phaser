(function(root) {
  "use strict";
  const data = typeof module !== "undefined" ? require("./rules.js") : root.NightPost;
  const art = typeof module !== "undefined" ? require("./art.js") : root.NightArt;
  const {ink,milk,gold,mint,coral,colors,sans,serif}=art;
  const {rounds,names,describe,check}=data;
  const actionNames=["undo","clear","hint"];
  const keys="asdfg";
  function desk(announce=()=>{}) {
    let level=0, game=data.game(level), modal="", log=[], zones=[];
    let info="", tone=milk, hover="", changedAt=0;
    function say(text="",tint=milk) {
      info=text; tone=tint;
      announce(modal==="help"?"玩法说明，按 Esc 返回":modal==="success"?"邮船全部就位，按回车继续":inform());
    }
    function inform() {
      if(info) return info;
      if(game.selected!==null) return "已选"+names[game.selected]+"，请点目标泊位";
      if (game.board.includes(null)) return "先点选邮船，再点编号泊位";
      return "核对航讯，确认后发船";
    }
    function act(id,time=0) {
      if(modal==="help") {
        if(id==="help"||id==="resume"||id==="cancel") { modal=""; say(); }
        return;
      }
      if(modal==="success") {
        if(id!=="continue" && id!=="submit") return;
        level++;
        if(level===rounds.length) {level=0; log=[];}
        modal=""; game=data.game(level); say(); hover=""; changedAt=time; return;
      }
      if(id==="help") { modal="help"; say(); }
      if(id==="cancel" && game.selected!==null) {game.choose(game.selected); say();}
      if(id.startsWith("ship-")) {game.choose(Number(id.slice(5))); say();}
      if(id.startsWith("slot-")) {
        const index=Number(id.slice(5));
        if(game.selected===null && game.board[index]===null) say("从下方选一艘邮船",gold);
        else { game.dock(index); say(); }
      }
      if(id==="undo") {game.undo(); say();}
      if(id==="clear") {game.clear(); say();}
      if(id==="hint") say(game.hint(),gold);
      if(id==="submit") {
        const result=game.submit();
        if(result==="incomplete") say("还有空泊位，邮船暂不能出发",gold);
        if(result==="conflict") say("红色叉号标出了冲突的航讯",coral);
        if(result==="ok") {log.push(game.stats); modal="success"; changedAt=time; say();}
      }
    }
    function key(code,now) {
      const k=code.toLowerCase();
      const i=keys.indexOf(k);
      if(k.length===1 && i>=0) act("ship-"+i,now);
      else if(/^[1-5]$/.test(k)) act("slot-"+(Number(k)-1),now);
      else {
        const action = {z:"undo",r:"clear",t:"hint",h:"help",escape:"cancel",enter:"submit"}[k];
        if(action) act(action,now);
      }
    }
    function at(x,y) {
      const hit=zones.find(z=>x>=z.x&&y>=z.y&&x<z.x+z.w&&y<z.y+z.h);
      return hit ? hit.id : "";
    }
    function point(x,y) { hover=at(x,y); return !!hover; }
    function click(x,y,now) { const id=at(x,y); if(id) act(id,now); }
    function render(ctx,w,h,t=0) {
      const narrow=w<900;
      const {box,oval,path,label,grad,glow,star,letter,mascot,boat,harbor,badge}=art.painter(ctx);
      const q=rounds[level], board=game.board;
      const truths=q.rules.map(r=>check(r,board));
      const allGreen=!board.includes(null) && truths.every(v=>v===true);
      const n=q.n;
      zones=[];
      ctx.save();
      ctx.lineJoin="round";ctx.lineCap="round";
      const zone=(id,x,y,w,h)=>zones.push({id,x,y,w,h});
      function button(id,text,x,y,bw,bh,primary=false) {
        const hot=hover===id;
        const color=primary?(hot?"#ffe693":gold):hot?"#274962":"#15374d";
        box(x,y+4,bw,bh,13,primary?"#ac7038":"#061728");
        box(x,y,bw,bh,13,color,primary?"#ffe9ab":hot?gold:"#416477",1.7);
        label(text,x+bw/2,y+bh/2+1,primary?27:21,primary?ink:milk,700);
        zone(id,x,y,bw,bh);
      }
      harbor(w,h,narrow,t);
      badge(narrow?54:80,narrow?59:69,narrow?.92:1.06);
      label("夜航邮局",narrow?102:137,narrow?51:57,narrow?42:48,milk,800,"left",serif);
      label("N I G H T   P O S T",narrow?105:141,narrow?89:98,narrow?14:16,gold,600,"left","Georgia,serif");
      button("help","玩法",w-(narrow?108:127),24,84,44);
      const stationX=narrow?35:411;
      const stationY=narrow?133:58;
      label("第 "+(level+1)+" 站   "+q.title,stationX,stationY,narrow?24:26,milk,700,"left");
      const routeX=narrow?269:stationX+7, routeY=narrow?132:stationY+38;
      path([routeX,routeY,routeX+156,routeY],null,"#7791a1",2);
      for(let i=0;i<rounds.length;i++) {
        const x=routeX+i*52;
        if(i===level) glow(x,routeY,17,"#ffbb68c9");
        oval(x,routeY,i===level?7:5,i===level?7:5,i<=level?gold:ink,i<=level?milk:"#82a4ad",2);
      }
      const step=narrow?Math.min(162,602/n):Math.min(211,1040/n);
      const sw=step-(narrow?9:17), sy=narrow?200:185, sh=narrow?166:151;
      for(let i=0;i<n;i++) {
        const center=w/2+step*(i-(n-1)/2), x=center-sw/2;
        const id="slot-"+i, hot=hover===id;
        const val=board[i], chosen=game.selected!==null && val===game.selected;
        const active=game.selected!==null || hot;
        ctx.setLineDash(val===null?[7,6]:[]);
        box(x,sy,sw,sh,15,hot?"#174e64":chosen?"#245166":"#0a2d40de",chosen?gold:active?"#87caba":"#588898",chosen?3:2);
        ctx.setLineDash([]);
        box(center-26,sy-9,52,28,9,chosen?gold:"#1e485c",chosen?milk:"#6095a1",1.5);
        label("0"+(i+1),center,sy+6,19,chosen?ink:milk,700,"center","Georgia,serif");
        if(val===null) {
          const color=active?gold:"#7095a2";
          oval(center,sy+sh*.51,20,20,null,color,1.7);
          path([center-9,sy+sh*.51,center+9,sy+sh*.51],null,color,2.6);
          path([center,sy+sh*.51-9,center,sy+sh*.51+9],null,color,2.6);
          label(active?"停靠":"待泊",center,sy+sh-28,19,color,500);
        } else {
          boat(val,center,sy+sh*.51,Math.min(sw/148,1.10),t);
          label(names[val],center,sy+sh-21,22,chosen?gold:milk,700);
        }
        zone(id,x,sy-9,sw,sh+9);
      }
      const by=sy+sh+(narrow?28:24), bh=narrow?111:84;
      for(let i=0;i<n;i++) {
        const id="ship-"+i, chosen=game.selected===i, hot=hover===id;
        const center=w/2+step*(i-(n-1)/2), x=center-sw/2, y=by-(chosen?5:0);
        const berth=board.indexOf(i);
        box(x,y+5,sw,bh,15,"#031725");
        box(x,y,sw,bh,15,chosen?"#ffdf9d":hot?"#215268":"#13364a",chosen?milk:hot?gold:"#376577",chosen?3:1.8);
        const fg=chosen?ink:milk;
        const mx=narrow?center:x+sw*.254;
        mascot(i,mx,y+(narrow?39:41),narrow?1.06:1.2);
        const tx=narrow?center:x+sw*.67;
        label(names[i],tx,y+(narrow?76:31),narrow?21:24,fg,700);
        if(narrow) {
          if(berth>=0) box(center-17,y+93,34,4,2,chosen?ink:mint);
        } else {
          label(berth<0?"候船  "+keys[i].toUpperCase():(berth+1)+" 号泊位",tx,y+59,16,chosen?ink:berth<0?"#adcad1":mint,500);
        }
        zone(id,x,y,sw,bh);
      }
      const px=narrow?24:58, py=by+bh+30, pw=narrow?w-2*px:641, ph=narrow?304:272;
      box(px,py+5,pw,ph,20,"#061a28");
      box(px,py,pw,ph,20,grad(py,ph,"#fff3d3","#f0dfb9"),"#f8d296",2);
      box(px+8,py+8,pw-16,ph-16,14,null,"#a9794348",1.6);
      letter(px+47,py+35,1.02);
      label("值班航讯",px+79,py+36,25,ink,700,"left",serif);
      label("已核对  "+truths.filter(v=>v===true).length+" / "+truths.length,px+pw-35,py+36,18,"#655037",600,"right");
      const dy=narrow?43:38;
      q.rules.forEach((rule,i)=>{
        const y=py+76+dy*i, x=px+46;
        const status=truths[i], color=status===null?"#a08864":status?"#117167":"#ac392a";
        if (status!==null) box(px+20,y-16,pw-40,32,9,status?"#13866f14":"#ed765220");
        oval(x,y,10,10,status===null?null:color,color,1.6);
        if(status===true) path([x-5,y,x-1,y+4,x+5,y-4],null,milk,2.6);
        if(status===false) {
          path([x-4,y-4,x+4,y+4],null,milk,2.6); path([x-4,y+4,x+4,y-4],null,milk,2.6);
        }
        label(describe(rule),px+78,y+1,narrow?23:22,status===null?ink:color,600,"left",sans,pw-118);
      });
      if(q.rules.length<5) {
        const end=py+ph-36;
        ctx.setLineDash([4,6]);
        path([px+30,end-22,px+pw-30,end-22],null,"#bfa77f",1.7);
        ctx.setLineDash([]);
        label(level===0?"从左往右依次是 1、2、3 号泊位。":"“左边”可以隔船，“紧挨”必须相邻。",px+40,end,18,"#765835",500,"left");
      }
      const ax=narrow?28:px+pw+38, ay=narrow?py+ph+23:py+3, aw=w-ax-(narrow?28:58);
      const gap=12, bw=(aw-2*gap)/3;
      label("调度台",ax,ay+18,23,gold,700,"left",serif);
      label(game.stats.moves+" 次调度  ·  "+game.stats.hints+" 次提示",ax+aw,ay+18,18,"#b6cfd6",500,"right");
      label(inform(),ax,ay+(narrow?61:70),narrow?24:22,tone,600,"left",sans,aw);
      for (let i=0;i<3;i++) button(actionNames[i],["撤销","清空","提示"][i],ax+i*(bw+gap),ay+(narrow?93:108),bw,54);
      const sendY=ay+(narrow?165:193);
      if(allGreen) glow(ax+aw/2,sendY+32,110,"#fad47045");
      button("submit",allGreen?"确认发船  →":"核对并发船",ax,sendY,aw,67,true);
      if(modal) {
        zones=[]; box(0,0,w,h,0,"#03131fd6");
        const help=modal==="help", last=level===rounds.length-1;
        const ww=narrow?w-58:622, hh=help?462:428;
        const x=(w-ww)/2, y=(h-hh)/2;
        box(x,y,ww,hh,24,"#102d42",gold,2);
        box(x+9,y+9,ww-18,hh-18,18,null,"#4c6574",1);
        if(help) {
          label("夜班调度说明",w/2,y+57,34,gold,700,"center",serif);
          const guide=[
            "按航讯排列邮船，编号从左到右递增。",
            "先点邮船或已停的船，再点目标泊位。",
            "从岸边替换时，原船回岸。两艘在泊的船会互换。",
            "圆圈代表待核对，绿勾代表符合，红叉代表冲突。",
            "A S D F G 选船，1–5 选位。Z 撤销，R 清空。",
            "T 提示，Enter 发船或继续，Esc 取消选择。"
          ];
          guide.forEach((line,i)=>label(line,x+36,y+116+i*40,21,milk,500,"left",sans,ww-72));
          button("resume","返回调度台",x+54,y+352,ww-108,65,true);
        } else {
          const elapsed=Math.max(0,t-changedAt);
          for(let i=0;i<28;i++) {
            const r=74+(i%7)*13+Math.min(1,elapsed)*55, angle=i*2.4+.1*t;
            star(w/2+Math.cos(angle)*r,y+95+Math.sin(angle)*r*.4,2+i%4,i%2?mint:gold);
          }
          badge(w/2,y+88,1.24+Math.min(.18,elapsed*.3));
          label(last?"全线通航":q.title+" · 已发船",w/2,y+172,38,gold,700,"center",serif);
          const stats=last ? log : [game.stats];
          const count=field=>stats.reduce((sum,item)=>sum+item[field],0);
          label((last?"四站合计":"本次")+"   "+count("moves")+" 次调度   ·   "+count("hints")+" 次提示",w/2,y+230,22,milk);
          label(last?"今夜的十七艘邮船已全部启航。":"下一站  "+rounds[level+1].title,w/2,y+271,20,mint,500);
          button("continue",last?"重新启航":"前往下一站  →",x+58,y+321,ww-116,63,true);
        }
      }
      ctx.restore();
    }
    return {
      render,act,key,point,click,
      get targets(){return zones.map(item=>({...item}));},
      get view(){return {level,board:game.board,selected:game.selected,stats:game.stats,info:inform(),modal};}
    };
  }
  if (typeof module !== "undefined") module.exports=desk; else root.NightDesk=desk;
})(globalThis);
