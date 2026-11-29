/* Jardim europeu — flores PNG reais em camadas (caule/folhas e pétalas se movem de forma independente).
   Só lê o estado do site; nunca altera os dados salvos. */
(function(){
var B=document.body,Mt=Math,DPR=Mt.min(devicePixelRatio||1,2),NS=coarse();
function coarse(){return matchMedia&&matchMedia("(pointer:coarse)").matches}
var AS={neg:["tulipa-negra",440/760],ama:["amarilis",506/760],ros:["tulipa-rosada",446/760]},IM={};
function img(n){return IM[n]||(IM[n]=(function(){var i=new Image();i.src="img/"+n+".png";return i})())}
["petala1","petala2","petala3","petala4"].forEach(img);
function off(){return B.classList.contains("fxoff")}
var P={x:-9999,y:-9999},gust=0,SY=0,tt=0,FL=[],mq=matchMedia("(max-width:760px)");
addEventListener("pointermove",function(e){P.x=e.clientX;P.y=e.clientY},{passive:true});
addEventListener("pointerdown",function(e){P.x=e.clientX;P.y=e.clientY;gust=1},{passive:true});
addEventListener("pointerup",function(e){if(e.pointerType=="touch"){P.x=P.y=-9999}},{passive:true});
addEventListener("scroll",function(){SY=scrollY},{passive:true});
var tilt=0;addEventListener("deviceorientation",function(e){if(e.gamma!=null)tilt=Mt.max(-1,Mt.min(1,e.gamma/35))},{passive:true});
/* ---- flor em camadas: tiras horizontais deslocadas conforme a altura = curvatura orgânica ---- */
function Flower(key,h,o){o=o||{};var a=AS[key],w=Mt.round(h*a[1]),m=Mt.round(w*.16);
 var c=document.createElement("canvas");c.width=(w+2*m)*DPR;c.height=h*DPR;c.style.width=(w+2*m)+"px";c.style.height=h+"px";
 this.c=c;this.x=c.getContext("2d");this.n=a[0];this.w=w;this.h=h;this.m=m;this.ph=o.ph||Mt.random()*6;this.amp=o.amp||1;this.t0=performance.now()+(o.delay||0);this.b=o.still?1:0;this.flip=o.flip}
Flower.prototype.draw=function(t,cx,cy){var x=this.x,W=this.w,H=this.h,m=this.m,N=48,sh=H/N,g=img(this.n+"-verde"),p=img(this.n+"-petalas");
 if(!g.complete||!p.complete||!g.naturalWidth)return;
 var b=off()?1:Mt.min(1,Mt.max(0,(performance.now()-this.t0)/2600));this.b=b;var eb=1-Mt.pow(1-b,3),push=0;
 if(!off()){var dx=cx-P.x,dy=P.y-cy;if(P.x>-999&&Mt.abs(dx)<W*2&&Mt.abs(dy)<H*.9)push=Mt.sign(dx)*(1-Mt.abs(dx)/(W*2))*1.3;push+=gust*Mt.sin(t*9+this.ph)*.7+tilt*.5}
 x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,W+2*m,H);var self=this;
 function layer(im,amp,ph,fl){var sw=im.naturalWidth,sH=im.naturalHeight/N,i,k,bend;
  for(i=0;i<N;i++){k=1-(i+.5)/N;bend=off()?0:amp*Mt.pow(k,1.7)*(Mt.sin(t*.8+ph+k*1.4)+.45*Mt.sin(t*1.7+ph*2+k*3))*W*.05*self.amp+push*Mt.pow(k,1.7)*W*.16+(fl?Mt.sin(t*2.4+ph+i*.4)*1.1*k:0);
   x.drawImage(im,0,i*sH,sw,sH+1,m+bend,i*sh,W,sh+.8)}}
 x.globalAlpha=eb;layer(g,1,this.ph,0);
 x.save();var s=.55+.45*eb;x.translate(m+W/2,H*.32);x.scale(s,s);x.translate(-(m+W/2),-H*.32);x.globalAlpha=Mt.min(1,b*2.2);layer(p,1.5,this.ph+1.7,1);x.restore()};
/* ---- composições: 5 arranjos × rotação de espécies = visual diferente em cada aba ---- */
var ARR=[[["L",.0,.95,0],["R",.35,.62,1]],[["R",.0,1,0],["L",.4,.6,1],["R",.55,.45,2]],[["L",.1,.8,2],["R",.1,.9,0]],[["R",.2,.85,1],["L",0,1,0]],[["L",.3,.7,1],["R",0,1,2],["L",.62,.4,0]]];
var KEYS=["neg","ama","ros"],PH={hoje:"Cada página estudada é uma flor que se abre.",jardim:"O que você cultiva hoje floresce amanhã.",rotina:"Uma rotina bonita é um jardim bem cuidado.",treino:"Força também é delicadeza em movimento.",dieta:"Nutrir o corpo é um ato de carinho.",questoes:"Errar é regar a raiz do aprender.",conteudo:"Cada tópico é uma pétala no caminho da USP.",materias:"Abra o livro, abra o jardim.",agenda:"O tempo bem desenhado vira destino.",estudos:"Devagar e sempre, até Pinheiros.",leitura:"Quem lê, cultiva mundos inteiros.",sonhos:"Sonhe em tinta dourada, estude em passos firmes.",matriz:"Escolher o essencial também é elegância.",foco:"O silêncio é o solo do foco.",graf:"Seus dados são o retrato do seu esforço."};
var fl=document.createElement("div"),pt=document.createElement("canvas"),tp=document.createElement("div"),app=document.getElementById("app");
fl.id="flora";pt.id="petals";tp.id="tap";[tp,fl,pt].forEach(function(e){B.insertBefore(e,app)});
function tabIdx(){var i=0;try{TABS.forEach(function(t,j){if(t[0]==tab)i=j})}catch(e){}return i}
function build(){FL=[];fl.innerHTML="";var w=document.querySelector(".w").getBoundingClientRect(),gl=w.left,gr=innerWidth-w.right,ti=tabIdx(),ar=ARR[ti%ARR.length];
 ar.forEach(function(a,j){var gut=a[0]=="L"?gl:gr;if(gut<120)return;var d=a[2],hh=Mt.min(innerHeight*.78*(.5+.5*d),gut/.46*(.9)),key=KEYS[(ti+a[3]+j)%3],f=new Flower(key,Mt.round(hh),{delay:j*600+a[1]*1200,flip:a[0]=="R"});
  var el=document.createElement("div");el.className="fw";el.style.cssText=(a[0]=="L"?"left:":"right:")+(4+a[1]*(gut-f.w-2*f.m>0?gut-f.w-2*f.m:0)*.0)+"px;bottom:"+(-6+a[1]*20)+"px;"+(a[0]=="R"?"transform:scaleX(-1)":"");
  el.style.opacity=.55+.45*d;el.appendChild(f.c);fl.appendChild(el);FL.push({f:f,el:el,d:d,s:a[0]=="R"?-1:1})});
 /* tudo que fica dentro do conteúdo vai em espaços reservados: cabeçalho e divisórias */
 var hero=document.querySelector("#app .hero");
 if(hero&&!hero.classList.contains("hs")){hero.classList.add("hs");var hf=document.createElement("div");hf.className="hf";var f=new Flower(KEYS[(ti+1)%3],Mt.max(120,hero.offsetHeight*1.02),{delay:200});hf.appendChild(f.c);hero.appendChild(hf);FL.push({f:f,el:hf,hero:1,d:0,s:1});
  var hp=document.createElement("p");hp.className="hand";hp.innerHTML="<span>"+(PH[tab]||PH.hoje)+"</span>";hero.insertAdjacentElement("afterend",hp)}
 var cs=document.querySelectorAll("#app>.card");[].forEach.call(cs,function(c,i){if(i%3!=1||i>9)return;var o=document.createElement("div");o.className="orn";var f=new Flower("ros",84,{delay:300+i*200});o.innerHTML="<i></i>";o.appendChild(f.c);o.insertAdjacentHTML("beforeend","<i></i>");c.insertAdjacentElement("afterend",o);FL.push({f:f,el:o,d:0,s:1,orn:1})})}
/* ---- pétalas caindo (recortes reais das fotos), sempre atrás do conteúdo ---- */
var PT=[],px=pt.getContext("2d");
function petals(){PT=[];var n=NS||innerWidth<700?10:20,i;for(i=0;i<n;i++)PT.push({x:Mt.random()*innerWidth,y:Mt.random()*innerHeight,v:22+Mt.random()*30,s:16+Mt.random()*20,r:Mt.random()*6,vr:(Mt.random()-.5)*1.8,fp:Mt.random()*6,i:1+(i%4),z:Mt.random()})}
function size(){pt.width=innerWidth*DPR;pt.height=innerHeight*DPR}
var last=performance.now();
function loop(now){var dt=Mt.min(.05,(now-last)/1000);last=now;if(document.hidden){requestAnimationFrame(loop);return}tt+=dt;gust=Mt.max(0,gust-dt*.9);
 FL.forEach(function(o){var r=o.el.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;if(o.d){var dx=(P.x>-999?(P.x/innerWidth-.5):tilt*.5)*-26*o.d;o.el.style.transform="translate3d("+dx*o.s+"px,"+Mt.max(-60,-SY*.05*o.d)+"px,0)"+(o.s<0?" scaleX(-1)":"")}
  o.f.draw(tt,r.left+r.width/2,r.top+r.height*.4)});
 px.setTransform(DPR,0,0,DPR,0,0);px.clearRect(0,0,innerWidth,innerHeight);
 if(!off())PT.forEach(function(p){p.y+=p.v*dt*(.6+p.z*.8);p.x+=Mt.sin(tt*.7+p.fp)*18*dt+10*dt;p.r+=p.vr*dt;p.fp+=dt*1.4;if(p.y>innerHeight+40){p.y=-40;p.x=Mt.random()*innerWidth}if(p.x>innerWidth+40)p.x=-40;
  var im=IM["petala"+p.i];if(!im||!im.naturalWidth)return;px.save();px.globalAlpha=.55+p.z*.4;px.translate(p.x,p.y);px.rotate(p.r);px.scale(Mt.cos(p.fp)*.8+.2,1);px.drawImage(im,-p.s/2,-p.s*.83,p.s,p.s*1.66*.9);px.restore()});
 requestAnimationFrame(loop)}
/* ---- ganchos: após cada renderização do site ---- */
var _R=R;R=function(){_R();B.dataset.tab=tab;build();SY=scrollY};
size();petals();addEventListener("resize",function(){size();petals();build()});
mq.addEventListener&&mq.addEventListener("change",build);
build();requestAnimationFrame(loop);
})();
