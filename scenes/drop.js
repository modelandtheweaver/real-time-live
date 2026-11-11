// Real Time: scenes/drop.js laid out as art, spelling DROP. The same code to read: plain/scenes/drop.js

         import { project as t,toward              as n}from"./hook.js";import{                     PALE_BLUE  as  o}from              "./bridge.js" ; const  c=t=>
         Math . max(0,Math.min(1,t));              const s=t=>{t=c(t);return t*                     t*(3-2*t)};const a=(t              ,n,o)=>t+(n-t)*o;const e=(t,
         n,o)=>t.map(((t,c)=>a(t,n[c]              ,o)));const r=(t,n)=>t.map((                     (t,o)=>t-n[o]));const              h=(t,n)=>t.map(((t,o)=>t+n[o
         ] ) ) ;                     const i       =   t=>                     Math  .       hypot(t                     [0],t[1       ],t[2])                     ; const
         l =(t,n                     )=>   {       const o                     =r(n,t)       ,c=Math                     .hypot(       o[0],o[                     2 ] ) ;
         return[                     Math  .       atan2(o                     [0],-o[       2 ] ) ,                     Math  .       atan2(o                     [1],c)]
         };const                     f=t=>o.       map ( (                     n=>n*t)       )     ;                     export        function                    createDrop
         ({sync:                     u,build       :  m  ,                     hook2:M       ,opts:p                     = {}}){       const d                     =m.DROP
         ; const                     w=Math.       round(u                     .barAt(       d ) ) ;                     const y       = [ ...                     Array(8
         )].map(                     ( ( t,n       )=>u.bars[w+n]));const g=y[4              ];const                     x=d,v=y       [ 7 ];const b=(y[2]-y[1])/8;
         const A                     =  m  .       clock(d+1.5);const P=t=>t<d+              1.5 ?m.                     clock(t       ) : A+(t-d-1.5);const O=2.2;
         const S                     =  m  .       AT_DROP;const k=[[160,-80],[              208,-80                     ],[208,       - 32 ],[176,-32],[176,-64],[
         192,-64                     ],[192,       - 48]];       const D                     =  k  .                     slice(1       ).map((
         (t,n)=>                     Math  .       hypot(t       [0]-k[n                     ][0],t[                     1]-k[n]       [1])));
         const F                     =  D  .       reduce(       ( ( t,n                     )=>t+n)                     , 0 ) ;       const R
         = 8 /b;                     const T       =S[2]-k              [0][1],              C=y[1]-                     d;const       I=(()=>
         {let t=                     .01,n=C       ; for (              let o=0              ; o<60;                     o++ ) {       const o
         =(t+n)/                     2;if(R*       (C-o*(1              - Math.              exp(-C/                     o)))>T)       t = o ;
         else  n=o}return(t+n)/2})();              function                    j(t){if              (t<y[1]){const n=Math              .max(0,
         t -d);return R*(n-I*(1-Math.              exp(-n/                     I)))-T}              return 16*(u.beatAt(t              ) - u .
         beatAt(y[1]))}function B(t){              if(t<=0                     )/*ma*/              return[k[0][0],k[0][1              ] - t];



         for(let n=0;n<D.length;n++){              if(t<=D[n]||n===D.length-1){                     const o=Math.min(1,t/              D[n]);return e(k[n],k[n+1],o
         ) } t -=D[n]}}function _(t){              const n=j(t),o=B(Math.min(n,                     F ));const c=s((t-d)/              .35);return[a(S[0],o[0],c),a
         (S[1],O,c),t<y[1]?S[2]-(n+T)              : o[1]]}const z=t=>t<g?_(t):                     Ot (t).model;const H=              t=>{const n=B(t-.5),o=B(t+.5
         );const                     c=Math.       hypot(o                     [0]-n[0       ],o[1]-                     n[1])||       1     ;                     return[
         (o[0]-n                     [0])/c,       (o[1]-n                     [1])/c]       };const                     L =4.5;       function                    W ( t){
         const n                     = [ ] ;       const o                     = Math.       min(t,y                     [ 1 ]);       for(let                     t=d+.3;
         t<o;t+=                     1/30)n.       push ([                     ...z(t)       ,t]);if                     (t<d+.3       )/*ke*/                     return n
         ;if(t>=                     y [1]){       const o                     = Math.       min(j(t                     ) , F);       let c=0                     ;n.push
         ([k[0][                     0],O,k[       0][1],y                     [ 1]]);       for(let                     t=0;t<D       .length                     &&c+D[t
         ]<o;t++                     ){c+=D[       t];n.push([k[t+1][0],O,k[t+1              ][1],u.                     timeOfBeat    ( u . beatAt (y[1])+c/16)])}
         const s                     =B(o);n       .push([s[0],O,s[1],Math.min(              t,g)])}                     else n.       push ([...z(t),t]);return n}
         function                    q(t,n,o       ){const c=1-s((t-g)/.5);if(c              <=  0 )                     return;       const a=W(Math.min(t,g+.01))
         , h =8;                     for(let       s=1;s<a       .length                     ; s++){                     const l       =a[s-1]
         ,u=a[s]                     ,m=Math       .hypot(       u[0]-l[                     0],u[2]                     -l[2]);       const M
         = Math.                     max (1,       Math  .       ceil(m/                     2));for                     (let s=       0 ;s<M;
         s++ ) {                     const a       =e(l,u,              s/M),m=              e(l,u,(                     s+1)/M)       ; const
         p=Math.                     exp ( -       Math  .              max(0,t              -m[3])/                     L)*c;if       (p<.02)
         continue;                   const d       = ( t,n              )=>[n[0              ],t,n[2                     ]];E(n,       d(a[1],
         a),d(m[1],m),f(2.4*p),-2.8);              E (n,d(                     .06,a),              d(.06,m),f(.7*p),-1.8              );const
         w=Math.max(.3,i(r(e(a,m,.5).              slice(0                     , 3),o.              cam)));const y=O/h*.6              * 960/(
         Math.tan(o.fov/2)*w);for(let              t=1;t<h                     ; t++){              const o=t/h;E(n,d(a[1              ]*o,a),



         d(m[1]*o,m),f((.12+.12*o)*p)              ,-Math.min(6,Math.max(.6,y))                     )}}}}function E(t,n,o              ,c,s){t.seg3(n,o,c,s,true,0,
         0,true);t.seg3([n[0],-n[1],n              [2]],[o[0],-o[1],o[2]],c.map                     ((t=>t*.2)),Math.max(              s *2.4,-12),false,0,0,true)}
         function  G ( t , n ) {if(p.              hideModel)return;const o=z(t                     );n.seg3(o,o,f(4.2),-              4.2);n.seg3(o,o,f(.7),-12.5)
         ;n.seg3                     (o,o,f(       .16 ),-                     34);let       c=o;for                     (let o=       1;o<=8;                     o++ ) {
         const s                     = Math.       max(d,t                     -.1*o/8       );const                     a =t>=g       &&s>=g?                     Ot(s,Ot
         ( t ) .                     fallen)       .model:                     z(s);if       (i(r(a,                     c ) ) <       .001  )                     continue;
         n.seg3(                     c ,a,f(       2.2*(1-                     o/9)),-       3,true,                     0 , 0 ,       true);c                     = a } }
         function                    J(t,n){       m     .                     painting      (n,(n=>                     { const       o=t-d-(                     S[2]-n)
         /  U  .                     speed ;       return o                    <=0?1:(       1 +2.5*                     Math  .       exp(-o/                     .04))*(
         1 -s(o/                     .18))})       ) }const K=u.d.bass.filter((              t=>t[0]                     >=d-.03       && t [0]<v+.1));const N=(t,n
         )=>t<0?                     0:n[3]/       127 *(n[2]<36?1:.6)*(1-Math.              exp(-t/                     .03 ))*       Math.exp(-t/.2);const Q=t=>{
         let n=0                     ; for (       const o of K)n+=N(t-o[0],o);              return Math                 . min (       1.3 ,n)};const U={speed:250,
         reach :                     140,dt:       .025 };       const V                     =  35 ;                     function      X(t,n){
         const o                     =   new       Float32Array  ( 64 );                     let c=0                     ; for (       let n=0
         ; n<64;                     n++){o[       n]=Q(t-       n*U.dt)                     ;c=Math                     .max(c,       o [n])}
         const s                     =  p  .       danceOff             ? 0 :1;              return{                     amount:       s,...U,
         at:[n[0                     ],n[2]]       ,most:s              *c*(1.5              +.22*V)                     +.5,env       : o } }
         const Y                     =m.held       (  )  ;              const Z              =(t,n,o                     ,c,s)=>       { const
         a=B(t-n),e=H(t-n);const r=[a              [0]-e[1                     ]*c,O+o              ,a[1]+e[0]*c];const h              =B(Math
         .min(0,t+s)),i=Math.max(0,t+              s  )  ;                     return{              cam:r,at:[h[0],O*.8,h              [1]-i]}
         };function $(t){const n=s((t              -d-.35)                     / .9 );              const  o=z(t),c=j(t);              const r



         =Z(c,5,.9,-.7,8);const h=e(Y              .cam,r.cam,n);const[i,f]=l(h                     ,r.at);const u=Y.yaw+              Math.atan2(Math.sin(i-Y.yaw)
         ,Math.cos(i-Y.yaw))*n,m=a(Y.              pitch,f,n);return{cam:h,yaw:                     u,pitch:m,fov:a(Y.fov              ,1.15,s((t-d-.2)/.8)),shift:
         0 ,model:o}}const tt=(t,n,o=              t=>B(Math.min(F,t)))=>{let c                     =0,s=0;const a=24;for              (let e=0;e<=a;e++){const r=o
         (t-n+2*                     n*e/a);       c+=r[0]                     ;s+=r[1       ]     }                     return[       c/(a+1)                     ,s/(a+1
         ) ] } ;                     function      nt (t){                     const n       =(t-y[1                     ])/(y[2       ]-y[1])                     ; const
         o = p .                     craneTo       ??[178,                     40,-82]       ; const                     c = [a(       148,o[0                     ],s(n))
         ,a(25,o                     [1],s(n       ) ),a(-                     80,o[2]       ,s(n))]                     ; const       e=tt(j(                     t)+4,12
         );const                     [r,h]=l       (c,[e[0                     ],O,e[1       ] ] ) ;                     return{       cam :c,                     yaw :r,
         pitch:h                     , fov :       1.2   ,                     shift:0       }}const                     ot=j(y[       3]),ct=                     p     .
         dropSwing                   ??8,st=       p .dropLead??4;const at=t=>{              if (t<=                     ot    )       return B(t);const n=B(ot),o=
         H(ot-.5                     )     ;       return[n[0]+o[0]*(t-ot),n[1]              +o[1]*(                     t-ot)]}       ;const et=(t,n)=>{const o=tt
         (t-.5,n                     ,at),c=       tt(t+.5,n,at),s=Math.hypot(c              [0]-o[0                     ],c[1]-       o[1])||1;return[(c[0]-o[0])/
         s,(c[1]                     -o[1])/       s ] } ;       function                    rt (t){                     const n       =j(t),o
         =c((t-y                     [2])/(y       [3]-y[2       ] ) ) ;                     const e                     = tt(n-       12 ,10,
         at ),r=                     tt(n+4,       12,at);       const h                     = et(n-                     12,10),       i=et(n-
         st-6,10                     ),l=et(       n-st+6,              10  ) ;              const f                     =i[0]*l       [1]-i[1
         ]*l[0];                     const u       =[e[0]+              ct*f*h[              1],O+a(                     4.5,9.5       ,s(o)),
         e[1]-ct                     *f*h[0]       ]     ;              return{              cam :u,                     at:[r[0       ],O*.5,
         r[1]]}}function ht(t){const{              cam:n}=                     rt (t);              let  o=0,c=0,s=0,a=0;              for(let
         n=-8;n<=8;n++){const e=t+.5*              n /8,r=                     .5 +.5*              Math.cos(Math.PI*n/8)              ; const
         h=rt(Math.max(y[2],Math.min(              y[3],e)                     )  )  ;              const[i,f]=l(h.cam,h.              at);o+=



         r*Math.sin(i);c+=r*Math.cos(              i);s+=r*f;a+=r}return{cam:n,                     yaw :Math.atan2(o,c),              pitch:s/a,fov:1.25,shift:0}}
         function it(t){const n=c((t-              y[3])/(g-y[3]));const o=[186                     ,a(104,86,s(n)),-52];              const e=-Math.PI/2-.4*(1-n),
         r =-1.53;return{cam:o,yaw:e,              pitch : r,fov:1.15,shift:0}}                     function lt(t){if(t<y              [ 1 ])return $(t);if(t<y[2])
         return nt                   (t);if(       t<y[3])                     return ht     (t);if(                     t < g )       return it                   ( t ) ;
         return Ot                   ( t ) .       view  }                     const         ft=[22,                     -7],ut=       1.3,mt=                     4-ut,Mt
         =20/mt,                     pt =25;       const                       dt=[ft[       0]*8+4,                     pt*Mt/(       Mt -1),                     ft[1]*8
         + 4 ] ;                     const         wt =pt+                     52 /Mt,       yt =22;                     const         gt=it(g                     );const
         xt=i(r(                     gt.cam,       dt)),vt                     = Math.       acos ((                     gt.cam[       1]-dt[1                     ])/xt),
         bt=Math                     .atan2(       gt.cam[                     2]-dt[2       ] , gt.                     cam[0]-       dt[0]);                     const
         At = ((                     )=>   {       const t=.001,n=Math.ceil((v+              .5-g)/t                     ) +2,o=       new Float64Array(n);const c=
         t=>.85+                     .75*s((       t-g)/(v-g));for(let s=1;s<n;              s++ ) {                     const n       =g+(s-1)*t;o[s]=o[s-1]+t*(c(
         n)+c(n+                     t ))/2}       return c=>{if(c<=g)return 0;              const s                     =(c-g)/       t,a=Math.min(n-2,Math.floor(
         s ) ) ;                     return o      [a]+(o[       a+1]-o[                     a])*(s-                     a)}})()       ; const
         Pt=(t,n                     , o)=>[       dt[0]+o       * Math.                     sin(t)*                     Math  .       cos(n),
         dt[1]+o                     * Math.       cos(t),       dt[2]+o                     * Math.                     sin(t)*       Math  .
         sin(n)]                     ;/* i*/       function             Ot(t,n=              null ){                     const o       =At(t),
         c=s((t-                     g)/.6);       const r              = a(vt,              .06,c),                     h = bt+       .32*(t-
         g)+.6*s                     ((t-g)/       2 );let              i=xt*Mt              **-o,f=                     0;const       m =(wt-
         dt[1])/Math.cos(r);while(i<m              &&f<60)                     {i*=Mt;              f++ }if(n!==null){i*=              Mt**(n-
         f ) ; f=n}const M=Pt(r,h,i);              const[p                     ,d]=l(M              , dt ),w=s((t-g)/.5);              const y
         =gt.yaw+Math.atan2(Math.sin(              p - gt.                     yaw ) ,              Math.cos(p-gt.yaw))*w              ,x=a(gt



         .pitch,d,w);const v=Pt(.2,h+              .8 +.5*Math.sin(u.beatAt(t)*                     Math . PI /2),i*.55);              const b=e(_(g),v,s((t-g)/.45
         ));return{view:{cam:M,yaw:y,              pitch:x,fov:a(gt.fov,1.05,c)                     , shift : 0},model:b,              fallen : f,dist:i}}const St=
         t=>t<y[3]?null:{at:dt,scale:              t<g?0:Mt,cell:ft,half:mt,top                     :wt,roof:pt,fallen:t<              g ? 0 :Ot(t).fallen};return{
         start:x                     ,end:v,       model:z                     ,BARS:y       ,CRASH:                     g     ,       worldAt                     :P,view
         :  lt ,                     frame(c       , l,f){                     const u       =lt(c),                     d=P(c),       w=z(c);                     const x
         = c>=g;                     const v       = x?new                     Proxy(f       ,{get:(                     t,n)=>n       ===/**/                     "seg3"?
         ()=>{}:                     t[n]}):       f;const                     b = M .       frame(M                     . end -       .001,v,                     {view:(
         )=> u ,                     now :d,       model:(                     )=> w ,       bare  :                     true  ,       lyric :                     false ,
         floods:                     false})       ;G(c,f)                     ;q(c,f,       u);J(c,                     f  )  ;       const A                     =m.vcr(
         c , f);                     const O       =b.verse2;const S=m.dropAt(d              ),k=d-m                     .W_STOP       ; const  D =x?{...O.whitted,
         glass:[                     0,0,0,0       ] , mirror:[0,0,0,0]}:k<.5?{              ... O .                     whitted       , glass:S,orbs:[0,O.whitted.
         orbs[1]                     ,  O  .       whitted . orbs [2],1.33]}:O.              whitted                     ;let F=       null;if(k<.3){const n=t(u,r(
         S,u.cam                     )),o=i(       r (S,u.       cam ));                     const c                     = Math.       min(26,
         3.2/o)*                     (1-s(k/       .25 ));       if(n&&c                     >.4)F=[                     ...n,S[       3 ] /o/
         Math  .                     tan (u.       fov/2)*       960   *                     1.02,c]                     } const       R=F&&!p
         ./*t */                     dropFull      ?a(1,p.              dropShare            ?? ( p.                     dropPass      ===/**/
         false ?                     .7:.5),       s((F[3]              -2)/4))              :  1  ;                     const T       =c<y[1]
         ?t(u,r(                     w,u.cam       )):null              ; const              C = M .                     sunAt(M       .start-
         1 ) ; const  I = {...b,...u,              worldTime                   :d,sun:              n(C.az,C.el),sunPower              :  20 ,
         moon : 0,moonDisc:[0,0,0,0],              dance:{                     ...X(c,              e(w,dt,s((c-g)/.4))),              ... x?{
         amount:(p.danceOff?0:1)*a(1,              .5,s((c                     -g)/.5)              ) } : { } } , ... x?{              rainShift



         :r(u.cam,h(gt.cam,[0,-yt*(c-              g),0]))}:{},portal:St(c),...                     x  ?  { cityOff : 1 ,              beamCells:false}:{},verse2:{
         ... O , model : w , power:p.              hideModel?0:x?a(30,12*(Ot(c)                     .dist/24)**2,s((c-g)/              .3 ))*(Ot(c).fallen?0:1):30,
         color : o , rainShutter : 1,              whitted :D,windowsFrom:m.OC,                     glitch:[O.glitch[0],O              . glitch [ 1],d-P(c-.25),0],
         murk:O.                     murk  .       map(((t                     ,n)=>(n       ===1?t*                     .25:t)*       (n<2?a(                     1,.35,s
         ((c-g)/                     .5)):1)       ) ) }};                     return{       real:I,                     look :{       ... T?{                     flare:[
         ...T,s(                     (y[1]-c       )/.6)]}                     :{},...       F?{dof:                     F }:{},       ... A?{                     vcr:A}:
         {},...R                     <.999?{       realScale                   :R}:{}}       }}}}
