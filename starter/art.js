(function(root) {
  "use strict";
  const ink = "#081f32", milk = "#fff3d7", gold = "#ffd07b", mint = "#7ce7ca", coral = "#ff9179";
  const colors = ["#4fc6df", "#f48359", "#b4a1f3", "#ffe4c9", "#62647f"];
  const sans = '"Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif';
  const serif = '"STKaiti","KaiTi","Noto Serif SC","Songti SC",serif';
  function painter(c) {
    const pi = Math.PI;
    function finish(fill, edge, line=2) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = line; c.stroke(); }
    }
    function box(x,y,w,h,r,fill,edge,line) {
      c.beginPath(); c.roundRect(x,y,w,h,r); finish(fill,edge,line);
    }
    function oval(x,y,w,h,fill,edge,line) {
      c.beginPath(); c.ellipse(x,y,w,h,0,0,pi*2); finish(fill,edge,line);
    }
    function path(points,fill,edge,line=2) {
      c.beginPath(); c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
      if(fill) c.closePath();
      finish(fill,edge,line);
    }
    function label(text,x,y,size,color=milk,weight=600,align="center",family=sans,limit) {
      c.fillStyle = color;
      c.font = weight + " " + size + "px " + family;
      c.textAlign=align; c.textBaseline="middle";
      if (limit) c.fillText(text,x,y,limit); else c.fillText(text,x,y);
    }
    function grad(y,height,top,base) {
      const g=c.createLinearGradient(0,y,0,y+height);
      g.addColorStop(0,top); g.addColorStop(1,base); return g;
    }
    function glow(x,y,r,mid,end="#ffe89a00") {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,mid); g.addColorStop(1,end); oval(x,y,r,r,g);
    }
    function star(x,y,r,tint) {
      path([x-r,y,x-r*.2,y-r*.2,x,y-r*1.4,x+r*.2,y-r*.2,x+r,y,x+r*.2,y+r*.2,x,y+r*1.4,x-r*.2,y+r*.2],tint);
    }
    function letter(x,y,k) {
      c.save(); c.translate(x,y); c.scale(k,k);
      box(-16,-10,32,20,3,milk,ink,1.6);
      path([-15,-9,0,2,15,-9],null,"#987053",1.6);
      oval(0,2,3.6,3.6,"#eb7552");
      c.restore();
    }
    function mascot(id,x,y,scale,blink=false) {
      c.save(); c.translate(x,y); c.scale(scale,scale);
      const tone=colors[id];
      if(id===0) {
        path([-13,5,-25,2,-30,-6,-24,-5,-20,-1,-18,-8,-14,-7],tone,ink,2);
        oval(1,2,21,16,tone,ink,2);
        c.beginPath(); c.moveTo(-16,10); c.quadraticCurveTo(3,3,20,7); c.quadraticCurveTo(10,23,-9,15); finish(milk);
        path([-5,-15,-9,-21,-13,-20],null,tone,3);
        path([0,-15,2,-23,6,-24],null,tone,3);
        oval(8,-26,2,2,tone);
      } else {
        for(const d of [-1,1]) {
          c.save(); c.scale(d,1);
          if (id===3) {
            c.translate(9,-15); c.rotate(0.15);
            oval(0,0,6,15,tone,ink); oval(0,-1,2.8,10,"#f9a794");
          } else {
            path([4,-11,18,-20,18,-1],tone,ink,2);
            if(id!==2) path([9,-10,16,-16,16,-6],"#f9aa89");
          }
          c.restore();
        }
        oval(0,1,20,17,tone,ink,2);
        if(id===1) {
          path([-19,1,-10,4,0,12,10,4,19,1,14,11,0,17,-14,11],milk);
        }
        if(id===2) {
          for(const s of [-1,1]) oval(s*8,0,9,10,milk,ink,1.5);
          path([-4,4,0,10,4,4],gold,ink,1);
        } else {
          if(id===4) oval(0,9,9,5,"#b8afb1");
          path([-3,5,0,8,3,5],ink,ink,1);
        }
      }
      for(const s of [-1,1]) {
        if(id===4) oval(s*8,0,5,5,gold);
        oval(s*8+(id===0?2:0),1,id===2?4:2.1,blink?.8:id===2?5:3,ink);
        if(!blink) oval(s*8+(id===0?2.5:.5),0,.85,.8,milk);
        if(id===3 || id===0) oval(s*12,6,2.9,1.6,"#fa9a84");
        if(id===4) path([s*12,7,s*23,5],null,milk,1.3);
      }
      c.restore();
    }
    function boat(id,x,y,k,time) {
      c.save(); c.translate(x,y+Math.sin(time*2+id)*2*k); c.scale(k,k);
      c.rotate(.026*Math.sin(time*1.7+id));
      path([32,4,32,-38],null,milk,2);
      path([33,-38,51,-33,33,-26],colors[id],ink,1.5);
      box(-42,-22,14,26,3,"#e76c57",ink);
      box(-44,-24,18,6,2,milk,ink,1.5);
      box(-28,-8,53,21,4,milk,ink,2);
      mascot(id,-3,-21,.96,Math.cos(time*1.55+id*7)>.992);
      box(-31,-4,59,9,2,"#dfa16b",ink,2);
      path([-56,3,57,3,45,21,30,26,-34,26,-48,20],colors[id],ink,2.6);
      path([-51,11,50,11],null,milk,2);
      for (const s of [-1,1]) for (let i=0;i<2;i++) oval(s*(22+12*i),17,3.5,3.5,ink,"#ffdd94",1.5);
      letter(0,13,.71);
      for(const s of [-1,1]) path([s*15,29,s*36,29,s*49,27,s*60,29],null,"#b3e6df",2);
      c.restore();
    }
    function harbor(w,h,mobile,t) {
      const line=mobile?172:159;
      box(0,0,w,h,0,grad(0,line,"#071931","#295070"));
      box(0,line,w,h-line,0,grad(line,h-line,"#12536a","#061527"));
      const moonX=w*(mobile?.74:.64), moonY=mobile?95:73;
      glow(moonX,moonY,90,"#ffd79850");
      oval(moonX,moonY,28,28,"#ffe8b2");
      oval(moonX-9,moonY-6,24,24,"#28435d");
      for (let i=0;i<82;i++) {
        const x=(i*239+65)%w, y=(i*i*21+i*13+8)%(line-23);
        if (Math.hypot(x-moonX,y-moonY)<34) continue;
        c.globalAlpha=.45+.35*Math.sin(i*61+t*1.3);
        if (i%7===0) star(x,y,3+i%4,gold);
        else oval(x,y,1.3,1.3,milk);
      }
      c.globalAlpha=1;
      for (let i=0;i<2;i++) {
        c.beginPath(); c.moveTo(0,line);
        for(let x=0;x<=w+10;x+=10) {
          const height=(1+Math.cos(x*.017+i*4))*12+Math.sin(x*.057)*5+8+Math.cos(x*.091)*2;
          c.lineTo(x,line-height+i*9);
        }
        c.lineTo(w,line+1); finish(i?"#0c2b40":"#1e3d57");
      }
      for(let i=0;i<34;i++) {
        const x=(i*i*31+19*i)%w;
        const y=line-(i*7%23)-9;
        box(x,y,22,line-y,1,"#112c43");
        path([x-2,y,x+11,y-8,x+24,y],"#112c43");
        for(let k=0;k<3;k++) box(x+3+k*6,y+4,3,4,0,k===i%3?"#d09052":"#ffe3a5");
      }
      const lx=w*(mobile?.89:.854);
      c.save();
      c.translate(lx,line-5);
      const beam=-77+Math.sin(t*.48)*34;
      const g=c.createLinearGradient(-3,-71,-365,beam);
      g.addColorStop(0,"#ffe29a55"); g.addColorStop(1,"#ffefbb00");
      path([0,-75,-415,beam-58,-415,beam+58,0,-67],g);
      path([-74,6,-38,-9,26,-11,70,6],"#071b2c");
      path([-15,0,-8,-64,8,-64,15,0],"#ffe3b8",ink,1.6);
      path([-11,-47,10,-41,12,-27,-12,-33],"#e56d52");
      path([-14,-22,13,-15,15,-2,-15,-9],"#e56d52");
      box(-3,-31,6,10,2,ink);
      box(-12,-80,24,18,2,"#ffdc8d",ink,2);
      for(const x of [-6,5]) path([x,-79,x,-61],null,ink,1.5);
      box(-16,-65,32,5,2,ink);
      path([-16,-80,0,-91,16,-80],"#e7755f",ink);
      glow(0,-71,28,"#ffe1aacc");
      c.restore();
      path([0,line,w,line],null,"#ffdda366",1.3);
      for(let i=0;i<120;i++) {
        const x=(i*i*7+153*i)%w+6*Math.sin(t+i);
        const y=line+5+(i*i+17*i)%290;
        const l=8+(i*13)%54;
        const bright=Math.abs(x-moonX)<50 || Math.abs(x-lx)<35;
        c.globalAlpha=.08+.18*(1-(y-line)/320);
        box(x,y,l,1.8,1,bright?"#ffcb7a":"#8cd7db");
      }
      c.globalAlpha=1;
    }
    function badge(x,y,scale) {
      c.save();c.translate(x,y);c.scale(scale,scale);
      oval(0,0,34,34,ink,gold,2);
      oval(0,0,29,29,null,"#966848",1);
      for(const s of [-1,1]) {
        path([s*8,-4,s*26,-13,s*20,-2,s*11,4],gold);
        path([s*7,1,s*22,-2,s*16,5,s*8,9],gold);
      }
      letter(0,1,.84); star(0,-18,4,gold); star(0,18,2,gold);
      c.restore();
    }
    return {box,oval,path,label,grad,glow,star,letter,mascot,boat,harbor,badge};
  }
  const api={painter,ink,milk,gold,mint,coral,colors,sans,serif};
  if (typeof module !== "undefined") module.exports=api; else root.NightArt=api;
})(globalThis);
