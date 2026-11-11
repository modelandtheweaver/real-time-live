// Real Time: scenes/build.js laid out as art, spelling POINT LINE TRIANGLE BLIT EX-OR MASK IT FLIP THE BIT OVERCLOCKS. The same code to read: plain/scenes/build.js

   import { project  as  t,                  toward  as  n}from                  "./hook.js";import            {/*m*/                  PALE_BLUE   as o}from"./bridge.js";import{
   osd as s,osdCounter as r                  } from"../osd.js";                  const  c =t=>Math.            max(0,                  Math .      min (1,t));const a=t=>{t=c(t);
   return t                *t*(3-      2*t)};                  const                   e=t=>1                  -(1-c(                  t))**3                  ;const
   i=t=>{                  t=c(t)      ;const                  n    =                  1.70158                 ,o=n+1                  ;/*a*/                  return 1
   +o*(t-                  1)**3+      n*(t-1                  )**2};                  const                   h=(t,n,o)=>t            +(n-t)                  *  o ;
   const                   f=(t,n      ,o)=>t                  .map((                  ( t ,s                  )=>h(t,n[s],            o )));                  const
   u=(t,n)=>t.map(((t,o)=>t            -n[o])                  )    ;                  const                   l=(t,n      )=> t.      map(((                  t,o)=>
   t+n[o]));const m=t=>Math            .hypot                  (t[0],                  t[1],t                  [ 2]);      const       p=(t,n                  )=>  {
   const                               o=u(n,                  t ),s=                  Math .                  hypot(            o [0],o[2]);                  return[
   Math .                              atan2(                  o[0],-                  o[2]),                  Math .            atan2(o[1],s                  ) ] };
   export                              function                createBuild             ({sync                  :  M ,                  hook2:                  d    ,
   verse3                              :  w ,                  tokens                  :  g ,                  letters                 :  x ,                  opts:v
   ={}}){                                    const  b=(t,n)=>M.                  word("Build",t,n);            const                   y  = {                  point:
   b(0,0)                                    , line : b ( 0,1),                  triangle : b(0,2),            blit:b                  (0,3),                  xor:b(



         1 , 0),                                          mask:b(1,1),it:b(1,2)              ,flip:b                     ( 1,3),       the : b(1,4),bit:b(1,5),cpu:b(2,0),
         gpu:b(2                                          ,1),tpu:b(2,2),flops:              b(2,3),                     mipmaps       :b(3,0),peta:b(3,1),and:b(3,2),over
         :b(3,3)                                          };const k=M.bars[Math              .round(                     M.barAt       ( y .over.end+.2))];const A=M.bars[
         Math  .                                                 round(M                     .barAt(                     k))+1]-       k;const
         P = M .                                                 bars  [                     Math  .                     round(M       .barAt(
         k))+4];                                                 const O                     =A/4,F=                     O / 4 ;       const I
         =M.bars                                                 [ Math.                     round(M.barAt(              k))+3];       const S
         =  y  .                                                 point .                     start-.02,B=P+              2.5   ;       const D
         =y.over                                                 .start,                     E=k-.25,L=1.2;              const R       =2**(L*
         (I-E)/A                                                 )     ;                     function      T(t){if       ( t <E)       return 1;if(t<I)return 2**(L
         *(t-E)/                                                 A);if(t                     <  P  )       return R      *(1-e((       t-I)/.12));return 1}const $=
         .001,C=                                                 Math  .                     ceil((B       +1-D)/$       ) +2,j=       new  Float64Array(C);j[0]=D;
         for(let                                                 t=1;t<C                     ; t++){              const n=D+(t-1       )*$;j[t
         ]=j[t-1                                                 ]+$*(T(                     n)+T(n+              $))/2}const q=       t=>{if(
         t <= D)                                                 return t                    ; const              n = (t-D)/$,o=       Math  .
         min(C-2                                                 , Math.                     floor(n                     )  )  ;       return j
         [o]+(j[                                                 o+1]-j[                     o])*(n-                     o ) } ;       const z
         =t=>(q(                                                 t)-q(t-                     1/30))*                     30    ;       const X
         =[160,2.6,-49];const G=-61;const H=              [ 160 , 3.37 , G],N=[              161.68,                     .45,G],       U=[158.32,.45,G];const W=[160,(H[1]
         + N [ 1]+U[1])/3,G];const Z=t=>t<y.              blit . start ? 0 :(M.              beatAt(                     t ) -M.       beatAt ( y .blit.start))*Math.PI/3;
         const _=(t,n,o=G)=>{const s=t[0]-W[              0];return[W[0]+s*Math              .cos(n)                     ,t[1],o       +s*Math.sin(n)]};const K=(t,n=G)=>[



         H,N,U].map((o=>_(o,t,n)));const Y=[       ] ; for ( let t=Math.ceil(M.                     beatAt(y.blit.start)*
         4-.25);;t++){const n=M.timeOfBeat(t       / 4 ) ; if (n>=y.flip.start)                     break; if (n>=y.blit.
         start-.03)Y.push(n)}const J=(G+126)       / Y.length;const Q=.42;const                     V ={south:-46,north:-
                       126,low                     : W[1],                     high:W[                     1 ] +2*
                       9.4 ,r:                     9.4 } ;                     const                       tt = V.
                       south-V                     .north,                     nt=2*tt                     +2*Math
                       .PI*V.r                     ; const                     ot =40;                     function
                       st(t){t                     =(t%nt+                     nt)%nt;                     const n
                       =(V.low                     +V.high                     )/2;let                     o;if(t<
                       tt)o=[0                     ,V.low,V.south-t];else if(t<                            tt+Math                     .PI*V.r){const s=(t-tt)/V.r;o=[0,n-
                       V . r *                     Math.cos(s),V.north-V.r*Math                            .sin(s)                     ]}else if(t<2*tt+Math.PI*V.r)o=[0,V
                       .high,V                     . north+(t-tt-Math.PI*V.r)];                            else  {                     const s=(t-2*tt-Math.PI*V.r)/V.r;o=
                       [0,n+V.                     r*Math.       cos(s),                                   V.south
                       + V .r*                     Math  .       sin(s)]                                   }/*ke*/
                       return[                     160+1.2       * Math.                                   sin (2*
                       Math.PI                     *t/nt*2              ),o[1],                            o [2]]}
                       const                       rt = y.              cpu   .                            start ,
                       ct =.3;                     const                at = V.                            south-G
                       ; const                     et =t=>                     at+ot*(              t-rt-ct*(1-Math.exp(-
                       (t-rt)/                     ct )));                     const                it = q(I+.2);function
                       ht (t){                     const n                     =y.line              . start ,o=n+.22,s=y.



         triangle.start,r=s            +.2,c=                  r +.2;            if(t<n)return H;if            ( t<o)                              return f (H,N,a((t-n)/(o-n)));
         if(t<s)return N;if            ( t<r)                  return f          (N,U,a((t-s)/(r-s)            ));if(                              t<c)return f(U,H,a((t-r)/(c-r)
   )  ) ;                  return _    (H,Z(t                  )  ) }      function                ft(t){      if (t<                              rt   )
   return ht               ( t );      const                   n =st(      et(t))                  ,o=ht(      rt ) ;                              return f
   (o,n,1                  -Math.      exp(-(t-rt)/            .12))}      const                               ut = {                              from:[
   191.5,                  52,-6]      ,to:[192,50,            - 10],      at : [                              201.8,                              5  , -
   48.4],fov:1.1};const lt=(t,n,o      ,s,r,c      )=>  {      const[      a,e]=p      (t,n),i=Math.tan(o      / 2 );                              const  h = [Math.sin(a)*
   Math.cos(e),Math.sin(e),-Math.      cos(a)      *Math.      cos(e)      ] ,f=[      Math.cos(a),0,Math      .sin(a                              )];const u=[f[1]*h[2]-f[
   2]*h[1                  ],f[2]      *h[0]-            f[0]*h[2],f[      0]*h[1                  ]-f[1]      *h[0]]                              ;const
   l =(s/                  1920*2      -1)*i,            m=(1-r/1080*      2)*i*9                  / 16 ;      return t                            .map((
   ( t ,n                  )=>t+c      *(h[n]                  +f[n]*      l+u[n]                  *m)))}      ;const                              mt=lt(
   ut.to,                  ut.at,      ut.fov                  , 640,      560  ,                  7.5 );      const                               pt =I+
   .3,Mt=                  P-.65,      dt =P-                  .6   ;            const  wt=[159.42,            5.3 , -38.4];const gt=(t,n)=>{      const o=1-n;return t[0].map(((
   s,r)=>                  o*o*o*      t[0][r                  ]+3*o*            o*n*t[1][r]+3*o*n*            n * t [2][r]+n*n*n*t[3][r]))};      function  xt ( t ) { if ( t<D)



         return ft(t);const n=l(mt,[0              , .12 *                                          Math.sin(Math.min(t,I              )*2.6),0]);if(t<E)return f(ft(t),n,
         a ( ( t -D)/(E-D)));if(t<pt)              return n                                         ;return gt([n,[176,48              ,-20],[160.5,26,-31],wt],a((t-pt)/(
         Mt -pt)))}const vt=t=>{const              n=a((t-                                          S )/(y.cpu.start-S));              const o=[X[0]+.25*Math.sin(t*.7),X[
         1 ]+.1*                     Math  .       sin (t*                                                 .9),X[2                                   ]-1.6*n
         ];const                     [s,r]=p       (o,[160                                                 ,2.15,G                                   - 30]);
         return{                     cam :o,       yaw :s,                                                 pitch:r                                   , fov :
         1.1   ,                     shift:0       }  }  ;                                                 const                                     bt = ((
         )=>{let                     t=y.cpu       .start;                                                 while (                                   ft(t)[2
         ] > V .                     north&&       t<D)t+=                                                 .01   ;                                   return t
         })();const yt=t=>{const n=ft              (q(t)),                                                 o=vt(y.                                   cpu   .
         start);const s=a((t-bt+.25)/              .7  ) ;                                                 const r                                   =[160.6
         ,4.4+8*s,Math.max(-113,n[2]+              8)+13*s                                                 ];const                                   c=a((t-
         y .cpu.                     start)/       .35 ) ;                                                 const e                                   = f (o.
         cam,r,c                     );const       [i,u]=p                                                 ( e,n);                                   return{
         cam :e,                     yaw:h(o       .yaw,i,                                                 c  )  ,                                   pitch:h
         (  o  .                     pitch ,       Math  .                                                 min(.55                                   ,u),c),
         fov   :                     1.15  ,       shift:0                                                 }  }  ;                                   const
         kt=k+2*                     A;const       At=t=>{                                                 const n                                   = f(ut.
         from,ut.to,a((t-D)/(kt-D)));              const[o,s]=p(n,ut.at);return{cam:n,              yaw:o,pitch:s,fov:ut.                            fov   ,
         shift : 0}};const Pt=[{cam:[              160.9 , 1,-36],at:[160,9,-100],fov:              1.15 },{cam:[161,36,-                            142],at
         : [ 160,7,-82],fov:1},{cam:[              158.8 ,.8,-88],at:[160,19,-78],fov:              1.25},{cam:[161.6,7,-                            70],at:



   [ 159,9.5,-96],fov:1.1},{cam:[      160  ,                  4.5 ,-                                                134],at:[160,9,-62            ] ,fov:1.1},{cam:[160.2,
   1.6,-52],at:[160,1.5,-126],fov      :.9}];                  const                                                 Ot=[],Ft=[0,1,2,5,            4,3,0,2];for(let t=0;kt+
   t*O/2<                              I-.02;                  t++)Ot                                          .push(                  kt+t*O      / 2 );                  const
   It=(t,                              n,o)=>                  {const                                          s =Pt[                  Ft [n%      Ft   .                  length
   ]],r=u                                    (s.at,      s.cam)                                                ,c=m(r                  )    ;      const                   a=l(s.
   cam,r.                                    map ((      t=>t/c                                                *o*3))                  )    ;      const[                  e,i]=p
   ( a ,s.at);return{cam:a,                        yaw:e,                  pitch : i,fov:s.fov,shift:0}};      const                   St =((      )=>{const t=[0,.17,-3.3]
   , n =m(t);return t.map((                        t=>t/n                  ))})();const Bt=(()=>{const t=      l(wt,[                  - .4,-      .3 , 3.3]);return{cam:t,
   drop:[                                    ...l(t      , St .                                                map ((                  t=> t*      .16)))      ,.016]
   }})();                                    const       Dt   =                                                Math .                  asin (      St[1])      ;const
   Et=t=>                              {const                  n=h(.3                                          ,0,t),                  o =h(-      .95,Dt            ,t),s=
   1.1  *                              Math .                  pow  (                                          .16  /                  1.1,t)      ;const            r  = [
   Math .sin(n)*Math.cos(o),Math.      sin(o)                  ,-Math                                                .cos(n)*Math.cos(o            )  ] ;                  return{
   cam:u(Bt.drop.slice(0,3),r.map      ((t=>t                  *s))),                                                f:r,d:s}};const Lt            = t=>{                  if (t<



         pt    )                     return At            (kt);const n=a((t-pt-                     .05 ) /(dt-pt-.05)),o=Et(0);       const s                     =gt([ut
         . to ,[                     183,50,              -14],[161.5,24,-24],o                     .cam],n);const r=xt(t),c=f(f       (ut.at,                     r,a((t-
         pt)/.2)                     ) ,l(o.              cam,o.f),a((t-dt+.3)/                     .3 ) ) ; const [e,i]=p(s,c);       return{                     cam :s,
         yaw:e,pitch:i,       fov :h(ut.fov,       .75,n),                     shift:0       }  }  ;                                   const                Rt = v.
         diveEase??.25;       const  Tt=t=>{       if(t<pt                     -  Rt )       return At                                 (kt);if              (t<dt){
         const n=Lt(t),       o=Math.min(Rt,       t-pt+Rt                     ,dt-t);       if(o<=0                                   )/* i*/              return n
         ;let s=       0,r=0,c       =0;for(       let n=-                     8;n<=8;       n++ ) {                                   const a       =.5+.5*
         Math  .       cos   (       Math.PI       *n/8),e                     =Lt(t+o       *n/8);s                                   +=  a *       Math  .
         sin (e.       yaw ) *       Math  .       cos (e.                     pitch);       r += a*                                   Math  .       sin (e.
         pitch);       c += a*       Math  .       cos ( e . yaw ) *Math.cos(e.pitch)}              return{...n,yaw:Math.              atan2 ( s ,c),
         pitch :       Math  .       atan2(r       ,Math.hypot(s,c))}}const n=Et(a((t-              dt ) / ( P-.05-dt)));              const[o,s]=p(n
         .cam,l(       n.cam,n       . f ));       return{cam:n.cam,yaw:o,pitch:s,fov:              h(.75,.55,a((t-dt)/.4              ) ) , shift:0,
         dist:n.                     d } } ;       const                       $t=t=>{                                   const n       = Math.       max(0,t
         - it );                     return[       Bt.drop                     [0],Bt.                                   drop[1]       - 12*n,       Bt.drop
         [2],Bt.                     drop[3]       ]  }  ;                     function                                  Ct (t){       if(t<y.       cpu   .
         start )                     return vt     (t);if(                     t < D )                                   return yt     (t);if(              t < kt)
         return At                   (t);if(       t < I){                     let n=0                                   ;while(       n+1<Ot.              length
         &&Ot[n+                     1 ]<=t)       n++   ;                     return It                                 (t,n,t-       Ot[n])}              if(t<P)
         return Tt                   ( t ) ;       return Tt                   (P-.05)       } const jt=t=>t>=D&&(t<kt||t              >=I&&t<                     pt  ) ;
         const                       qt=(n,o       )=>t(n,                     u (o,n.       cam));function zt(t,n,o,s,r=              -2.2,c=                     .22){t.
         seg3(n,                     o ,s,r,       true,0,                     0,true)       ; if (c>0&&n[1]>0&&o[1]>0)t.              seg3([n                     [0],-n[



                                                      1],n[2]],[o[0],-o[1],o[2                ]],s.map((t=>t*c)),r*2.6,false,0,0,true)
                                                      }const Xt=t=>o.map((n=>n                *t));function Gt(t,n,o,s,r){const[a,e,i]
                                                      =n;const h=(t,n,o)=>f(t,                n,c(o));if(o>0)zt(t,a,h(a,e,o),Xt(1.5*r)
                                                              );if(o>1                                        )zt(t,e,
                                                              h(e,i,o-                                        1 ) ,Xt(
                                                              1.5*r));                                        if (o>2)
                                                              zt(t,i,h                                        (i,a,o-2
                                                              ),Xt(1.5                                        *r));if(
                                                              s <= 0 )                                        return;
                                                              const u=                                        n .map((
                                                              t=>t[1])                                        ),l=Math
                                                              .max(...                                        u ) , m=
                                                              Math.min                                        (...u),p
                                                              =l-(l-m)                                        * s;for(
                                                              let o=l-                                        .1;o>m;o
                                                              -=.2){if                                        ( o < p)
                                                              break;                                          const c=
                                                              [ ];for(                                        let t=0;
                                                      t<3;t++){const s=n[t],r=                                n[(t+1)%
                                                      3];if(s[1]<=o&&r[1]>o||r                                [1]<=o&&
                                                      s[1]>o)c.push(s[0]+(o-s[                                1])/(r[1



         ]-s[1])*(r[0]-s[0]))}if(c.length!==       2     )                                          continue;const e=.25+              .4 * (o-m)/(l-m);zt(t,[Math.
         min(...c),o,a[2]],[Math.max(...c),o       ,a[2]],                                          Xt (e*r*(o-p<.3&&s<1?              2.2 :1)),-1.5,.12)}}function
         Ht (t,n,o=()=>1){if(t<y.line.start)       return;                                          const s=y.line.start,              r=y.triangle.start;const i=t
         <r?c((t                                   -s)/.22                                                 ):1+c((                     t-r)/.4                     ) * 2 ;
         const h                                   =a((t-(                                                 r+.4))/                     Q  )  ;                     const f
         = o(G);                                   if(f>0)                                                 Gt(n,K(                     Z(t)),i                     ,h,f);Y
         ./*t */                                   forEach                                                 ( ((s,r                     )=>{if(                     t < s )
         return;                                   const c                                                 =G-J*(r                     +1)*e((                     t-s)/.1
         ),a=o(c                                   );if(a>                                                 0)Gt(n,                     K(Z(s),                     c),3,1,
         ( .9 - .4*r/Y.length)*a)}))}              function                                                Nt(t,n)                     {if(v.hideModel)return;const
         o=xt(t);n.seg3(o,o,Xt(4.2),-              4.2);n.                                                 seg3(o,                     o ,Xt(.7),-12.5);n.seg3(o,o,
         Xt (.16),-34);n.seg3(o,o,Xt(              .5),.09                                                 );if(t<                     rt || t>E+.5)return;const s=
         .37 ,r=                                   26 ;let                                                 c=o;for                     (let o=
         1;o<=r;                                   o++ ) {                                                 const a                     =  xt (
         Math  .                                   max(rt,                                                 t-s*o/r                     ));if(m
         (u(a,c)                                   )<.001)                                                 continue;                   zt(n,c,
         a , Xt(                                   1.7*(1-                                                 (o-.5)/                     r)**1.5
         ),-2.4,                                   .18);c=                                                 a  }  }                     const
         Ut=t=>t                                   .  toUpperCase  (  )  .  replace  (              /[^A-Z0-9 ]/g , "" );              const
         Wt =t=>                                   Ut(t)==="EXOR"?"XOR":Ut(t);const Zt              = M.section("Build").              lines .
         slice(0                                   , 2).map((t=>t.words));const _t=46,              Kt = 1e3;const Yt=Zt.              map(((t



                      , n)=>{const o=x(" ",_t).width,s=t.map((        t=>({wd:                        t ,text:        Wt(t.text),...x(Wt(t.text),_t)})));let r
                      =960-(s.reduce(((t,n)=>t+n.width),0)+o*(        s.length                        - 1))/2;        return s.map((t=>{const s=r;r+=t.width+o
                      ;return{...t,x:s,line:n}}))}));const Jt=        (t,n)=>{                        const o=        Ct (t),s=Math.tan(o.fov/2),r=Math.cos(o.
                                      pitch),c                        = Math .                        sin ( o.        pitch );
                                      const a=                        [ Math .                        sin ( o.        yaw)*r,c
                                      , -Math.                        cos ( o.                        yaw)*r],        e=[Math.
                                      cos ( o.                        yaw ),0,                        Math.sin        (o.yaw)]
                                      ;const i                        =[e[1]*a                        [2]-e[2]        *a[1],e[
                                      2]*a[0]-                        e[0]*a[2                        ],e[0]*a        [1]-e[1]
                                      * a[0]];                        return(t,r)=>{const c=(t/1920*2-1)*s,h=(        1-r/1080*2)*s*9/16;return o.cam.
                                      map(((t,                        o )=> t+n*(a[o]+e[o]*c+i[o]*h)))}};const        Qt=Yt.flat().map((t=>{const n=t.
                                      wd.start                        + .02 ,o=Jt(n,9);return{...t,strokes3:t.        strokes.map((n=>n.map((([n,s])=>
                                      o(t.x+n,                        Kt+s))))                        ) } }));        const Vt
                                      = ( g ?.                        build||[                        ]).map((        (t,n)=>t
                                      .map(((t                        , o )=>{                        const s=        M      .
                                      section(                        "Build")                        .lines[n        +  2 ] .
                                      words[o]                        ;/*rea*/                        return t        .tokens.
                                      map(((n,                        o )=> ({                        ...  n ,        voice:t.
                                      voice===                        "both"?o                        %2?"her"        :"him":t.voice,at:s.start+o*Math.min(.06
                                      , Math .                        max(.12,                        s.end-s.        start)/t.tokens.length)})))})).flat()));
                                      function                        tn(t,n){                        if(!w||t        >=k+.3)return;const o=Vt.findLastIndex((



                      n=>n.length&&t>=n[0].at-.05));if                        (o<0)return;w.tokenLine(                n , Vt [ o ] , 960,80,t,1-a((t-k)/.25))}
                      function  nn(t,n){for(const o of                        Qt ) { if (t<o.wd.start)                continue;const s=o.line===0?y.xor.start:
                      y.cpu.start;const r=a((t-s+.05)/                        .12);const e=1-r;if(e<=0                ) continue; const i=(t-o.wd.start)/Math.
                      min (.3,                        Math.max                        ( .12,o.                                        wd.end-o
                      .  wd  .                        start));                        let h=0;                                        for    (
                      const  t                        of   o .                        strokes3                                        )for(let
                      n=1;n<t.                        length ;                        n++)h+=m                                        (u(t[n],
                      t[n-1]))                        ;let l=h                        *c(i),p=                                        null;for
                      (const t                        of   o .                        strokes3                                        )for(let
                      o=1;o<t.length&&l>0;o++){const s                                =t[o-1],                                        r=t[o],c
                      = m(u(r,s)),a=Math.min(1,l/Math.                                max ( c,                                        1e-6 ));
                      const i=f(s,r,a);zt(n,s,i,Xt(1.1                                *e),-1.7                                        , .15);l
                      -=c;p=i}                        if(p&&i<                        1)n.seg3                                        (p,p,Xt(
                      2.6*e),-                        2.8 ) }}                        const on                                        ={x:96,y
                      : 772,w:                        560 , h:                        220  } ;                                        const sn
                      =    t=>                        `${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,"0")}`                      ;/*l t*/
                      function                        rn(t,n,o                        ) {const                                        s=a((t-D
                      )/.3)*(1                        -a((t-pt                        )/.12));                                        if(s<=0)
                      return null ;const{x:r,w:c,h:e}=                        on,i=on.y+40*(1-a((t-D)/                                .3 ) ) ;
                      const h=[];const u=(t,n,o,s)=>h.                        push([[t,n],[o,n],[o,s],                                [t,s],[t
                      , n ]]);const l=(t,n,o,s,r=false                        )=>{const c=x(t,s),a=r?n                                -c.width



         : n;for(const t of            c    .                  strokes     )h.push(t.map((([t,n])=>[a+t,o      +n])))};u(r,i,r+c,i+e);l
         ("CLOCK",r+24,i+42            , 20);                  const       m   =   T   (   t   )  ;  l  (      `X ${m<10?m.toFixed(2):m.toFixed(1)}`
   , r+c-                  24 ,i+      42,26,                  true);      const                               p=r+24                  ,M=r+c
   -24,d=                  i+92,w      =(M-p)                  / 6;h.      push([                              [p,d],                  [M,d]]
   );for(                  let t=      0;t<=6                  ;t++){      const                               n=p+w*                  t ; h.
   push([                  [n,d-8      ],[n,d                  +8]]);      l ( t?                              `${2**(t-1)}`           :"0",n
   ,d+30,                  12   ,      false)                  }const      g=p+w*(m<1?m:1+Math.min(            5 , Math . log2 (m)));l(            `THE WORLD  ${sn(q(t))}`,r+24,
   i+160,                  17);l(      `THE SONG   ${sn(t)}`   ,r+24,      i + 194,17);let b=0;for(            const t of h)for(let n=1            ;n<t.length;n++)b+=Math.hypot(
   t[n][0                  ]-t[n-      1][0],                  t[n][1      ]-t[n-                              1][1])      ;let y
   =b*a((                  t -D)/      .4 ) ;                  const       k =Xt(                              1.1*s)      ; for(
   const                   t of h            ) for(      let o=            1;o<t.                              length            &&y>0;
   o++ ){                  const[            s,r]=t      [o-1],            [c,a]=                              t[o],e            =Math.
         hypot (c-s,a-r),i=                        Math .                  min ( 1,y/Math.max(e,1e-6));n.      seg(s,                  r,s+(c
         - s )*i,r+(a-r)*i,                        ... k,                  1.3);y-=e}if(y>-.001){n.seg(g,      d-14,g                  ,d+14,



       ... Xt (2.2*s),          2.4);                              n .seg(g,d,g,d,               ... Xt (2.4*s),          4.5);               const          r=jt(t)&&t>=E-.1?qt(
       o ,xt(t)):null;          if (r                              &&!v.hideModel)               {const o=a((t-E          +.1)/               .12)*          s ;for(let t=0;t<12;
  t++){               const     s=f(r                         ,[g,d               ] ,t/     12),c               =f(r,     [g,d]          ,(t+1          )/12)
  ; n .               seg (     ...s,                         ...c,               ...Xt     (1.8*               o*(1-     .4*t/          12)),          1.6)}
  }   }                         return{                       panel               : [r-     14,i-                         14,r+     c+14,               i +e+
  14 ],                         panelDim                      :.85*               s } }     function                      cn(t,     n){if               (t<y.
  xor .                         start                         ||t>=               y.cpu     ./**/                         start    )                         return{ };const
  o=qt(                         n,xt(                         t))||               [960,     540];                         const s=M.                         beatAt(t);const
  r = {                         xorFx                         :   [               1500*     e((t-                         y.xor     ./**/                                   start
  )/.22                         ),o[0                         ],o[1               ],30]     ,/**/                         flipFx    :[0,0                                   ,s*60
  ,s*30               ]};if     (t>=y                         .mask               ./**/     start               )   {     const          o=1.9                              *(t<y
  . it.               start     ?.75*                         e((t-               y   .     mask.               start     )/(y.          it  .                              start
       -y.mask.start))          :.75+.25*i((t-y.it.start)          /.16));const s=               K(0).map((t=>qt          (n,t)               ||  [     960,540]));const c=[
       0,1].map((t=>(s          [0][t]+s[1][t]+s[2][t])/3          ) ) ;const a=s.               map((t=>[c[0]+(          t[0]-               c[0])     *o,c[1]+(t[1]-c[1])*



   o ] ));r.maskA=[...a[0],                  ...a[1]];r.maskB=[                  ... a[2],1,0]}if(t            >= y .                  flip .      start)r.flipFx[0]=1080*e((t-y.
   flip.start)/.12);if(t>=y                  . bit . start ){r.                  flipFx [ 1 ] =1;r.            maskB=                  [0,0,0      ,0]}return r}const an={x:96,y:
   172,px                  : 10};      function                en(t,n                  ,  o =                  true){                  if(t<I                  +.08||
   t > P+                  1.4  )      return null             ;const                  c=a((t                  -I-.08                  )/.04)                  ,e=a((
   t -P)/                  .25 );      const                   i=Math                  .floor                  (t*60);const            h=i%2?                  1.2 :-
   1.2  ;                  const       f = M.                  envelope                (/*i*/                  "snare",t,28            )+.6*M                  ./*m*/
   envelope ( "tom" ,t,28);            const                   u=[c*(                  1-e),h                  +3.2*f      ,i%120      , 92 +                  1100*e
   ] ; if ( o && t <P){s(n,            "‖ PAUSE"               ,an.x,                  an .y,                  an.px,      c);r(n      ,P-.05                  ,an,c)
   } else                              if(o)s                  (  n ,                  "▶ PLAY"                ,an.x,            an.y,an.px,1                  -a((t-
   P -1)/                              .3 ));                  return u                [0]>0?                  u:null            }const hn=y.                  point.
   start;                              function                fn(t,n                  ){if(t                  >= hn+                  .3   )                  return null
   ;const                              o = h(                  .004,1                  ,c((t-                  hn ) /                  .08)**                  2  ) ;
   const                                     s=h(.004,1,c((t-hn                  - .1 ) / .18)**2);            return{                 squeeze                 :[o,s,
   ...n],                                    squeezeGain :Math.                  min(10,Math.sqrt(1            /(o*s)                  ) ) }}                  const



         un =qt(                                          Ct ( hn ) ,H);return{              start:S                     ,end:P,       B:y,clock:q,rate:T,model:xt,dot:un,
         DROP:P,                                          STOP : I,ROLL:k,OC:D,              W_STOP:                     it    ,       AT_DROP : wt , held :()=>Tt(P-.05),
         dropAt:                                          $t,painting:(t,n)=>Ht              (P-.001                     , t,n),       vcr:(t,n)=>en(t,n),OSD:an,FROZEN:Bt
         ,frame(                                                 t,s,r,c                     ,e={}){                     const i       =e.view
         ??Ct(t)                                                 ,f=q(t)                     ; const                     l=()=>i       ; const
         p = d .                                                 frame(d                     . end -                     .001,r,       {view:l
         ,now:f,                                                 model:(                     )=>xt(t),bare:              true  ,       lyric :
         false ,                                                 floods:                     false});Nt(t,r              );Ht(t,       r);nn(t
         ,r);tn(                                                 t , r);                     const M=rn(t,r              , i ) ;       const w
         = fn(t,                                                 un);if(                     w  )  {       const n       =1-a((t       - hn-.12)/.15);r.glow(un[0],
         un [1],                                                 60,[.62                     ,.82,1]       ,.35*n)       ;r.glow       (un[0],un[1],16,[.62,.82,1],
         .8*n);r                                                 . glow(                     un [0],       un[1],6       , [.92,       .97 ,1],n)}const g=p.verse2;
         const x                                                 = t>=I;                     const b              =$t(f);const y       =x?{...
         g     .                                                 whitted                     ,glass:              b , orbs:[0,g.       whitted
         .orbs[1                                                 ] , g .                     whitted              . orbs [ 2],v.       dropIor
         ??1.33]                                                 } : g .                     whitted                     ; const       k=xt(t)
         ,A=x?qt                                                 ( i,k):                     null  ;                     let  P=       null;if
         (t>=dt-                                                 .3  ) {                     const n                     =qt(i,b       ),o=m(u
         (b,i.cam));const s=Math.min(26,3.2/              o)*a((t-dt+.3)/.3)*(1              - a((f-                     it)/.25       ))*(e.focus??1);if(n&&s>.4)P=[...n,
         b[3]/o/Math.tan(i.fov/2)*960*1.02,s              ] }const O=Math.min(P              && ! v.                     dropFull      ? e . share ?? h(1,v.dropShare??(v.
         dropPass===false?.7:.5),a((P[3]-2)/              4 ) ) : 1,e.most??1);              const F                     =en(t,r       , e.osd!==false);const S=d.sunAt(d.



         start-1);const B=t>=D;const E={...p       ,...i,worldTime:f,sun:n(S.az                     , S .el),sunPower:20,
         moon :0,moonDisc:[0,0,0,0],verse2:{       ... g , model : k , power:v.                     hideModel?0:30,color:
         o , rainShutter : z ( t),whitted:y,       windowsFrom:B?D:0,glitch:[g.                     glitch[0],g.glitch[1]
                       ,B?f-q(                     t-.25):                     0 , 0],                     murk:B?
                       g.murk.                     map(((t                     , n)=>n                     ===1?t*
                       .3:t)):                     g.murk}                     }     ;                     return{
                       real:E,                     look :{                     ...cn(t                     ,i),...
                       w ||{},                     ...M||{                     panel :                     undefined
                       ,/*e */                     panelDim                    :0},...                     A  ?  {
                       flare:[                     ...A,1]}:{},...P?{dof:P}:{},                            ... F?{                     vcr:F}:{},...O<.999?{realScale:O}:{
                       }}}}}}
