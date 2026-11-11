// Real Time: scenes/hook2.js laid out as art, spelling MAKE IT REAL. The same code to read: plain/scenes/hook2.js

         import{                     spline               as     t    }    from              "./verse2.js"               ;import       {project as o}from"./hook.js";const
         e = t=>                     Math  .              max(0,Math.min(1,t));              const n                     =t=>{t=       e(t);return t*t*(3-2*t)};const s=(t
         ,o,e)=>                     t+(o-t)              *e;const a=(t,o,e)=>t              .map(((                     t,n)=>s       ( t,o[n],e)));const r=(t,o)=>[Math.
         sin ( t)*Math.       cos ( o),Math.       sin(o),                     - Math.       cos(t)*              Math  .              cos(o)]
         ;const c=Math.       PI/2,i=Math.PI       , h =3*                     Math.PI       /2,l=2*              Math.PI              ; const
         u=t=>(t%l+l)%l       ;       export       function                    createHook2   ({sync:              l     ,              verse2:
         f     ,       letters       :  p  ,       MODEL_GREEN                 :m,opts       :M={}})       { const                     d =(t,o
         )=> l .       word  (       "Hook",       t,o,1);                     const x       ={make1       :d(0,0)                     ,it1:d(
         0 , 1),       real1:d       ( 0,2),       make2:d                     ( 0,3),       real2:d       ( 0,5),                     make3:d
         ( 0,6),       real3:d       ( 0,8),       time1:d(0,10),make4:d(1,0),real4:d(       1,2),make5:d(1                            ,3),real5:d(1,5),make6:d(1,6
         ),real6       :d(1,8)       ,time2:       d ( 1 , 10)};const y=x.make1.start;       const  b = l .                            section("Verse 3").lines[0].
         words[0       ].start       ; const       k = l .d.vocals.filter((t=>t[0]>=x.       time2 . start-                            .05 &&t[0]<x.time2.end&&t[2]
         >=48)).                     map ( (       t=>t[0]                     )  )  .       filter(       ((t,o,e                     )=>!o||
         t-e[o-1                     ]>.03))       ; const                     g ={az:       3.96,el       :-.22};                     const w
         = 150 ;                     const z       =  x  .                     time1 .       start,v       =z+.36,                     S=v+.5,
         I = x .                     time1 .       end+.75                     ; const       A = x .              real5 .              start +
         .95,P=A                     +.65,E=       P +.75;                     const L       =(t,o,e              )=>({t:              t,v:[o,
         e ] });                     const G       ={from:                     x.real3       .start,              until:x              .make4.
         start ,                     cam : [       150,6,-                     166 ] ,       fov:1.5                     , yaw:[       2.5,2.6],pitch:[.04,.24],sun:t([L(x
         .real3.                     start,c       + .28,-                     .1),L(S       ,c+.28,                     -.06),L       (S+.45,c+.55,.22),L(I,i-.2,.58),L(x
         .make4.                     start,i       -.12,.6                     ) ] )};       const N                     ={from:       x .make4.start,until:x.time2.start,



                                                      cam : [ 178,2,-150],fov:                1.25,yaw:[h,h+.03],pitch:[.15,.12],sun:t
                                                      ([L(x.make4.start,i-.12,                .6 ) , L (x.make4.start+.7,h-.5,.4),L(x.
                                                      real5.start,h-.2,.14),L(                A ,h-.1,0),L(A+.7,h-.07,-.06),L(x.time2.
                                                              start,h-                                        .04,-.1)
                                                              ]  ) } ;                                        const R=
                                                              [ G ,N];                                        const F=
                                                              x.real3.                                        start  -
                                                              .04,T=x.                                        real3  .
                                                              start,H=                                        T + .22;
                                                              const O=                                        H-.04,$=
                                                              v + .1 ;                                        const D=
                                                              t=>1-n((                                        t-T)/(H-
                                                              T  ) ) ;                                        const U=
                                                              t=>  R .                                        find ( (
                                                              o=>t>=o.                                        from&&t<
                                                              o.until)                                        ) ;const
                                                              B=t=>!!U                                        (  t ) ;
                                                              const C=                                        t ([L(x.
                                                      time2.start,h-.04,-.1),L                                (x.time2
                                                      .end,h+.3,-.3)]);const W                                =t([L(x.
                                                      time2.start,.5,-.15),L(x                                . time2.



         end,.4,.8)]);const j=t([L(P-              .3,h-.95,.3),L(P,h-.62,.38),L(P+.45              ,h-.02,.45),L(E,h+.18              ,.44),L
         (E+.4,h+.2,.44)]);const K=([              t,o])=>({az:t,el:o});const Z=t=>{if              ( t <G.from)return g;              const o
         =U(t);return K(o?o.sun(t):C(              t))};const _=t=>K(W(t));const q=t=>              t >P-.35;const V=(t,o              )=>Math
         . min (                     Math.PI       - Math.                                   acos  (                     Math  .       max(-1,
         Math  .                     min(1,t       .reduce                                   (((t,e,                     n)=>t+e       *o[n]),
         0 )))),                     2.1 ) ;       const Y                                   =t=>K(j                     ( t ));       const J
         =(t,o,e                     =w)=>t.       cam.map                                   ( ((t,n                     )=>t+o[       n]*e));
         const Q                     =(t,o=U       ( t)||G                                   )=>   {                     const e       = Z(t);
         return J                    (o,r(e.       az,e.el                                   ) ) } ;                     const X       = ( t,o
         )=>[t[1]*o[2]-t[2]*o[1],t[2]              *o[0]-t[0]*o[2],t[0]*o[1]-t[              1]*o[0]];const tt=(t,o,e,n)=>{const       s=Math.
         max(o.el,.12),a=r(o.az,s),c=              [Math.cos(o.az),0,Math.sin(o              .az)],i=X(c,a);return J(t,a).map(((       t,o)=>t
         +(c[o]*Math.cos(e)+i[o]*Math              .sin(e))*n))};const ot=(()=>              {const t=f.MIRROR.slice(0,3).map(((       t,o)=>t
         -  f  .       GLASS[o                     ] )),o=                                   Math  .                     hypot (       ... t);
         return t      . map((                     t=>t/o)                                   ) })();                     const         et=()=>
         x.real1       .start+                     .25,nt=                                   x.real2                     .start;       const
         st=t=>n              ((t-et(              ))/(nt-                                   .1-et()                     )  )  ;       const
         at=t=>a              (  f  .              GLASS_TO                                  .slice(                     0,3),f.       GLASS .
         slice(0              ,3),st(              t ) ) ;                                   const                       rt =t=>       at (t).
         map(((t                     ,o)=>t-       ot [ o]*(f.GLASS[3]+.7)));const ct=       t=>   {                     const o       = t-nt,e=o*(5+4*Math.min(o,1.5)),s=
         .55,r=o                     *.7,c=f       .GLASS[3]+1.1;const i=Math.cos(e)*c       ,h=Math                     .sin(e)       *c,l=f.GLASS;const u=[i*Math.cos(r)
         -h*Math                     .sin(s)       * Math.sin(r),h*Math.cos(s),i*Math.       sin(r)+                     h*Math.       sin(s)*Math.cos(r)];return a(rt(nt)



         ,[l[0]+                     u[0],l[              1]+u[1],l[2]+u[2]],n(              (t-nt)/                     .3 ))};       const it=16;const ht=t=>{if(t>=S&&t
         <  I  )                     return{              body:"sun",lead:.3*(1              -n((t-I                     +.3)/.3       ) )};if(t>=I&&t<N.from)return{body:
         "sun" ,                     ring:it              *n((t-I)/.3)};if(t>=N              .from&&                     t < A )       return{body:"sun",lead:.32*(1-n((t-
         A+.5)/.5))};if       ( t >= P&&t<E)       return{                     body  :       "moon",              lead:.1              }     ;
         return null };       const lt=J(N,r       (h-.66,                     .36 ));       const                ut=J(N,              r(h+.12
         , - .04 ) ,7);       const  ft=t=>{       const o                     = .15 *       Math  .              sin (l.              beatAt(
         t)*Math       .PI);if       (t<et()       )/*ma*/                     return no     (t);if(       t <nt){                     const e
         =rt(t);       const s       =no(et(       )-.001)                     ;/*ke*/       return a      (s,[e[0                     ],e[1]+
         o,e[2]]       , n((t-       et ())/       .2))}if                     ( t <z)       return ct     (t);if(                     t < v){
         const o       =(t-z)/       (v-z),e       =tt(G,Z(t),-Math.PI/2,it);return a(       ct (z),e,o*o).                            map(((t,e)=>t+(e===1?14*Math
         .sin(o*       Math.PI       ):0)))}       if(t<S)return tt(G,Z(t),-Math.PI/2+       4*Math.PI*(t-v                            )/(S-v),it);const e=ht(t);if
         (  e ?.       ring  )       return tt     ( G , Z(t),-Math.PI/2+2*Math.PI*(l.       beatAt ( t)-l.                            beatAt ( I )),e.ring);if(e?.
         body===                     "sun" )       return Q                    ( t +e.       lead,U(       t));if(                     e?.body
         ===/**/                     "moon")       { const                     o=Y(t+e       .lead);       return J                    (N,r(o.
         az,o.el                     ))}if(t       >=A&&t<                     P  )  {       const o       =n((t-A                     )/(P-A)
         )     ;                     return a      (Q(A,N)                     ,lt,o).       map(((t              ,e)=>t+              (e===1?
         10*Math                     .sin(o*       Math.PI                     ):0)))}       if(t>=E              && t<N.              until){
         const e                     =Y(E+.1       ),s=J(N                     ,r(e.az       ,e.el))              ,c=n((t              -E)/.4)
         ;/* i*/                     return a      (s,ut,c                     ).map((       (t,e)=>                     t+(e===       1?o*c:0)))}return gt(t).cam.map(((o
         ,e)=>o+                     [2.5,3+       4*n((t-                     x.time2       .start)                     /.8),-6       ][e]))};const pt={cam:[138,7,-151.5
         ] ,yaw:                     Math.PI       /  2  ,                     pitch:-       .06,fov                     : 1.35,       shift:0};const mt=[178.5,1.5,-170];



                                                      const Mt={cell:[22,-23],                top :640,apart:220};const dt=[180,-180];
                                                      const xt=t=>t-Math.floor                (t);const yt=Array.from({length:480},((t
                                                      ,o)=>{const e=t=>xt(Math                .sin((o+1)*12.9898+t*78.233)*43758.5453)
                                                              ;return{                                        face:o%4
                                                              ,a:e(1),                                        y :e(2),
                                                              out:e(3)                                        ,up:e(4)
                                                              ,amber:e                                        (5)>.7}}
                                                              ));const                                        bt=[[0,0
                                                              ,1],[1,0                                        ,0],[0,0
                                                              ,-1],[-1                                        , 0,0]];
                                                              function                                        kt(t,o,e
                                                              ) {const                                        s = t-x.
                                                              time2  .                                        start;if
                                                              ( s < 0)                                        return;
                                                              for    (                                        const  t
                                                              of  yt){                                        const a=
                                                              Mt.apart                                        +(Mt.top
                                                              +600-Mt.                                        apart)*t
                                                      .y+s*(8+30*t.up);const r                                = (a-Mt.
                                                      apart)/(Mt.top-Mt.apart)                                ;const c
                                                      = n(r/.25)*(1-n((r-1.2)/                                .8));if(



         c<=.01)continue;const i=bt[t              .face],h=[i[2],0,-i[0]];const l=4+t              .out*6+s*(1+3*t.out);              const u
         =[dt[0]+i[0]*l+h[0]*(t.a-.5)              *9,a,dt[1]+i[2]*l+h[2]*(t.a-.5)*9];              const  f=(t.amber?[1,              .62,.12
         ]:[.08,1,.16]).map((t=>t*1.4              *c));o.seg3(u,[u[0],u[1]+e*.5,u[2]]              , f , - 1.5 ,false)}}              function
         gt (t){                     const o       =e((t-x                                   .time2.                     start)/       ( b -x.
         time2 .                     start))       ; const                                   a =1.5+                     2400  *       Math  .
         pow (o,                     3.2)+60       *  o  ;                                   const r                     =s(.25,       1.2,n((
         o -.3)/                     .7 ) );       return{                                   cam:[mt                     [0]-4*o       ,a,mt[2
         ]+9*o],                     yaw:.15       ,pitch:                                   r,fov:s                     ( 1.2 ,       1.4,o),
         shift:0                     }     }       function                                  wt (t){                     if(t<y)       return null
         ; if ( t >= x . time2.start)              return gt(t);if(t<$){if(t<O)              return pt ; const o=n((t-O)/($-O));       return{
         cam:a(pt.cam,G.cam,o),yaw:s(              pt .yaw,G.yaw[0],o),pitch:s(              pt.pitch,G.pitch[0],o),fov:s(pt.fov       ,G.fov,
         o ) , shift:0}}const o=U(t);              const e=o===G?n((t-S)/(I-S))              : n ( (t-o.from)/(o.until-o.from));       return{
         cam :o.       cam,yaw                     : s (o.                                   yaw[0],                     o.yaw[1       ] , e),
         pitch:s       (  o  .                     pitch[0                                   ] , o .                     pitch[1       ] , e),
         fov :o.       fov   ,                     shift:0                                   }}const                     zt ={x:       96 , y:
         742 ,w:              610 ,h:              250},vt                                   =  x  .                     time1 .       start ,
         St = x.              time2 .              start ;                                   const                       It=t=>n       ((t-vt)
         /.3)*(1              - n((t-              St)/.25                                   )  )  ;                     const         At=t=>t
         * 180 /                     Math.PI       ;function Pt(t,o){const s=It(t);if(       s <= 0)                     return null   ;const{x:a,w:r,h:i}=zt,h=zt.y+50*(1
         - n((t-                     vt)/.3)       )+60*n((t-St)/.25);const l=[],f=[];       const d                     =(t,o,e       ,n)=>l.push([[t,o],[e,o],[e,n],[t,n
         ],[t,o]                     ]  )  ;       const x=(t,o,e,n,s=false)=>{const a       =p(t,n)                     ,r=s?o-       a.width:o;for(const t of a.strokes)



         l.push(                     t.map((              ([t,o])=>[r+t,e+o])))              };d(a,h                     ,a+r,h+       i);x(M.captions?"SKY":"TIME",a+24,h
         +42,20)                     ; const              y=Z(t),b=_(t);const k              =((6+At                     (u(y.az       ) - c ) / 15 ) % 24 + 24 ) % 24 ;x(
         `${String(Math.floor(k)).padStart(2,"0")}:${String(Math.floor(k%1*60)).padStart(2,"0")}`,a+                     r-24,h+       42,20,true);const g=a+r/2,w=h+196,z
         =130;const v=[       ];for(let t=0;       t <=48;                     t++ ) {       const o              = Math.              PI*t/48
         ; v . push([g-       Math.cos(o)*z*       1.6 ,w-                     Math  .       sin(o)*              z ])}l.              push(v)
         ;l.push([[g-z*       1.75 ,w],[g+z*       1.75,w]                     ] ) ;x(       "E",g-z              * 1.75-              16,w+6,
         13 );x(       "W",g+z       *1.75+4       ,w+6,13                     );const       S =(t,o       )=>   {                     const n
         =e((u(t       ) - c)/       Math.PI       )*Math.                     PI    ;       return[       g-Math.                     cos(n)*
         z *1.6*       Math  .       cos   (       Math  .                     max(o,-       .3)),w-       Math  .                     sin   (
         Math  .       max(o,-       .3))*z*       1.2]};f.push({at:S(y.az,y.el),size:       4.5,k:2.2});if                            (b.el>-.1)f.push({at:S(b.az,
         b .el),       size  :       3.2 ,k:       1.2});const I=y.el<-.05&&b.el>-.05?       [ "MOON" ,b]:[                            "SUN",y];x((`${I[0]}  ALT `+
         `${At(I[1].el).toFixed(1)} `+             ` AZ `+/*t real time  make it rea*/       `${At(u(I[1].az)).toFixed(1)}`)           ,a+24,h+236,15);let A=0;for(
         const t                     of  l )       for(let                     o=1;o<t       .length       ; o++)A                     +=Math.
         hypot(t                     [o][0]-       t[o-1][                     0],t[o]       [1]-t[o       -1][1])                     ;let P=
         A*n((t-                     vt)/.4)       ; const                     E=m.map       ((t=>t*       1.1*s))                     ; for (
         const t                     of  l )       for(let                     e=1;e<t       .length              && P>0;              e++ ) {
         const[n                     ,s]=t[e       -1],[a,                     r]=t[e]       ,c=Math              .hypot(              a-n,r-s
         ) , i =                     Math  .       min(1,P                     / Math.       max (c,              1e-6));              o.seg(n
         ,s,n+(a                     -n)*i,s       +(r-s)*                     i,...E,       1.3 );P                     -=c}if(       P>0)for(const t of f)o.seg(...t.at,
         ...t.at                     , ...m.       map ( (                     o=>o*t.       k*s)),t                     .size);       return{panel:[a-14,h-14,a+r+14,h+i+
         14  ] ,                     panelDim      :.85*s}                     } const       Et =32;                     const         Lt = [ { at :x.make1.start,epoch:0,



                                                      bounces : 1 , photons:0,                every : 2 ,direct:true},{at:x.it1.start,
                                                      epoch : 0 , bounces : 1,                photons:0,every:2,direct:true,matteEvery
                                                      : true , keep:12},{at:x.                real1.start,epoch:1,bounces:1,photons:0,
                                                              every:2,                                        keep:16,
                                                              matteEvery                                      :true},{
                                                              at:nt-.1                                        ,epoch:1
                                                              ,bounces                                        :   1  ,
                                                              photons:                                        0,every:
                                                              2 ,keep:                                        64},{at:
                                                              x.real2.                                        start  ,
                                                              epoch:1,                                        bounces:
                                                              2      ,                                        photons:
                                                              1 << 18,                                        every:2,
                                                              keep:32}                                        , {at:x.
                                                              real2  .                                        start+.6
                                                              ,epoch:1                                        ,bounces
                                                              :   2  ,                                        photons:
                                                              1 << 18,                                        every:2,
                                                      keep : 64 },{at:x.make3.                                start  ,
                                                      epoch : 1 , bounces : 2,                                photons:
                                                      1<<18,every:4,keep:64},{                                at : T ,



         epoch :1,bounces:2,photons:1              << 18 ,every:4,keep:64,hold:true}];              const Gt=t=>t>=y&&t<H              ?  Lt .
         findLast((o=>t>=o.at)):null;              let Nt=0,Rt=null,Ft=-1;function Tt(              t,o){if(o?.epoch!==Rt              || t<Ft
         ||t-Ft>.25)Nt=0;Rt=o?.epoch;              Ft = t ; return o?o.hold?Nt:++Nt:0}              const  Ht={x0:150,x1:              172,z0:
         -162.5,                     z1  : -       140.5 ,                                   height:                     15,lamp       : 5.5 ,
         bright:                     14  } ;       const                                     Ot = x.                     it1   .       start ,
         $t = x.                     real1 .       start -                                   .08   ;                     const         Dt = x.
         make3 .                     start +       .08,Ut=                                   F +.02;                     const         Bt=[0,1
         ,2,3,4,                     5,6,7,8       ].map((                                   t=>d(0,                     t ) ));       const
         Ct=()=>                     { const       t=14,o=                                   ["MAKE"                     , "IT",       "REAL"]
         ,e=p(" ",1).width;const n=o.              reduce ( ( ( t,o)=>t+p(o,1).              width),0)+2*e,s=t/n;let a=(Ht.z1-Ht       .z0-t)/
         2+(M.boxShift??(M.boxNeon===              false?0:3.5)),r=Infinity,c=-              Infinity ;const i=[],h=[],l=[];for(       const t
         of o){const{strokes:o,width:              n}=p(t,s);let u=Infinity,f=-              Infinity;for(const t of o)for(let o       =1;o<t.
         length;       o++){i.                     push([a                                   +t[o-1]                     [0],t[o       -1][1],
         a+t[o][       0],t[o]                     [1]]);r                                   = Math.                     min(r,t       [o-1][1
         ],t[o][       1 ]);c=                     Math  .                                   max(c,t                     [o-1][1       ],t[o][
         1 ]);u=              Math  .              min(u,a                                   +t[o-1]                     [0],a+t       [o][0])
         ;f=Math              .max(f,              a+t[o-1                                   ][0],a+                     t[o][0]       ) } h .
         push(i.              length)              ;l.push                                   ([u,f])                     ;a+=n+e       *  s  }
         return{                     segs  :       new Float32Array(i.flatMap((([t,o,e       ,n])=>[                     t,c-o,e       ,c-n]))),ends:h,height:c-r,cut:[(l[
         0][1]+l                     [1][0])       /2,(l[1][1]+l[2][0])/2,l[0][0],l[2]       [ 1 ]],                     radius:       s *(M.boxR??.11),x:Ht.x1-.8,foot:M.
         boxFoot                     ?? ( M.       boxNeon ===false?8.2:4.5)}};let Wt=       null,jt                     = null;       const  Kt = ()=>{const t=[M.boxR,M.



         boxFoot                     ,  M  .              boxShift ,M.boxNeon].              join();                     if(t!==       Wt ) {Wt=t;jt=Ct()}return jt};const
         Zt=()=>                     (  M  .              boxNeonCol ??m).map((              t=>t*(M                     ./*l */       boxNeonK ??.6)));const _t=t=>{const
         o=Math.                     sin (t*              91.7 ) * 43758.5453 ;              return o                    - Math.       floor (o)};const qt=(t,o,e)=>{const
         n = t-o.start;       return n<=0?0:       n>.18?1                     :  _t (       Math  .              floor(t              *40)+13
         *e)>.4?1:.15};       const Vt=t=>({       ... Ht,                     rise:n(       (t-Ot)/              ($t-Ot)              ) ,on:t
         >= x . real1 .       start?1:0,open       :n((t-x                     .make3.       start)/              ( F -x.              make3 .
         start))       ,drain:       e((t-Dt       ) /(Ut-                     Dt ) ),       words:{       ...Kt()                     ,shown:
         M     .       boxWords      ===/**/       false?0                     :  Bt .       slice(0       , 3 ) .                     filter(
         (o=>t>=       o.start       )  )  .       length,                     ... M .       boxNeon       ===/**/                     false?{
         }:{neon       : Zt(),       glow:M.       boxGlow??2,lit:Bt.slice(0,3).map(((       o,e)=>qt(t,o,e                            ))),reach:M.boxReach??4}}});
         const         Yt=[(Ht       .x0+Ht.       x1)/2,(Ht.z0+Ht.z1)/2];const Jt=t=>       t < Dt ||t>=b?                            undefined :{reach:t>=Ut?1e4:
         14+16*(       t-Dt)/(       Ut-Dt),       from : Yt } ;const Qt=t=>t>=y&&t<x.       real3 . start;                            const Xt=[[Ht.x1,Ht.z1],[Ht.
         x1 ,Ht.                     z0],[Ht       .x0,Ht.                     z0],[Ht       .x0,Ht.       z1],[Ht                     .x1,Ht.
         z1 ] ];                     const         to=t=>{                     const o       = Math.       min (3,                     Math  .
         floor(t                     *4)),e=       t*4-o,n                     =Xt[o],       s=Xt[o+       1  ]  ;                     return[
         n[0]+(s                     [0]-n[0       ] ) *e,                     .35,n[1       ]+(s[1]              -n[1])*              e ] } ;
         const                       oo=[(Ht       .x0+Ht.                     x1 )/2,       Ht    .              height-              .7,(Ht.
         z0 +Ht.                     z1)/2];       const                       eo=[Ht.       x1-.4,0              ,Ht.z1-              .4  ] ;
         function                    no (t){       if(t<Ot                     ){const       o=e((t-                     y)/(Ot-       y));return a(f.model(f.end-.001),to
         (o),n((                     t - y)/       .06 ))}                     const o       =[eo[0]                     ,  Ht .       height-.5,eo[2]];if(t<$t)return[eo[
         0],Math                     . max (       .35,Vt(                     t).rise       *  Ht .                     height-       .5 ) , eo [ 2]];if(t<x.real1.start)



                                                      return a(o,oo,n((t-$t)/(                x.real1.start-$t)));return a(oo,rt(et())
                                                      ,n((t-x.real1.start)/(et                ()-x.real1.start)))}function so(t,o){if(
                                                      !Qt(t)||t>=x.real1.start                + .3||M.hideModel)return;const s=m.map((
                                                              o=>o*1.3                                        *(1-n((t
                                                              -x.real1                                        .start)/
                                                              .3 ))));                                        const a=
                                                              e((t-y)/                                        (Ot-y))*
                                                              4 ; for(                                        let t=0;
                                                              t<4;t++)                                        {const n
                                                              =e(a-t);                                        if(n<=0)
                                                              break;                                          const r=
                                                              Xt[t],c=                                        Xt[t+1];
                                                              o.seg3([                                        r[0],.05
                                                              ,r[1]],[                                        r[0]+(c[
                                                              0]-r[0])                                        *n,.05,r
                                                              [1]+(c[1                                        ]-r[1])*
                                                              n ] ,s,-                                        1.4,true
                                                              ) }const                                        r=Vt(t).
                                                      rise*Ht.height;if(r<=.01                                )return;
                                                      for ( let  t=0;t<4;t++){                                const e=
                                                      Xt[t],n=Xt[t+1];o.seg3([                                e[0],0,e



         [ 1 ]],[e[0],r,e[1]],s,-1.4,              true);o.seg3([e[0],r,e[1]],[n[0],r,              n [1]],s,-1.4,true)}}              function
         ao ( t , o , e , s ) {if(!e)              return null;const a=n((t-y)/.3)*(e.              hold?D(t):1);const{x:              r,y:c,w
         : i,h:h}=zt;const l=[];const              u=(t,o,e,n)=>l.push([[t,o],[e,o],[e              , n ] ,[t,n],[t,o]]);              const f
         =(t,o,e                     , n ,s=       false                                     )=>   {                     const a       =p(t,n)
         ,r=s?o-                     a.width       :o;for(                                   const t                     of  a .       strokes
         )l.push                     (t.map(       (([t,o]                                   )=>[r+t                     ,e+o]))       )  }  ;
         const M                     =  o  .       stats()                                   ;u(r,c,                     r+i,c+h       ) ; f (
         "PATH TRACED"               ,r+24,c       +42,20)                                   ;  f  (                     `GPU ${(M.gpuMs||0).toFixed(1)} MS`
         ,r+i-24                     , c+42,       20,true                                   ) ; f (                     `BOUNCES ${e.bounces}`
         , r + 24 , c + 92 , 15 ) ;f(              (`FRAMES SUMMED `+/*time  */              `${Math.min(s,e.keep??Et)}`),r+i-24       , c+92,
         15   ,   true   )   ;   f  (              (`${((M.w>>1)*(M.h>>1)/e.every/1e6).toFixed(2)}M `+`PATHS A `+`FRAME`),r+24,c       +134,15
         )  ;  if ( e . photons ) f (              (`${(3*e.photons/1e6).toFixed(2)}M `+     `PHOTONS THROUGH THE `+ `GLASS`),r+       24 , c+
         174,15)       ; const                     d = 1 /                                   Math  .                     sqrt  (       Math  .
         max (1,       Math  .                     min(s,e                                   .keep??                     Et )/e.       every))
         ;  f  (       "NOISE"                     ,r+24,c                                   +228,15                     );const       x=r+118
         , b =i-              142 ;l.              push([[                                   x,c+221                     ],[x+b*       d,c+221
         ]]);let              k=0;for              ( const                                   t of l)                     for(let       o=1;o<t
         .length              ; o++)k              +=Math.                                   hypot(t                     [o][0]-       t[o-1][
         0],t[o]                     [1]-t[o       -1][1]);let g=k*n((t-y)/.4)*(e.hold       ?D(t):1                     );const       w=m.map((o=>o*1.1*n((t-y)/.3)));for
         ( const                     t of l)       for ( let e=1;e<t.length&&g>0;e++){       const[n                     ,s]=t[e       -1],[a,r]=t[e],c=Math.hypot(a-n,r-s
         ) , i =                     Math  .       min(1,g/Math.max(c,1e-6));o.seg(n,s       ,n+(a-n                     )*i,s+(       r-s)*i,...w,1.3);g-=c}return{panel:



         [r-14,c                     -14,r+i              +14,c+h+14],panelDim:              .85*a}}                     const         ro=[0,1].map((t=>l.section("Hook",1
         ).lines                     [ t ] .              words ));const co=ro.              flatMap                     ((t=>[t       .slice(0,3),t.slice(3,6),t.slice(6)
         ] ) ) ;                     const                io=t=>t.toUpperCase()              ./*ma*/                     replace       (/[^A-Z!]/g,"");function ho(t,o){if
         (!M.captions||       t < y || t>=b)       return;                     const e       =  co .              findLast             ( (o=>t
         >=o[0].start))       ; const  s =e.       filter(                     (o=>t>=       o.start              &&io(o.              text)&&
         !Bt.includes(o       )));const a=s.       map ( (                     o=>{if(       o !==x.              time2 )              return io
         (o.text       );const       e = k .       filter(                     (o=>t>=       o ) ) .       length;                     return"TI"
         + "I" .       repeat(       Math  .       max(0,e                     - 1 ))+       "ME!"})       );const                     r=40,c=
         .2,i=o.       typeWidth     (" ",r,       c ) +r*                     .25   ;       const h       =a.map(                     ( t=>o.
         typeWidth     (t,r,c)       ) );let       l=960-(h.reduce(((t,o)=>t+o),0)+i*(       a.length-1))/2                            ;s.forEach(((e,s)=>{o.type({
         text:a[       s],x:l,       y:1006,       cap:r,tracking:c,color:[1,.97,.93],       alpha :n((t-e.                            start )/.09)});l+=h[s]+i}))}
         return{       H : x ,       start:y       , end : b,view:wt,model:ft,sunAt:Z,       warmFrom :t=>{                            const  o =Gt(t);return o?Lt.
         find ((                     t=> t .       epoch                       === o .       epoch))       .  at :                     null },
         frame(t                     ,e,a={}       ){const                     c = a .       view ||       wt,i=a.                     model||
         ft,h=a.                     now??t;       const l                     =n((Z(t       ) . el+       .05 ) /                     .25 ) ;
         const u                     = [y,N.       from,x.                     time2 .       start].              filter(              (o=>o<=
         t)).pop                     (  )  ;       const p                     =  a  .       model?i              :t=>ft(              Math  .
         max(t,u                     )  )  ;       const d                     = ! !a.       bare  ;              const b              =  f  .
         frame(f                     . end -       .001,e,                     {now:h,       view:c,                     model:p       ,panel:false,bare:d,trail:a.trail??
         ( t>=nt                     &&t<z||       t<et()+                     .15?30:       B(t)?{n                     :70,dt:       .015 } : 8 ) ,emph:a.emph??1+1.6*l,
         floods:                     a     .       floods                      ??!(Qt(       t)&&t>=                     x.real1       . start)});if(!d)so(t,e);if(t>=et()



                                                      &&t<nt&&!M.hideModel&&!d                ){const o=ft(t),s=at(t),a=n((t-et())/.15
                                                      )*(1-n((t-nt+.15)/.15));                e.seg3(o,s.map(((t,o)=>t+ot[o]*0)),m.map
                                                      ( ( t=> t *1.6*a)),-1.6,                false ) }const k=d?null:Gt(t),g=Tt(t,k);
                                                              const w=                                        d ?null:
                                                              ao(t,e,k                                        ,g)||Pt(
                                                              t , e );                                        const v=
                                                              ht(t);if                                        ( v&&!M.
                                                              hideModel                                       && ! d){
                                                              const o=                                        ft(t),s=
                                                              U ( t );                                        const a=
                                                              v . body                                        ==="sun"
                                                              ?Q(t,s):                                        (t=>J(N,
                                                              r(t.az,t                                        .el)))(Y
                                                              ( t ) );                                        const c=
                                                              a.map(((                                        t,e)=>t-
                                                              o[e])),i                                        = Math .
                                                              hypot  (                                        ... c );
                                                              const h=                                        ( v.body
                                                      ==="moon"?1:n((t-S+.15)/                                .2))*(1+
                                                      1.4*l);for(let t=0;t<12;                                t++  ) {
                                                      const n=o.map(((o,e)=>o+                                c [e]*t/



         12)),s=o.map(((o,e)=>o+c[e]*              (t+1)/12));if(i>.5)e.seg3(n,s,m.map              ((o=>o*2.2*h*(1-.5*t/              12))),-
         1.8 , false )}}const I=t>=x.              time2.start&&!a.view;const P=I?gt(t              ) .cam[1]-gt(t-1/60).              cam[1]:
         0 ;if(I)kt(t,e,P);if(a.lyric              !==false&&!d)ho(t,e);const E=Z(t),L              =_(t);const G=n((E.el              + .05)/
         .25 ) ;                     const R       =n((t-S                                   +.2)/.6                     )*(1-n(       ( t -x.
         time2 .                     start -       .3)/.8)                                   );const                     F=(1-G)       * n((L.
         el+.05)                     / .2 );       const T                                   =  b  .                     verse2,       H = T .
         whitted                     ,O=st(t       );const                                   $ =[...                     at(t),f       .GLASS[
         3 ] ] ;                     const C       =F>G?r(                                   L.az,L.                     el):r(E       . az,E.
         el  ) ;                     return{       ... b ,                                   sun :C,                     sunPower      :F>G?.4
         :20,moon:F>G?1:0,exposure:s(              b .exposure,.4,G)*(t>A&&t<x.              time2 . start ?1.6:1),sunSize:.014,       lights:
         s ( 1 , .25,G),verse2:{...T,              power:T.power&&(Qt(t)?8:24),              puddles : .35,whitted:{...H,glass:[       ... $ .
         slice(0,3),H.glass[3]],orbs:              [1-O,H.orbs[1],H.orbs[2],0]}              ,murk:T.murk.map(((o,e)=>(e===0?o*s       (1,.4,R
         ):e===1       ?o*s(1,                     .02,R):                                   o)*(e<2                     &&Qt(t)       ?.1:1))
         )  }  ,       moonDisc                    :q(t)?[                                   ...(t=>                     r(t.az,       t.el))(
         Y (t)),       .03]:[0                     ,0,0,0]                                   ,/*ke*/                     moonSun       :(()=>{
         const o              =(t=>r(              t.az,t.                                   el))(Y(                     t)),e=r       (E.az,E
         . el );              return[              ...e,V(                                   o,e)]})                     (  )  ,       flare:(
         ( )=> {              const t              =o(c(h)                                   ,r(E.az                     ,E.el))       ;/* i*/
         return t                    &&E.el>       -.03?[...t,1]:[0,0,0]})(),handBack:       k?.hold                     ?D(t):0       ,paving:Jt(t),spire:I?Mt:undefined,
         rush:P,                     path :k       && ! k . hold ? {on:true,bounces:k.       bounces                     ,epoch:       k .epoch,keep:k.keep??Et,photons:k.
         photons                     ,every:       M . ptEvery ?? k.every??1,debug:(M.       ptDebug                     ??0)|(k       . direct ?4:0)|(k.matteEvery?16:0),



         box:Qt(                     t)?Vt(t              ) : undefined , ...M.              ptBounces                   ?     {       bounces:M.ptBounces}:{}}:undefined,
         ... w?{                     panel:w              }:{panel:undefined}}}              }}/*t*/
