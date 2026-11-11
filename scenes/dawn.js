// Real Time: scenes/dawn.js laid out as art, spelling MAKE IT REAL TIME!. The same code to read: plain/scenes/dawn.js

         import{                     toward               as  t , project as n}              from                        "./hook.js"   ;  import { PALE_BLUE  as  s } from
         "./bridge.js"               ;import              { songSun as o,lit as              r     ,                     clearing      as e}from"./morning.js";import{pose
         as  a ,                     placed               as  c , outline as i,              nearest                     as  l ,       walkFrom  as f,hair as h,behindHead
         as u,HEAD as p       , LEG_L  as m,       LEG_R                       as  M ,       projector            as  d ,              unprojector
         as w,lightLine       as   v  } from       "./figure.js"               ;import       {spline              as  g }              from
         "./verse2.js";       import       {       murmurationSteps            as  I ,       murmurationAt        as  y }              from
         "./starlings.js";/**/       import{       job  as                     x }from       "../jobs.js"  ; const                     P = t=>
         Math  .       max (0,       Math  .       min(1,t                     )  )  ;       const k       =t=>{t=                     P ( t);
         return t      *t*(3-2       * t )};       const b                     =(t,n,s       )=>t+(n       - t)*s;                     const R
         =(t,n,s       )=> t .       map(((t       ,o)=>b(t,n[o],s)));const j=(t,n)=>t       .map(((t,s)=>t                            -n[s]));const A=(t,n)=>t.map
         ( ((t,s       )=>t+n[       s ] ));       const L=t=>Math.hypot(t[0],t[1],t[2       ]);const W=t=>                            s.map((n=>n*t));const H=(t,n
         )=>   {       const s       =j(n,t)       , o = Math.hypot(s[0],s[2]);return[       Math.atan2(s[0                            ],-s[2]),Math.atan2(s[1],o)]
         };const                     S =(t,n       )=>{let                     s = t ;       while(s       .length                     >1)s=s.
         slice(1                     ).map((       (t,o)=>                     R(s[o],       t,n)));       return s                    [ 0 ]};
         export                      function      createDawn                  ({sync:       n,drop:       C,build                     :  F  ,
         hook2:B                     ,opts:O       = {}}){                     const D       =  n  .              section              (/*ma*/
         "Final Hook"                , 0 ) ;       const[T                     ,q,z,E]       =  D  .              lines .              map ( (
         t=> t .                     words))       ; const                     G=C.end       ; const              J = n .              bars  .
         findIndex                   ( (t=>t       >=  G -                     .001));       const K                     = [ ...       Array(12)].map(((t,s)=>n.bars[J+s])
         );const                     N=K[11]       ; const                     Q=o(n);       const U                     = t=>({       sun :Q(t),moon:null,phase:0});const
         V=t=>k(                     ( Q(t).       el+.05)                     / .25);       const X                     =[z[2],       z[5],E[2]],Y=E[4];const Z=[.42,.45,



                                                      .4];const $={cam:[158.5,                4.2 ,-40],yaw:Math.PI/2,pitch:-.005,fov:
                                                      .95 , shift:0};const _=[                174 , .35 , -40.6],tt=[174.5,2.4,-40.6];
                                                      const  nt =[240,26,-37];                const st=n.hits("snare",T[0].start-.15,T
                                                              [  0 ] .                                        start)[0
                                                              ]?.[0]??                                        T [ 0 ].
                                                              start  -                                        .03    ;
                                                              function                                        ot ( t){
                                                              const n=                                        P((t-G)/
                                                              (st-G));                                        return S
                                                              ( [ nt,[                                        205,12,-
                                                              39 ],_],                                        .4*n+.6*
                                                              n * n )}                                        const rt
                                                              =t=>R(_,                                        tt,1-(1-
                                                              P((t-st)                                        /.35))**
                                                              3);const                                        et = t=>
                                                              .06*Math                                        .sin((t-
                                                              st)*2.2)                                        ;  const
                                                              at=T[2].                                        start,ct
                                                      = K [ 4 ],it=q[4].start;                                const lt
                                                      = g([{t:st+.35,v:tt},{t:                                at , v:[
                                                      174.8,2.5,-40.6]},{t:T[5                                ].start,



         v :[179,3.5,-40.6]},{t:T[5].              start+.95,v:[185,4.5,-40.6]},{t:K[2              ],v:[192,5.3,-40.6]},              {t:K[2]
         + .72,v:[206,6.4,-40.6]},{t:              it - .24,v:[218,8.5,-41]},{t:it,v:[              230,12.5,-42]},{t:it+              .36,v:[
         238,15.5,-40]},{t:it+.96,v:[              233,17.5,-35.5]},{t:it+1.56,v:[223,              17.5 ,-40]},{t:ct,v:[              214   ,
         16.5 ,-                     44]}]);       const                                     ft = [[                     158.5 ,       4.2,-40
         ],[180,                     4.6 , -       40.2],[                                   204,7.5                     ,-40.5]       , [199,
         17,-42]                     ]     ;       function                                  ht (t){                     const n       = k((t-
         at)/(ct                     - at));       const s                                   =S(ft,n                     );const       o=[s[0]
         + 200 ,                     4.2,-40       ] ,r=R(                                   Yt (t),                     on (t),       .7  ) ;
         const[e                     ,a]=H(s       ,R(o,r,                                   k((t-at                     )/1.6))       )     ;
         return{ cam:s,yaw:e,pitch:a,              fov :.95,shift:0}}const ut=[              216 ,0,-40],pt=Math.PI/2,mt=4;const       Mt ={r:
         18.5 ,at:[216.4,5,-40],from:              1.43,to:0,y:[2.4,4],over:5};              const dt=K[4];const wt=(t,n,s,o)=>[       t[0]+s*
         Math . sin(n),o,t[2]+s*Math.              cos(n)];function vt(t){const              n=wt(Mt.at,b(Mt.from,Mt.to,t),Mt.r,       b(Mt.y[
         0],Mt.y       [1],t)+                     Mt.over                                   * Math.                     sin   (       Math.PI
         * t ));       const[s                     ,o]=H(n                                   ,Mt.at)                     ;/*ke*/       return{
         cam :n,       yaw :s,                     pitch:o                                   , fov :                     .95   ,       shift:0
         }}const              gt=[K[6              ]-.4,Y.                                   start -                     .05 ] ;       const
         It =t=>              vt(k((t              -gt[0])                                   /(gt[1]                     -gt[0])       )  )  ;
         const                yt = n.              beatAt(                                   Y.start                     );const       xt =t=>
         Math  .                     max(0,(       n . beatAt(t)-yt)/2);const Pt=t=>n.       timeOfBeat                  (yt+2*t       ) ; const kt=t=>k((t-Y.start)/.35);
         const                       bt=t=>1       -k((t-Y.start+.05)/.5);const Rt=t=>       a({s:xt                     ( t ) ,       walking : kt(t),reach:bt(t)});const
         jt=t=>c                     (Rt(t),       ut,pt,mt);const At=K[9];function Lt       ( t ) {                     const n       =Math.min(t,At),s=jt(n),o=R(s.hipL,



   s . hipR , .5);const r=k((n-Y.            start)/(At-Y.start            )  ) ;                  const       e=[o[0],b(Mt.at[1],3.8,r),o[2]                  ]    ;
   const a=wt(e,b(Mt.to,-Math.PI/            2+.2,r),b(Mt.r,17,            r ),b(                  Mt.y[1      ],4.2,r)+Mt.over*Math.sin(Math                  .PI*r)
               )    ;                              const[                  c,i]=H(a,e);      return{cam:a      ,yaw:c                                          ,pitch
               :i,fov                              : .95,                  shift : 0 }}      function Wt(      t){if(                                          O    .
               dawnCam                             )/* */                  return{     shift:      0,...O      ./*i*/                                          dawnCam
               };if(t                              < at )                  return $    ;if(t<      dt   )      return ht                                       (t);if
               ( t<Y.                              start)                  return It   ( t );      return Lt   ( t ) } const  Ht =t=>m.                        includes
               (t)?1:                              M    .                  includes    (t)?2:      0    ;      function St(t){const n=t                        . pts.
               map ((                              t=>t[3                  ] ) );                  let s=      -1,o=-                                          1;for(
               let t=                              0;t<n.                  length                  ;){if(      n [ t]                                          !==p){
               t++  ;                              continue}               let r=                  t    ;      while(
               r+1<n.                              length                  &&n[r+                  1]===p      ) r++;
               if(r-t                        >o-s){s=t;o=r}t=r+            1}if(s                  <0||n.      slice ( 0 , s ) . some ( Ht ))                  return null
               ;let r                        =0,e=-1;for(let t=            o+1;t<                  n    .      length&&e<0;t++){const s=Ht(n[                  t]);if



         ( ! s )                     continue;            if ( !r)r=s;else if(s              !==r)e=                     t }if(r       !== 1||e<0)return null;return[0,(t.
         at[s]+t                     .at[o])              / 2,t.at[e],t.total]}              const                       Ct = 6;       const  Ft=gt[0]+.5;const Bt=[[X[0].
         start,X                     [ 1 ] .              start,X[0].start,Z[0]              ],[X[1]                     .start,       K[6]-.95,X[1].start,Z[1]],[K[6]-.95
         , Ft,K[6]-.95,       .45]];const Ot       =([t,,n                     , s ],o       )=>   {              const r              = Math.
         max(t,o),e=r-t       , a =Math.min(       Math  .                     max(r,n       ),n+s)-              n     ;              return e
         +Ct*s/Math.PI*       ( 1 -Math.cos(       Math.PI                     *a/s))}       ; const              Dt=t=>{              for(let
         n=0;n<3       ; n++){       const s       =Bt[n];                     if(t<s[       1  ]  )       return n                    + Math.
         max (0,       Ot(s,t)       )/Ot(s,       s [1])}                     return 3      } ; let       Tt =[0,                     .3,.62,
         1  ]  ;       function      qt(t,n)       { const                     s=jt(t)       ,o=d(n)       ; const                     r=i(s,o
         );if(!r       ||  r .       line  .       length < 8)return null;const e=o(s.       tipR ) ;if(!e)                            return null;const a=l(r.line
         ,e);for       ( const       t of[1,       - 1]){const n=f(r.line,a,null,t),e=       St(n);if(e&&e[                            1 ] <e[2]){Tt=e.map((t=>t/n.
         total))       ;/*t */       return{       W : s,pr:o,w:n,found:true,ends:e}}}       const  c =f(r.                            line,a,o(A(s.headHi,[0,.1*mt
         ,0]))||                     e  )  ;       return{                     W:s,pr:       o ,w:c,       found :                     false ,
         ends:Tt                     . map((       t=>t*c.                     total))       }}const       zt=t=>1                     + .32*(
         .6*Math                     .sin(2*       Math.PI                     *2*t+.7       ) + .4*       Math  .                     sin (2*
         Math.PI                     * 5 *t+       2.1 ));                     let Et=       null  ;              function             Gt(){if
         (  Et )                     return Et     ; const                     t = O .       dawnCam              ?Wt(X[0              ].start
         ):vt(1)                     ,n=qt(X       [ 0 ] .                     start,t       ),s=w(t              );const              o=d(t),
         r =n.w.                     total ;       const e                     = n .w.       pts.map                     ( ((t,o       )=>s(t[0],t[1],t[2]*zt(n.w.at[o]/r)
         ) ) ) ;                     const a       =h(jt(X                     [ 0 ] .       start),                     pt,0),c       =u(jt(X[0].start),o),i=zt(n.ends[1]
         / r ) ;                     const l       =a.map(                     ( t=> {       const n                     = o(t);       return n ?s(n[0],n[1],n[2]*i):t}));



                                                      Et={pts:e,at:n.w.at,ends                :n.ends,hair:l,hairHidden:a.map((t=>c(t)
                                                      ) )};return Et}const Jt=                .35;function Kt(t,n,s){const o=jt(t),r=d
                                                      (n),e=w(n);const a=V(t),                c=1+1.6*a,i=1.25*c;const l=k((t-Y.start)
                                                              / Jt ) ;                                        const f=
                                                              (t,n,o,r                                        , e=true
                                                              )=> {let                                        a=null,c
                                                              = false;                                        for (let
                                                              l=0;l<t.                                        length ;
                                                              l++  ) {                                        const f=
                                                              n[l]<=o,                                        h =t[l];
                                                              if(f&&c)                                        v(s,a,h,
                                                              W(i*r),e                                        );a=h;c=
                                                              f }};let                                        p =null;
                                                              if(l<1){                                        const n=
                                                              Gt (),s=                                        Dt(t),o=
                                                              Math.min                                        (2,Math.
                                                              floor(s)                                        ) ;const
                                                              r=n.ends                                        [ o]+(n.
                                                      ends[o+1]-n.ends[o])*(s-                                o );f(n.
                                                      pts,n.at,r,1-l,false);if                                ( t < Y.
                                                      start)p=n.pts[Math.max(0                                , n .at.



         findIndex((t=>t>=r)))]}if(l>              0 ){const s=qt(t,n);if(s)f(s.w.pts.              map((t=>e(t[0],t[1],t              [2]))),
         s.w.at,Infinity,l)}const m=t              >=Y.start?1:k((Dt(t)-1.02)/.25);if(              m>0&&l<1){const t=Gt(              ) , n =
         Math.ceil((t.hair.length-1)*              m ) ; for ( let o=1;o<=n;o++)if(!t.              hairHidden [ o ]&&!t.              hairHidden
         [o-1])v                     ( s ,t.       hair[o-                                   1 ] ,t.                     hair[o]       ,W(i*(1
         - l )),                     false)}       if(l>0)                                   { const                     n =h(o,       pt,Math
         . sin (                     Math.PI       *xt(t))                                   *kt(t))                     ,e=u(o,       r);for(
         let t=1                     ; t <n.       length;                                   t++)if(                     !e(n[t]       )&&!e(n
         [t-1]))                     v(s,n[t       -1],n[t                                   ],W(i*l                     )  )  }       return{
         pen :p,                     tip :o.       tipR,W:                                   o  }  }                     function      Nt(t,s)
         {if(t<Y.start)return;const o              =V(t),r=1+1.6*o;for(let o=1;              o <=Math.floor(xt(t));o++){const e=       Pt(o),i
         =t-e;if(i>1.6)continue;const              l=c(a({s:o,walking:1}),ut,pt              ,mt),f=o%2?l.toeL:l.toeR;const h=o%       2 ? l .
         heelL : l.heelR,u=R(f,h,.5);              const p=n.hits("kick",e-.06,              e+.06).length?1:.7;const m=.2+4.2*(       1-Math.
         exp(-i/       .4)),M=                     Math  .                                   exp(-i/                     .5 )*p;       const d
         =64;for       (let t=                     0 ;t<d;                                   t++ ) {                     const n       =t/d*2*
         Math.PI       ,o=(t+1                     ) /d*2*                                   Math.PI                     ;s.seg3       ([u[0]+
         m*Math.              cos(n),              .012,u[                                   2 ] +m*                     Math  .       sin(n)]
         ,[u[0]+              m*Math.              cos(o),                                   .012,u[                     2 ] +m*       Math  .
         sin(o)]              ,W(1.4*              r *M),-                                   1.6   ,                     true,0,       0,true)
         } if(i<                     .3 ) s.       seg3([u[0],.05,u[2]],[u[0],.05,u[2]       ],W(4*r                     * Math.       exp(-i/.1)*p),-16,true)}}const Qt=g
         ([{t:G,                     v:[238,       13,-43]},{t:K[1],v:[235,13.5,-42]},       { t:it-                     .3 ,v:[       232,13,-42]},{t:it+.9,v:[234,17,-38
         ] },{t:                     ct-.9,v       :[225,18.5,-41]},{t:ct-.2,v:[219,18       ,-43]}]                     );const       Ut=g([{t:dt+.4,v:[-6,15,-6]},{t:X[2



   ].end,v:[-5,15,-6]},{t:Y.start            +2.5,v:[5,15,-3]},            {t:N,v                  :[9,14      , - 2 ]}]);const Vt=t=>k((t-Y.                  start+
   1)/2);const Xt=t=>{const n=Vt(            t ) ; if ( n <= 0)            return null             ;const      s=jt(t),o=R(s.hipL,s.hipR,.5);                  const
               r=t-Y.                              start;                  return{at:[o      [0]+.8,6.6,o      [2]],r                                          : 6.5,
               angle:                              2.5  +                  1.3*r,span:b      (1.2,3.6,k(r      / 3)),                                          speed:
               8.5  ,                              tilt :                  1.8  ,      phase:      .7*r,k      : n}};                                          const
               Yt=t=>                              {if(t<                  dt   )      return Qt   ( t );      const                                           n=jt(t
               ),s=R(                              n.hipL                  ,  n .      hipR ,      .5),o=      Ut(t),r=[s[0]+o[0],o[1],                        s[2]+o
               [ 2]];                              return R                (Qt(t)      ,r,k((      t-dt)/      1.6))};let Zt=null;const                        $t=new
               Float32Array                        (1200*                  6*12);                  const       _t=x((                                          ()=>I(
               {  n :                              1200 ,                  from:G                  -.1,to      :N+.2,                                          rate :
               24   ,                              roost:                  Yt   ,                  spread      :t=>b(
               15 ,5,                              Vt(t))                  ,floor                  :t=>b(      8.5  ,
               4.2,Vt                        (t)),speed:[5,10],            swirl:                  Xt   ,      predator : t=>t<dt?on(t):null,                  flee:9
               } )));                        const tn=()=>Zt??=            _t.get                  (  ) ;      function nn(t,n){tn();const s=                  Vt(t);



         const o                     =y(Zt,t              ,$t,s>.5?{each:3,dark              :  .8 ,                     span:.1       ,vee:true,hide:false}:{each:5,dark:
         b(.5,.8                     , s*2),              span :.075});n.segs3(              $t ,o)}                     const         sn=[[214,16.5,-44],[215.5,14,-43],[
         218,11,                     - 41]];              function on(t,n=null)              { if(t<                     st    )       return ot(t);if(t<st+.35)return rt(
         t ) ; if(t<at)       return A(tt,[0       ,et(t),                     0]);if(       t < dt)              return lt            ( t ) ;
         const  s=Gt().       pts[0];if(t<X[       0  ]  .                     start){       const n              = k((t-              dt)/(X[
         0 ] .start-dt-       .05));return S       ([...sn                     ,s],n)}       return n             ??(t<Y.              start?s
         :jt(t).       tipR )}       const         rn=t=>t                     < st?0:       Math  .       exp(-(t                     - st )/
         .09 ) ;       function      en(t,n)       { const                     s=t-st;       if (s<0       ||s>1.6                     )/*re*/
         return;       const o       =1+1.6*       V(t),r=                     160;for       (const[       t ,e,a]                     of [[0,
         46,4.5]       , [.09,       26,2.6]       ] ) { const c=s-t;if(c<=0)continue;       const i=.3+e*(                            1 - Math.exp(-c/.42)),l=a*o*
         Math  .       exp(-c/       .45 ) ;       for(let t=0;t<r;t++){const s=t/r*2*       Math.PI,o=(t+1                            )/r*2*Math.PI;n.seg3([_[0]+i
         * Math.       cos(s),       .012,_[       2]+i*Math.sin(s)],[_[0]+i*Math.cos(       o),.012,_[2]+i                            *Math.sin(o)],W(l),-3.2,true
         , 0 ,0,                     true)}}       }/*al*/                     function      an(t,n,       s){if(O                     ./* t*/
         hideModel                   )/*im*/       return;                     const o       =V(t),r       =1+2.2*                     o,e=(1+
         .6*o)*(                     t >=dt?       .55:1);                     n.seg3(       s,s,W(5       *r),-4*                     e ) ;n.
         seg3(s,                     s,W(.8*       r),-12*                     e ) ;n.       seg3(s,              s,W(.18              *r),-32
         * e ) ;                     const a       =rn(t);                     if ( a>       .01){n.              seg3(s,              s,W(12*
         r *a),-                     26 );n.       seg3(s,                     s,W(1.2       *r*a),-              110 ) }              const c
         =[G,dt]                     .filter       ( (n=>n                     <= t)).       pop ();                     if(t>=X       [0].start)return;let i=s;for(let s=
         1;s<=40                     ; s++){       const o                     = t -s*       .008;if                     ( o <c)       break; const a=on(o),l=(1-s/41)**2;
         if(L(j(                     a ,i))<       1e-4  )                     continue;     n.seg3(                     i ,a,W(       1.8*r*l),-2.4*e,true,0,0,true);i=a}



                                                      } return{ start:G,end:N,                BARS : K , view : Wt , model : t=>on(t),
                                                      murmuration : tn,figure:                t=>jt(t),loop:(t,n=null)=>qt(t,n===null?
                                                      Wt(t):vt(n)),frame(n,o,a                ) { const c=Wt(n),i=C.worldAt(n),l=U(n);
                                                              const f=                                        k((l.sun
                                                              .el+.02)                                        / .12 );
                                                              const h=                                        n>=X[0].
                                                              start?Kt                                        (n,c,a):
                                                              null   ;                                        const u=
                                                              on(n,h?.                                        pen);Nt(
                                                              n,a);en(                                        n,a);if(
                                                              !   O  .                                        noStarlings
                                                              )nn(n,a)                                        ;let p=B
                                                              .frame(B                                        .  end -
                                                              .001,a,{                                        view : (
                                                              )=>c,now                                        :i,model
                                                              : ()=>u,                                        bare   :
                                                              true   ,                                        lyric  :
                                                              false  ,                                        floods :
                                                      false});p=e(p,1,f);const                                m = t(c.
                                                      yaw , 0 ) ;p={...p,...c,                                worldTime
                                                      : i , beamWindow :[Math.                                floor((c



         . cam [ 0]+m[0]*90)/8),Math.              floor((c.cam[2]+m[2]*90)/8)]};p=r(p              , l , c ) ;const M=p.              verse2;
         const d=h&&n>=Y.start?R(h.W.              chestL ,h.W.chestR,.5):u;p.verse2={              ...M,model:d,power:O.              hideModel
         ? 0 : O.dawnPower??(n>=X[0].              start ? 18 : 30+320*rn(n)),color:s,              rainShutter   :  1  ,              windowsFrom
         : F.OC,                     glitch:       [  M  .                                   glitch[                     0 ] ,M.       glitch[
         1],.03,                     0]};if(       n < Y .                                   start )                     an(n,a,       u);else
         if(h&&!                     O     .       hideModel                                 ){const                     t=V(n),       s=1+2.2
         * t ;a.                     seg3(h.       tip ,h.                                   tip,W(3                     * s ),-       2.6);a.
         seg3(h.                     tip ,h.       tip ,W(                                   .5*s),-                     8  )  }       const w
         =  n >=                     140.5&&       n<151?O                                   ./*e */                     dawnShare     ??.9:1;
         return{ real : p,look:{...p.              flare?{flare:p.flare}:{},...              w<.999?{realScale:w}:{}}}}}}/* ma*/
