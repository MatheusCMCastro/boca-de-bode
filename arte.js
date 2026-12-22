/* ===== Oficina de xilogravura: tudo é desenhado em canvas, sem imagem externa =====
   Tinta = preto, papel = vermelho puro, destaque = verde puro. A cor final entra depois. */
const TINTA='#000',PAPEL='#f00',SOL='#0f0';
const sorteio=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const folha=(w,h,k=1)=>{const e=document.createElement('canvas');e.width=w*k;e.height=h*k;const c=e.getContext('2d');c.scale(k,k);c.lineCap='round';c.lineJoin='round';return[e,c]};
// goiva: um corte afinado nas pontas que segue uma direção
function goiva(c,x,y,L,w,ang,cor=PAPEL){
  const n=7,E=[],D=[];let a=typeof ang==='function'?ang(x,y):ang;
  for(let i=0;i<=n;i++){const t=i/n,m=w*.5*Math.sin(Math.PI*Math.min(1,t*.92+.06))**.8;
    E.push([x-Math.sin(a)*m,y+Math.cos(a)*m]);D.push([x+Math.sin(a)*m,y-Math.cos(a)*m]);
    x+=Math.cos(a)*L/n;y+=Math.sin(a)*L/n;if(typeof ang==='function')a=ang(x,y)}
  c.fillStyle=cor;c.beginPath();E.concat(D.reverse()).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()}
// campo de direção a partir de pontos [x,y,graus]
const campo=P=>(x,y)=>{let s=0,k=0;for(const[a,b,g]of P){const d=1/((x-a)**2+(y-b)**2+60),r=g*Math.PI/180;s+=Math.sin(r)*d*d;k+=Math.cos(r)*d*d}return Math.atan2(s,k)};
// talha: enche uma forma de cortes, com luz variando a grossura
function talha(c,forma,[x0,y0,w,h],{ang,d=16,L=40,w:gr=6,luz=()=>1,cor=PAPEL,s=1}){
  const r=sorteio(s);c.save();if(forma)c.clip(forma);
  for(let y=y0,i=0;y<y0+h;y+=d,i++)for(let x=x0+(i%2)*L*.45;x<x0+w;x+=L*.92){
    const X=x+(r()-.5)*L*.5,Y=y+(r()-.5)*d*.55,l=luz(X,Y);if(l<.08)continue;
    goiva(c,X,Y,L*(.6+r()*.7)*(.6+l*.4),gr*l*(.7+r()*.5),ang,cor)}
  c.restore()}
const P2=d=>new Path2D(d);
const cheia=(c,p,cor=TINTA)=>{c.fillStyle=cor;c.fill(p)};
const traco=(c,p,w,cor=PAPEL)=>{c.strokeStyle=cor;c.lineWidth=w;c.stroke(p)};

/* ---------- Cabeça do bode, de frente (1000x1100). Cada parte é uma chapa solta, para animar ---------- */
const espelha=(c,f)=>{f(c,0);c.save();c.translate(1000,0);c.scale(-1,1);f(c,1);c.restore()};
const FR={
 chifre:P2('M478 268C470 170 404 74 286 46C178 22 84 74 60 172C52 210 76 220 90 192C120 132 184 118 246 144C322 176 362 232 378 306Z'),
 orelha:P2('M346 330C274 290 146 292 58 366C28 394 24 430 50 436C160 456 276 440 348 404Z'),
 cabeca:P2('M500 226C566 226 628 248 654 304C676 356 662 420 646 476C630 536 616 594 620 650C624 694 646 716 642 754C636 800 566 808 500 818C434 808 364 800 358 754C354 716 376 694 380 650C384 594 370 536 354 476C338 420 324 356 346 304C372 248 434 226 500 226Z'),
 pescoco:P2('M322 430C306 560 250 660 168 760C96 850 62 970 52 1100L948 1100C938 970 904 850 832 760C750 660 694 560 678 430Z'),
 queixo:P2('M376 784C374 850 402 904 446 922C480 936 520 936 554 922C598 904 626 850 624 784C570 808 430 808 376 784Z'),
 barba:P2('M430 900C424 950 432 1000 416 1046C444 1030 452 1016 460 994C462 1030 470 1062 492 1096C508 1066 520 1040 522 1004C534 1024 548 1036 574 1046C562 1000 574 950 570 900Z'),
 boca:P2('M392 756C376 850 378 960 404 1026C430 1076 570 1076 596 1026C622 960 624 850 608 756Z'),
 lingua:P2('M410 900C390 800 416 716 470 710C486 709 494 719 500 719C506 719 514 709 530 710C584 716 610 800 590 900Z')};
const olhoF=P2('M343 402C360 360 426 350 474 394C462 450 380 462 343 402Z');
const recorte=(x,y,w,h,k,f)=>{const[e,c]=folha(w,h,k);c.translate(-x,-y);f(c);return{e,x:x+w/2,y:y+h/2,h}};
// rosto mais largo e focinho mais curto que o traço original
const cara=(x,y,w,h,k,f)=>recorte(500+(x-500)*1.3,226+(y-226)*.9,w*1.3,h*.9,k,c=>{c.translate(500,226);c.scale(1.3,.9);c.translate(-500,-226);f(c)});
const olhar=c=>{c.translate(0,402);c.scale(1,1.36);c.translate(0,-402)};
const parteBode={
 pescoco:k=>recorte(40,400,920,700,k,c=>{cheia(c,FR.pescoco);talha(c,FR.pescoco,[40,430,920,670],{ang:x=>1.57-(x-500)*.0019,d:19,L:56,w:8,s:14,luz:(x,y)=>Math.abs(x-500)<176-(y-700)*.16?0:.95})}),
 chifre:(lado,k)=>recorte(lado?500:30,10,470,320,k,c=>{const f=(c,m)=>{traco(c,FR.chifre,13);cheia(c,FR.chifre);c.save();c.clip(FR.chifre);
   for(let i=0;i<21;i++){const t=i/20,a=-.12-t*2.75,cx=236,cy=300-t*66,r1=126,r2=290;c.beginPath();c.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*.95);c.quadraticCurveTo(cx+Math.cos(a-.09)*(r1+r2)/2,cy+Math.sin(a-.09)*(r1+r2)/2,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);c.lineWidth=9.5-t*4.5;c.strokeStyle=PAPEL;c.stroke()}c.restore()};
   if(lado){c.translate(1000,0);c.scale(-1,1)}f(c)}),
 orelha:(lado,k)=>recorte(lado?634:6,270,360,190,k,c=>{if(lado){c.translate(1000,0);c.scale(-1,1)}traco(c,FR.orelha,14);cheia(c,FR.orelha);const d=P2('M318 342C246 324 150 338 80 394C160 406 256 398 318 386Z');talha(c,FR.orelha,[24,280,330,170],{ang:campo([[90,410,-28],[200,330,-14],[340,320,14],[330,410,-6],[200,430,4]]),d:14,L:44,w:6,s:3+lado,luz:()=>.85});cheia(c,d);talha(c,d,[80,322,250,84],{ang:-.12,d:13,L:52,w:5,s:9+lado,cor:SOL,luz:()=>.95})}),
 boca:k=>cara(350,740,300,340,k,c=>{traco(c,FR.boca,30,PAPEL);traco(c,FR.boca,16,TINTA);cheia(c,FR.boca,SOL);
   // céu da boca riscado em direção à garganta
   const r=sorteio(6);c.save();c.clip(FR.boca);for(let i=0;i<54;i++){const a=i/54*6.283,d=108+r()*26;goiva(c,500+Math.cos(a)*d*.86,872+Math.sin(a)*d*1.02,44+r()*40,7,a,TINTA)}c.restore();
   c.fillStyle=TINTA;c.beginPath();for(let a=0;a<6.3;a+=.2)c.lineTo(500+Math.cos(a)*(60+r()*5),868+Math.sin(a)*(52+r()*6));c.fill()}),
 lingua:k=>cara(386,694,228,200,k,c=>{cheia(c,FR.lingua,SOL);traco(c,FR.lingua,9,TINTA);traco(c,P2('M500 740C495 790 498 840 500 890'),7,TINTA);talha(c,FR.lingua,[416,726,170,150],{ang:x=>1.57+(x-500)*.004,d:24,L:26,w:4.5,s:8,cor:PAPEL,luz:x=>x<468?.9:0})}),
 queixo:k=>cara(362,750,276,350,k,c=>{traco(c,FR.barba,12);cheia(c,FR.barba);talha(c,FR.barba,[410,900,170,200],{ang:x=>1.57-(x-498)*.003,d:13,L:62,w:6.5,s:5});
   // bode só tem dente na frente em baixo
   for(let i=0;i<6;i++){const x=422+i*26.4,y=766+Math.abs(i-2.5)*4;c.fillStyle=TINTA;c.beginPath();c.roundRect(x-3,y-4,30,60,8);c.fill();c.fillStyle=PAPEL;c.beginPath();c.roundRect(x+1,y,22,54,6);c.fill()}
   traco(c,FR.queixo,12);cheia(c,FR.queixo);talha(c,FR.queixo,[374,800,252,130],{ang:x=>(x-500)*-.006,d:14,L:32,w:6,s:9,luz:(x,y)=>y>822?.9:0})}),
 cabeca:k=>cara(316,190,368,650,k,c=>{traco(c,FR.cabeca,14);cheia(c,FR.cabeca);
   const f=campo([[500,250,90],[430,270,112],[570,270,68],[360,330,100],[640,330,80],[500,360,90],[440,480,112],[560,480,68],[380,500,74],[620,500,106],[470,600,94],[530,600,86],[400,640,96],[600,640,84],[390,760,20],[610,760,-20],[440,740,52],[560,740,128]]);
   talha(c,FR.cabeca,[320,220,360,600],{ang:f,d:14,L:42,w:7,s:17,luz:(x,y)=>{for(const l of[407,593])if((x-l)**2/8200+(y-402)**2/6200<1)return 0;
     if(y>648&&Math.abs(x-500)<104&&y<772)return 0;if(y>786)return 0;const m=Math.abs(x-500);return y>430&&y<660?(m<34?1.1:m<66?.12:.85):.9}});
   // brancos dos olhos
   c.save();olhar(c);espelha(c,c=>{traco(c,olhoF,24,TINTA);cheia(c,olhoF,PAPEL)});c.restore();
   // focinho: narinas em vírgula e o risco do lábio
   espelha(c,c=>{cheia(c,P2('M412 676C424 650 462 650 480 682C474 704 456 700 446 692C434 684 420 690 412 676Z'),PAPEL);cheia(c,P2('M424 677C434 662 458 664 468 684C456 690 440 676 424 677Z'));traco(c,P2('M398 716C410 730 430 734 452 728'),5)});
   traco(c,P2('M476 712C488 726 512 726 524 712M500 724L500 768'),7);
   // sorriso torto: sobe de um lado só
   traco(c,P2('M366 768C404 796 456 792 500 770C548 796 604 780 630 712'),9);
   // topete
   const r=sorteio(11);for(let i=0;i<19;i++){const x=436+i*7+r()*5,a=1.95-(i/18)*.85+r()*.2;goiva(c,x,206+r()*16,96+r()*52,21,a,TINTA)}for(let i=0;i<15;i++){const x=442+i*8.4+r()*5,a=1.95-(i/14)*.85+r()*.2;goiva(c,x,214+r()*18,70+r()*46,6,a)}}),
 // moldura: pálpebra pesada e sobrancelhas, uma baixa e a outra arqueada
 moldura:k=>cara(320,262,360,220,k,c=>{olhar(c);const an=(p,q)=>{const g=new Path2D('M300 280H700V480H300Z');g.addPath(olhoF);return g};
   espelha(c,(c,m)=>{traco(c,olhoF,15,TINTA);cheia(c,P2(m?'M344 404C360 352 424 344 472 394C440 384 392 380 344 404Z':'M344 404C360 348 424 340 474 398C436 402 388 396 344 404Z'));traco(c,P2(m?'M352 401C392 380 438 381 466 394':'M352 405C390 398 436 401 466 398'),4);traco(c,P2('M366 450C396 468 434 461 460 438'),5)});
   goiva(c,346,356,122,25,x=>.16+(x-346)*.0022);goiva(c,662,350,128,27,x=>Math.PI+.75-(662-x)*.0092)}),
 pupilas:k=>cara(340,350,320,110,k,c=>{olhar(c);for(const x of[407,593]){c.fillStyle=TINTA;c.beginPath();c.roundRect(x-25,399,46,25,9);c.fill();c.fillStyle=PAPEL;c.beginPath();c.arc(x+10,408,4,0,7);c.fill()}}),
 pisca:(lado,k)=>cara(lado?520:330,335,150,135,k,c=>{olhar(c);if(lado){c.translate(1000,0);c.scale(-1,1)}traco(c,olhoF,22,TINTA);cheia(c,olhoF);traco(c,P2('M352 410C380 436 432 434 462 402'),8);traco(c,P2('M372 432L364 446M400 438L396 454M430 434L434 450'),5)})};
// montagem plana, para a marca e para navegador sem 3D
function bodeFrente(k=1,abre=.25,comPescoco=1){const[e,c]=folha(1000,1100,k),p=(q,dy=0,sy=1)=>{const w=q.e.width/q.e.height*q.h;c.drawImage(q.e,q.x-w/2,q.y-q.h/2+dy,w,q.h*sy)},A=abre*212;
  if(comPescoco)p(parteBode.pescoco(k));for(const l of[0,1]){p(parteBode.chifre(l,k));p(parteBode.orelha(l,k))}p(parteBode.boca(k),0,.4+.6*abre);p(parteBode.lingua(k),A*.93);p(parteBode.queixo(k),A);p(parteBode.cabeca(k));p(parteBode.pupilas(k));p(parteBode.moldura(k));return e}

/* ---------- Bode de corpo inteiro (700x640), olhando para a direita ---------- */
function bodeInteiro(k=2,cor=TINTA,corte=PAPEL,halo=0){const[e,c]=folha(700,640,k);
  const corpo=P2('M150 250C190 214 260 214 330 224C390 230 430 212 462 170C476 146 486 122 512 108C548 94 580 112 604 142C622 160 640 172 640 188C638 206 614 212 588 210C566 214 556 236 548 268C540 312 520 346 494 366C480 380 470 392 452 396C380 414 290 410 222 398C176 392 140 350 138 306C138 284 140 262 150 250Z');
  const pernas=['M430 372L486 372C484 420 470 452 472 486L476 584L494 606L446 606L446 494C440 450 432 420 430 372Z','M486 340L520 330C530 380 552 410 552 450L590 520L612 528L596 548L566 540L520 466C500 430 484 390 486 340Z','M150 340L236 380C226 430 214 446 214 476L228 584L246 606L198 606L180 484C170 450 146 400 150 340Z','M214 380L268 390C268 430 262 452 268 482L290 584L308 606L262 606L238 490Z'].map(P2);
  const rabo=P2('M156 260C128 244 108 214 116 180C134 198 146 208 172 226Z');
  const chifre=P2('M520 116C500 76 452 44 392 62C366 70 352 92 350 116C378 86 420 82 452 100C474 112 488 126 496 142Z');
  const chifre2=P2('M534 110C526 66 484 26 424 32C470 48 496 84 508 124Z');
  const barba=P2('M592 206C600 240 596 262 580 288C572 270 562 262 556 236Z'),orelha=P2('M504 142C478 150 452 170 440 200C472 204 508 190 520 160Z');
  const tudo=[...pernas,rabo,chifre2,corpo,chifre,barba];if(halo)tudo.forEach(p=>traco(c,p,halo,corte));tudo.forEach(p=>cheia(c,p,cor));
  talha(c,corpo,[130,100,520,320],{ang:campo([[180,300,60],[260,250,15],[340,300,70],[420,260,-35],[470,300,80],[500,180,120],[560,170,20],[300,380,20]]),d:16,L:34,w:7,s:21,cor:corte,luz:(x,y)=>y>375?.25:(x>556&&y<160&&x<600)?0:.95});
  pernas.forEach((p,i)=>talha(c,p,[130,330,500,290],{ang:1.5,d:26,L:40,w:5,s:30+i,cor:corte,luz:()=>.7}));
  c.save();c.clip(chifre);for(let i=0;i<13;i++){const t=i/12,x=506-t*150,y=120-Math.sin(t*2.6)*52+t*8;goiva(c,x-4,y-26,54,6,1.35+t*.7,corte)}c.restore();
  cheia(c,orelha,cor);traco(c,orelha,5,corte);
  c.fillStyle=corte;c.beginPath();c.ellipse(566,146,12,8,.2,0,7);c.fill();c.fillStyle=cor;c.fillRect(559,143,14,5);
  goiva(c,612,186,30,5,.1,corte);return e}

/* ---------- Paisagem ---------- */
// serra: silhueta com cortes acompanhando a encosta
function serra(W,H,fn,{s=1,linhas=9,passo=16,L=46,w=6,k=1,esv=.12}={}){const[e,c]=folha(W,H,k),r=sorteio(s);
  c.fillStyle=TINTA;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=6)c.lineTo(x,fn(x)+(r()-.5)*2.5);c.lineTo(W,H);c.fill();
  for(let i=0;i<linhas;i++){const off=9+i*passo+i*i*1.1;for(let x=-L*r();x<W;x+=L*(.75+r()*.6)){if(r()<i*esv*.55)continue;
    const y=fn(x)+off+(r()-.5)*5,a=(X)=>Math.atan2(fn(X+8)-fn(X-8),16)*(1-i*.05);
    goiva(c,x,y,L*(.6+r()*.7),w*(1-i/linhas*.55)*(.7+r()*.5),X=>a(X))}}
  return[e,c]}
function mandacaru(c,x,y,h,s=1,cor=TINTA,corte=PAPEL,halo=1){const r=sorteio(s),g=h*.115;
  const br=(pts,g,so)=>{c.strokeStyle=so?corte:cor;c.lineWidth=g;c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length-1;i++)c.arcTo(...pts[i],...pts[i+1],g*.9);c.lineTo(...pts[pts.length-1]);c.stroke();if(so)return;
    c.strokeStyle=corte;for(const o of[-.2,.14]){c.lineWidth=g*.085;c.setLineDash([h*.05,h*.022]);c.lineDashOffset=r()*30;c.save();c.translate(g*o,0);c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)c.arcTo(...pts[i],...pts[i+1],g*.9);c.lineTo(...pts[pts.length-1]);c.stroke();c.restore()}c.setLineDash([]);
    // espinhos
    for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[p,q]=pts[i+1],n=Math.hypot(p-a,q-b)/(h*.055);if(Math.abs(p-a)>Math.abs(q-b))continue;for(let j=1;j<n;j++){const t=j/n;for(const l of[-1,1])goiva(c,a+(p-a)*t+l*g*.42,b+(q-b)*t,h*.035,h*.011,l>0?-.5:Math.PI+.5,cor)}}};
  const b=(lado,y0,d,alt,gg)=>br([[x,y-h*y0],[x+lado*h*d,y-h*y0],[x+lado*h*d,y-h*(y0+alt)]],g*gg);
  const B=[[-1,.34,.2,.36,.8],[1,.44,.21,.4,.82],[1,.24,.36,.26,.68],[-1,.55,.12,.3,.62]],tr=[[x,y+4],[x,y-h*.5],[x,y-h]];
  if(halo){const m=g*.42;for(const[l,y0,d,al,q]of B)br([[x,y-h*y0],[x+l*h*d,y-h*y0],[x+l*h*d,y-h*(y0+al)]],g*q+m,1);br(tr,g+m,1)}
  B.forEach(q=>b(...q));br(tr,g)}
function sol(k=1){const[e,c]=folha(1000,1000,k),r=sorteio(5);c.translate(500,500);
  for(let i=0;i<32;i++){c.save();c.rotate(i*Math.PI/16);c.fillStyle=SOL;const g=i%2;c.beginPath();c.moveTo(268,-26+g*6);c.lineTo(g?390:480,0);c.lineTo(268,26-g*6);c.fill();c.restore()}
  c.fillStyle=SOL;c.beginPath();for(let a=0;a<6.3;a+=.09)c.lineTo(Math.cos(a)*(250+r()*4),Math.sin(a)*(250+r()*4));c.fill();
  return e}
function lua(k=1){const[e,c]=folha(1000,1000,k),r=sorteio(8);c.translate(500,500);c.fillStyle=PAPEL;c.beginPath();for(let a=0;a<6.3;a+=.07)c.lineTo(Math.cos(a)*(470+r()*6),Math.sin(a)*(470+r()*6));c.fill();
  for(let i=0;i<120;i++){const a=r()*6.28,d=300+r()*165;goiva(c,Math.cos(a)*d,Math.sin(a)*d,30+r()*50,3+r()*3,a+1.57,TINTA)}return e}
// céu riscado: marcas de goiva em volta do sol
function ceu(W,H,cx,cy,{s=2,d=46,cor=TINTA,min=0,w=3.4,vaz=.45,fora}={}){const[e,c]=folha(W,H),r=sorteio(s);
  for(let R=min;R<Math.hypot(W,H);R+=d){const n=Math.floor(R*6.28/(d*2.1));for(let i=0;i<n;i++){if(r()<vaz)continue;const a=(i+r()*.6)/n*6.28,x=cx+Math.cos(a)*(R+r()*d*.6),y=cy+Math.sin(a)*(R+r()*d*.6);if(x<-50||y<-50||x>W+50||y>H+50||fora?.(x/W,y/H))continue;goiva(c,x,y,d*(.4+r()*.7),w*(.5+r()*.7),a,cor)}}return e}
function estrelas(W,H,s=3,n=120,fora){const[e,c]=folha(W,H),r=sorteio(s);for(let i=0;i<n;i++){const x=r()*W,y=r()*H,t=3+r()*r()*13;if(fora?.(x/W,y/H))continue;for(let j=0;j<4;j++)goiva(c,x,y,t*(j%2?1:1.7),t*.34,j*Math.PI/2,PAPEL)}return e}

/* ---------- Desenhos das capas dos folhetos (300x300) ---------- */
const CAPAS={
 pote(c){const p=P2('M104 74L196 74L188 104C240 128 256 170 244 210C234 246 206 266 150 266C94 266 66 246 56 210C44 170 60 128 112 104Z');cheia(c,p);cheia(c,P2('M92 56L208 56L202 78L98 78Z'));
  talha(c,p,[40,100,220,170],{ang:(x,y)=>(x-150)*-.0009*(y-120),d:15,L:34,w:6,s:3,luz:(x)=>x>205?.2:x<90?1:.75});traco(c,P2('M66 160C110 176 190 176 234 160'),7);
  for(let i=0;i<9;i++)traco(c,P2(`M${72+i*18} ${182+Math.sin(i/8*3.1)*8}l9 14l9 -14`),4.5);cheia(c,P2('M30 268L270 268L262 280L40 280Z'))},
 galinha(c){cheia(c,P2('M66 128C40 100 38 66 54 44C60 60 70 62 72 48C82 60 92 76 98 104Z'));
  const p=P2('M60 118C80 104 96 110 116 124C142 138 164 128 176 98C184 74 198 60 216 64C232 68 238 82 234 98C230 128 226 170 200 196C172 224 112 224 84 194C62 172 54 142 60 118Z');cheia(c,p);cheia(c,P2('M200 66C196 48 206 42 212 52C216 38 228 42 226 56C236 50 240 62 230 74Z'),SOL);cheia(c,P2('M234 84L256 94L232 100Z'));cheia(c,P2('M228 102C240 108 238 124 228 126C220 120 220 108 228 102Z'),SOL);
  const asa=P2('M86 146C110 130 150 140 168 158C156 188 116 196 96 178C88 168 84 158 86 146Z');talha(c,p,[50,60,200,170],{ang:campo([[80,140,40],[140,200,10],[200,120,100],[200,170,120]]),d:13,L:22,w:5,s:6,luz:(x,y)=>y<92&&x>196?0:.9});cheia(c,asa);talha(c,asa,[80,130,100,70],{ang:.35,d:11,L:44,w:5.5,s:4});traco(c,asa,4);
  c.fillStyle=PAPEL;c.beginPath();c.arc(216,82,6,0,7);c.fill();c.fillStyle=TINTA;c.beginPath();c.arc(217,82,2.6,0,7);c.fill();
  for(const x of[128,156])traco(c,P2(`M${x} 214L${x+2} 246M${x+2} 246l-14 8M${x+2} 246l16 6M${x+2} 246l0 10`),5,TINTA);
  for(const[x,y]of[[52,254],[84,264],[214,262]]){c.fillStyle=TINTA;c.beginPath();c.ellipse(x,y,15,19,.2,0,7);c.fill();c.fillStyle=PAPEL;c.beginPath();c.ellipse(x-3,y-2,8,11,.2,0,7);c.fill()}cheia(c,P2('M26 276L274 276L266 285L36 285Z'))},
 casa(c){cheia(c,P2('M34 134L98 58L228 58L268 134Z'));cheia(c,P2('M52 134L250 134L250 262L52 262Z'));for(let i=0;i<5;i++)for(let j=0;j<11;j++){const y=72+i*13,x=96-i*11+j*(12.6+i*2.1);traco(c,P2(`M${x} ${y}q4 9 9 0`),4)}
  cheia(c,P2('M62 146L240 146L240 252L62 252Z'),PAPEL);talha(c,P2('M62 146L240 146L240 252L62 252Z'),[62,146,180,110],{ang:0,d:12,L:30,w:3.2,s:4,cor:TINTA,luz:()=>.7});
  cheia(c,P2('M130 172L172 172L172 252L130 252Z'));traco(c,P2('M140 184L140 246M151 184L151 246M162 184L162 246'),3.5);for(const x of[80,192]){cheia(c,P2(`M${x} 174h32v36h-32z`));cheia(c,P2(`M${x+5} 179h9v26h-9zM${x+18} 179h9v26h-9z`),SOL)}cheia(c,P2('M20 262L282 262L274 274L30 274Z'))},
 boi(c){const p=P2('M64 126C88 108 126 104 146 86C162 78 178 92 184 104C200 104 206 110 212 116L238 110L248 128L262 158C264 172 250 180 236 174L216 164C212 184 204 196 196 200L198 262L176 262L172 208C146 214 116 212 100 204L98 262L76 262L72 200C58 186 54 146 64 126Z');cheia(c,p);cheia(c,P2('M112 200L128 204L126 262L108 262Z'));cheia(c,P2('M154 206L166 204L164 262L148 262Z'));
  talha(c,p,[50,80,220,130],{ang:campo([[80,150,75],[130,120,10],[160,170,60],[200,140,80],[240,140,60]]),d:14,L:26,w:5.5,s:8,luz:(x,y)=>x>214&&y<140?0:.9});traco(c,P2('M222 114C214 92 222 74 240 70M240 112C246 92 262 86 274 92'),9,TINTA);
  c.fillStyle=PAPEL;c.beginPath();c.arc(236,132,5.5,0,7);c.fill();c.fillStyle=TINTA;c.beginPath();c.arc(237,132,2.4,0,7);c.fill();traco(c,P2('M66 130C48 150 46 180 52 212'),6,TINTA);cheia(c,P2('M44 206L60 206L56 232L46 230Z'));
  for(let i=0;i<13;i++){const x=24+i*21;traco(c,P2(`M${x} 278q2 -14 -6 -24M${x} 278q2 -16 8 -22`),3.6,TINTA)}cheia(c,P2('M18 274L282 274L276 284L26 284Z'))},
 pedra(c){const p=P2('M18 262L84 128L112 150L160 60L206 126L224 112L284 262Z');cheia(c,p);talha(c,p,[18,60,270,205],{ang:campo([[80,160,-62],[110,200,60],[160,100,-65],[190,140,55],[240,180,65],[160,220,-55]]),d:15,L:36,w:6.5,s:5,luz:(x,y)=>x<160?1:.35});
  traco(c,P2('M40 262L262 262'),10,TINTA);c.save();c.translate(196,206);c.rotate(.72);c.fillStyle=PAPEL;c.fillRect(-12,-76,24,152);c.fillStyle=TINTA;c.fillRect(-6,-70,12,142);const m=P2('M-74 -44C-40 -82 40 -82 74 -44C40 -62 -40 -62 -74 -44Z');traco(c,m,14);cheia(c,m,SOL);c.restore()},
 jangada(c){cheia(c,P2('M150 30L156 30L156 206L150 206Z'));const v=P2('M162 34C214 78 236 132 240 190L162 190Z');cheia(c,v,SOL);talha(c,v,[160,30,90,165],{ang:1.15,d:17,L:44,w:4,s:4,cor:TINTA,luz:x=>x>190?.9:.5});traco(c,v,6,TINTA);const w=P2('M144 60C108 96 84 146 78 190L144 190Z');cheia(c,w);talha(c,w,[74,60,74,134],{ang:1.9,d:14,L:40,w:5,s:6});
  const b=P2('M46 204L266 204C254 228 236 238 214 238L92 238C70 238 54 226 46 204Z');cheia(c,b);talha(c,b,[40,204,230,36],{ang:0,d:11,L:40,w:4,s:2});for(let j=0;j<3;j++)for(let i=0;i<8;i++)traco(c,P2(`M${8+i*38-j*14} ${254+j*13}q10 -13 19 0t19 0`),5,TINTA)}};
function capa(nome,k=2){const[e,c]=folha(300,300,k);CAPAS[nome](c);return e}

/* ---------- Gente da roda: bustos de frente (300x340) ---------- */
function gente({s=1,chapeu,oculos,bigode,barba,cabelo,desconfia,brinco,riso}){const[e,c]=folha(300,340,2);
  const roupa=P2('M14 340C20 280 60 262 112 250L188 250C240 262 280 280 286 340Z');
  if(cabelo==='longo'){const h=P2('M78 130C70 60 110 34 150 34C190 34 230 60 222 130C224 190 236 230 246 268L54 268C64 230 76 190 78 130Z');cheia(c,h);talha(c,h,[50,30,200,240],{ang:campo([[70,200,100],[230,200,80],[110,60,130],[190,60,50],[150,40,0]]),d:13,L:44,w:5.5,s,luz:()=>.9})}
  cheia(c,roupa);talha(c,roupa,[14,250,274,92],{ang:x=>x<150?-.5-(150-x)*.004:.5+(x-150)*.004,d:17,L:32,w:6,s:s+3,luz:x=>Math.abs(x-150)<36?0:.9});
  cheia(c,P2('M122 200L178 200L182 256L150 286L118 256Z'));cheia(c,P2('M128 200L172 200L175 252L150 274L125 252Z'),PAPEL);
  const r=P2('M92 118C92 74 118 58 150 58C182 58 208 74 208 118C210 170 190 224 150 228C110 224 90 170 92 118Z');for(const x of[90,210]){c.fillStyle=TINTA;c.beginPath();c.ellipse(x,142,13,22,0,0,7);c.fill();c.fillStyle=PAPEL;c.beginPath();c.ellipse(x,142,6,14,0,0,7);c.fill()}
  traco(c,r,14,TINTA);cheia(c,r,PAPEL);
  // sombra no lado direito do rosto
  talha(c,r,[160,90,52,136],{ang:campo([[200,120,95],[180,200,130]]),d:11,L:22,w:4,s:s+5,cor:TINTA,luz:x=>x>182?.95:0});
  // olhos amendoados
  for(const l of[-1,1]){const x=150+l*28,y=136,o=P2(`M${x-19} ${y+2}Q${x} ${y-17} ${x+19} ${y+2}Q${x} ${y+15} ${x-19} ${y+2}Z`);cheia(c,o,PAPEL);traco(c,o,5,TINTA);c.fillStyle=TINTA;c.beginPath();c.arc(x+(desconfia?7:0),y,6.5,0,7);c.fill();
    const sob=desconfia&&l>0?-16:0;goiva(c,x-23,y-19+sob+(desconfia&&l<0?6:0),46,10,x2=>(x2-x)*.018+(desconfia?-.1*l:0),TINTA)}
  traco(c,P2('M146 140C144 160 138 172 136 178C142 186 156 186 162 178'),5.5,TINTA);
  if(riso){const b=P2('M122 194Q150 200 178 194Q168 218 150 218Q132 218 122 194Z');cheia(c,b);cheia(c,P2('M130 198Q150 203 170 198L167 205Q150 209 133 205Z'),PAPEL)}else traco(c,P2(desconfia?'M130 206Q150 200 172 208':'M128 202Q150 210 172 202'),6,TINTA);
  if(barba){const b=P2('M92 150C96 176 106 186 124 188C140 178 160 178 176 188C194 186 204 176 208 150C212 210 190 250 150 254C110 250 88 210 92 150Z');cheia(c,b);talha(c,b,[88,150,124,106],{ang:campo([[100,190,75],[200,190,105],[150,230,90]]),d:12,L:24,w:4.6,s:s+7});cheia(c,P2('M130 204Q150 212 170 204Q150 220 130 204Z'),PAPEL)}
  if(bigode)for(const l of[-1,1]){const b=P2(`M150 186Q${150+l*26} 178 ${150+l*46} 200Q${150+l*22} 204 150 194Z`);cheia(c,b)}
  if(oculos){for(const x of[122,178]){c.strokeStyle=TINTA;c.lineWidth=7;c.beginPath();c.arc(x,138,25,0,7);c.stroke()}traco(c,P2('M146 134Q150 130 154 134M97 134L88 128M203 134L212 128'),6,TINTA)}
  if(cabelo==='curto'){const h=P2('M88 122C80 70 108 40 152 40C196 40 222 72 212 122C204 104 196 94 184 92C160 100 130 92 116 90C102 98 94 108 88 122Z');cheia(c,h);talha(c,h,[80,40,140,80],{ang:campo([[100,80,-50],[150,50,0],[200,80,50]]),d:11,L:24,w:4.5,s:s+2})}
  if(cabelo==='longo'){const h=P2('M86 130C84 84 112 48 150 48C188 48 216 84 214 130C204 104 180 84 150 80C120 84 96 104 86 130Z');cheia(c,h);talha(c,h,[84,46,134,84],{ang:campo([[100,90,-55],[150,60,0],[200,90,55]]),d:10,L:26,w:4.5,s:s+2})}
  if(cabelo==='alto'){const h=P2('M86 124C70 96 76 66 98 58C98 34 128 22 148 32C170 16 200 30 202 54C226 64 230 98 214 124C206 100 186 88 150 88C114 88 94 100 86 124Z');cheia(c,h);const q=sorteio(s);c.save();c.clip(h);for(let i=0;i<46;i++){c.strokeStyle=PAPEL;c.lineWidth=3.4;c.beginPath();const a=q()*6;c.arc(76+q()*150,28+q()*92,7,a,a+3.6);c.stroke()}c.restore()}
  if(chapeu==='couro'){const a=P2('M36 104C50 34 110 6 150 6C190 6 250 34 264 104C226 78 190 70 150 70C110 70 74 78 36 104Z');traco(c,a,8);cheia(c,a);talha(c,a,[34,4,234,104],{ang:x=>(x-150)*.008,d:13,L:26,w:4.5,s:s+1,luz:(x,y)=>y<40?.8:0});for(let i=0;i<7;i++){const t=(i-3)/3.6,x=150+t*92,y=52+t*t*26;for(let j=0;j<4;j++)goiva(c,x,y,j%2?9:14,5,j*1.57+t*.5)}}
  if(chapeu==='palha'){cheia(c,P2('M96 82C92 34 112 16 150 16C188 16 208 34 204 82Z'));const q=P2('M22 92C70 62 230 62 278 92C240 108 200 92 150 92C100 92 60 108 22 92Z');traco(c,q,7);cheia(c,q);talha(c,q,[20,66,262,44],{ang:x=>(x-150)*.003,d:9,L:22,w:4,s});talha(c,P2('M96 66C94 34 112 16 150 16C188 16 206 34 204 66Z'),[94,14,112,54],{ang:.05,d:10,L:20,w:4,s:s+2});c.fillStyle=SOL;c.fillRect(97,60,106,13)}
  if(brinco)for(const x of[88,212]){c.fillStyle=SOL;c.beginPath();c.arc(x,176,9,0,7);c.fill();c.strokeStyle=TINTA;c.lineWidth=4;c.stroke()}
  return e}
// troca os três canais pelas cores da vez (para uso fora do 3D)
function imprime(e,{tinta='#1a1210',papel='#e3cd9f',solc='#dd2c1a'}={}){const c=e.getContext('2d'),im=c.getImageData(0,0,e.width,e.height),d=im.data,h=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),T=h(tinta),P=h(papel),S=h(solc);
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const p=d[i]/255,s=d[i+1]/255,t=Math.max(0,1-p-s);for(let j=0;j<3;j++)d[i+j]=T[j]*t+P[j]*p+S[j]*s}c.putImageData(im,0,0);return e}
