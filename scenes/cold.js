// Real Time: scenes/cold.js laid out as art, spelling REAL TIME. The same code to read: plain/scenes/cold.js

         import { osd as t,osdCounter              as  n } from"../osd.js";const c=t=>              Math.max(0,Math.min(1              , t ));
         const o=t=>{t=c(t);return t*              t*(3-2*t)};const s=(t,n,c)=>t+(n-t)              *c;const r=(t,n,c)=>t              .map(((
         t,o)=>s(t,n[o],c)));const a=              (t,n)=>t.map(((t,c)=>t-n[c]));const              e =(t,n)=>t.map(((t,c              )=>t+n[
         c ] ));                     const h       = ( t,n                                   )=> t .                     map ( (       t=>t*n)
         );const                     i = t=>       Math  .                                   hypot(t                     [0],t[1       ],t[2])
         ; const                     f=t=>h(       t,1/i(t                                   )  )  ;                     const u       = ( t,n
         )=>   {                     const c       =a(n,t)                                   ,o=Math                     .hypot(       c[0],c[
         2 ] ) ;                     return[       Math  .                                   atan2(c                     [0],-c[       2 ] ) ,
         Math  .                     atan2(c       [1],o)]                                   };const                     p =(t,n       )=>   {
         const  c =[Math.sin(t)*Math.              cos(n),Math.sin(n),-Math.cos              ( t)*Math.cos(n)],o=[Math.cos(t),0,       Math  .
         sin(t)];const s=[o[1]*c[2]-o              [2]*c[1],o[2]*c[0]-o[0]*c[2]              ,o[0]*c[1]-o[1]*c[0]];return{fwd:c,       right:o
         ,up:s}};const l=t=>()=>{t=t*              1664525 + 1013904223 >>> 0 ;              return t  /  4294967296  } ; export       function
         createCold    ({sync:                     m,build                                   :  M  ,                     letters       :d,end:
         y,opts:       w={}}){                     const v                                   = t=>m.                     bars[t]       ; const
         g=(v(1)       -v(0))/                     4;const                                   x = m .                     hits  (       "snare"
         ,0,v(1)              ).map((              t=>t[0]                                   )  )  ;                     const E       =  x  .
         length?              x [ x .              length-                                   1]:v(0)                     ; const       k=v(1)-
         g;const              R=v(4);              const A                                   =R+2*g;                     const P       =m.hits
         (/*ma*/                     "crash"       , 0,y)[0]?.[0]??v(5)-g;const S=.45;       const O                     =M.DROP       - .05;const T=1.4;const z=M.held();
         const D                     =  M  .       FROZEN.drop.slice(0,3),L=M.AT_DROP;       const b                     =[160.4       ,7.2,-12.5];const F=e(L,[0,-1.6,0])
         ; const                     I =.95;       const W=e(b,[2.6,1.6,4.5]);const j=       i (a(z.                     cam,D))       ,C=i(a(b,D));const N=f(a(z.cam,D)),



         U=f(a(b,D));function V(t){const n=o              (t);const c=j*(C/j)**              n;const                     i=f(r(N       ,U,o((n-.15)/.75)));const p=e(D,h(i
         , c ));const l=r(e(z.cam,h(f(a(D,z.              cam)),5)),F,o((n-.1)/              .8 ) );                     const[m       ,M]=u(p,l);return{cam:p,yaw:m,pitch
         : M , fov :s(z.fov,I,o((n-.2)/.7)),              shift:0}}const Y=t=>c              ((t-k)/                     (R-k));       function Z(t){if(t<k)return z;if(t<
                       R     )                                   return V                    (Y(t));const n       =.04*o((t-R)/(       A -R))+
                       .96*c((                                   t-A)/(P                     - A))**2;const       s=r(b,W,n),[a,       e]=u(s,
                       F  )  ;                                   return{                     ...V(1),cam:s,       yaw:a,pitch:e}       } const
                       _ =t=>{                                   const n                     =o((t-P       )/S);if       (n<.25)       { const
                       t=r(Z(P                                   ).cam,b                     ,n/.25)       ,[c,o]=       u(t,F);       return{
                       ...V(1)                                   ,cam:t,                     yaw :c,       pitch:o       }     }       return V
                       ( 1-(n-                                   .25 ) /                     .75 )};       const q       =t=>1-o       ( ( i ( a(t.cam,D))-.9)/.7);
                       const B                                   =t=>s(1                     ,  w  .       dropShare     ?? ( w.       dropPass===false?.7:.5),q(t)
                       );const                                   G=()=>w                     ./*ke*/       tapeShare     ?? .8 ;       const H=P+S;const J=t=>{if(t
                       <  H  )                                   return null                 ;if(t>=                     y     )       return t
                       ; const                                   n=c((t-                     H)/(y-H                     )),o=4*       n**3-3*
                       n ** 4;                                   return O                    +(y-O)*                     o  }  ;       const K
                       =t=>t<P                                   ?Z(t):_                     ( t ) ;                     const Q       =150,X=
                       7.5 ,$=                                   640   ;                     const                       tt = ((       )=>   {
                       const t                                   = V(1);                     return{                     ...p(t.       yaw ,t.
                       pitch),                            k:Math.tan(t.fov/2)}}              ) ( ) ;                     const         nt = [[1,.62,.12],[1,.22,.72],[.25,
                       .85,1],                            [.95,.95,1]];const ct              =(()=>{                     const t       ="REAL/TIME",{strokes:n,width:c}=d(
                       t,Q),o=                            960-c/2,s=l(20261018)              ; const                     r = [];       for(const t of n){let n=0;for(let c



         =1;c<t.length;c++){const[a,f              ]=t[c-1],[u,p]=t[c],l=Math.hypot(u-              a,p-f);for(let t=n;t<              l;t+=X)
         {const n=o+a+(u-a)*t/l,c=$+f              +(p-f)*t/l;const m=(n/1920*2-1)*tt.              k,M=(1-c/1080*2)*tt.k              * 9/16;
         const  d=[0,1,2].map((t=>tt.              fwd [t]+tt.right[t]*m+tt.up[t]*M));              const  y = 4 +13*s();              const w
         =e(b,h(                     d ,y));       const v                                   =s(),g=                     v <.12?       nt[3]:v
         <.3?nt[                     2 ] :n<       960?nt[                                   0]:nt[1                     ] ; r .       push({p
         :w,size                     :4.2*y*       tt . k/                                   960*i(d                     ),col:g       ,/* i*/
         twinkle                     :s()})}       n=(n-l)                                   %X;if(n                     <0)n+=X       }     }
         return r                    } ) ();       const                                     ot =new                     Float32Array  (  ct .
         length*                     12);ct.       forEach                                   ( ((t,n                     )=> ot.       set ( [
         ...t.p,t.size,...t.p,0,0,0,0              ,1],n*12)));function st(t,n,              c){if(t<k+1||t>P+S)return;const o=i       ( a (c.
         cam,b));const s=Math.exp(-((              o/1.4)**2));ct.forEach(((t,n              )=> { const  c = .3+2.6*s*(.8+.4*t.       twinkle
         );ot[n*12+8]=t.col[0]*c;ot[n              *12+9]=t.col[1]*c;ot[n*12+10              ] = t . col [2]*c}));n.segs3(ot,ct.       length)
         } const       rt = M.                     OSD   ;                                   function                    at(c,s,       r){if(c
         >= y+T)       return{                     };const                                   a=Math.                     floor(c       *60),e=
         a%2?1.2       : -1.2;                     const h                                   = r??O;                     if(c>=y       ){const
         n=o((c-              y)/.25)              ; t (s,                                   "▶ PLAY"                    , rt.x,       rt.y,rt
         .px,1-o              ((c-y-1              )/.3));                                   return n                    <1?{vcr       :[1-n,e
         ,a%120,              92+1100              *n]}:{}                                   }if(c<P                     ){let r       =0;if(c
         < E ) {                     const t       =x.filter((t=>t<=c)).length;r=(1-o(       c /E))*                     1140 *(       .35 +.65*(t*.618%1))+40*Math.sin(c*
         40  ) }                     const i       =o((c-E)/.05);t(s,"‖ PAUSE",rt.x,rt       . y,rt.                     px,i);n       ( s ,h,rt,i);const f=e+(c<E?6*Math.
         sin (c*                     90):0);       return{vcr:[1,f,a%120,92],vcr2:[1,0       ,r,c<E?                     1.6:1]}       }const i=r===null?0:(J(c)-J(c+1/60)



         ) * 60 ;const f=i<4?2:i<12?3:4;t(s,              "◀◀ REW",rt.x,rt.y,rt              .px,1);                     n(s,O*(       h-y)/(O-y),rt,1);const u=1180-(c-P)
         * ( 260+18*i)%1260;return{vcr:[1,e*              1.5,a%120,u],vcr2:[f,              1260/f,                     0,.62]}       }return{end:y,after:T,REW:P,tape:J,
         view:K,focus:q,share:B,tapeShare:G,              frozen(t,n,c){st(t,n,              c)},vcr                     :at,V:b       ,TITLE:R}}/*t real time  make it */
