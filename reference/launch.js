(function () {
  "use strict";
  const harbor=document.getElementById("harbor");
  const announcer=document.getElementById("announcer");
  function dimensions() {
    return harbor.clientWidth/harbor.clientHeight<1.02 ? [640,1120] : [1200,780];
  }
  const [width,height]=dimensions();
  class PostScene extends Phaser.Scene {
    create() {
      const desk=NightDesk(text=>{announcer.textContent=text;});
      this.desk=desk;
      const layer=this.textures.createCanvas("chart",width,height);
      const surface=this.add.image(0,0,"chart").setOrigin(0);
      this.paint=()=>{
        desk.render(layer.context,layer.width,layer.height,this.time.now/1000);
        layer.refresh();
      };
      const resize=()=>{
        const [w,h]=dimensions();
        if(w!==layer.width) {
          this.scale.setGameSize(w,h);
          layer.setSize(w,h);
          surface.setFrame("__BASE");
          surface.setSizeToFrame();
        }
        this.scale.refresh();
        this.paint();
      };
      const observer=new ResizeObserver(resize);
      observer.observe(harbor);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>observer.disconnect());
      this.input.on("pointermove",p=>{
        this.input.setDefaultCursor(desk.point(p.x,p.y)?"pointer":"default");
      });
      this.input.on("pointerdown",p=>{
        if(!p.rightButtonDown()) desk.click(p.x,p.y,this.time.now/1000);
        this.paint();
      });
      this.input.keyboard.on("keydown",event=>{
        if(event.ctrlKey||event.metaKey||event.altKey||event.repeat) return;
        desk.key(event.key,this.time.now/1000);
        this.paint();
      });
      this.paint();
    }
    update() {this.paint();}
  }
  new Phaser.Game({
    type:Phaser.CANVAS, parent:"harbor", width,height,backgroundColor:"#071724",
    audio:{noAudio:true},banner:false, scene:PostScene,
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    fps:{target:30,limit:30,smoothStep:true},render:{antialias:true}
  });
})();
