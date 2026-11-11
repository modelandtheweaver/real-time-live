// Real Time: scenes/verse2.js laid out as art, spelling VERTEX NORMAL TEXTURE FOG BUFFER ALPHA BUMP AND GLOSS SHADER RAY TRACE LIGHT THAT BENDS SIXTY FRAMES. The same code to read: plain/scenes/verse2.js

  const               t=t=>     Math.max(0,Math.min(1,t))     ;const s=s=>{s=t(s);          return s*s*(3-2*s)};const     n = ( t ,s,n)=>t+(s-t)*n;     const               o=(t,
  s , o               )=>t.     map(((t,e)=>n(t,s[e],o)))     ;  export   function          spline(t){return s=>{if(s     <= t [0].t)return t[0].v;     const               n =t.
  length              -1;if     (s>=t                         [n].t               )/**/               return t            [n].v                         ; let               o =0;
  while               (t[o+     1].t<                         s)o++               ;/**/               const               e =t[                         Math.               max(0
  ,o-1)               ],a=t     [o],r                         =t[o+               1],c=               t   [               Math.                              min(n     ,o+2)
  ]   ;               const     h=(s-                         a.t)/               (r.t-               a.t),               i=r.t                              -a.t;     const
  l=a.v               .map(     ((t,s)=>(r.v[s]-e.v[          s])/(r.t-e.t||1)*i))                    ;/**/               const f=a.v.map(((t,                    s)=>(
  c.v[s               ]-a.v     [s])/(c.t-a.t||1)*i)          );const p=h*h,d=p*h;                    return a            .v.map(((t,s)=>(2*d-                    3*p+1
  )*t+(               d-2*p     +h)*l                         [s]+(     -2*d+                         3*p)*               r.v[s                              ]+(d-     p)*f[
  s]))}               }/**/     import                        {/**/     flockSteps                    as e}               from                               "./flock.js";
       import    { job          as a}                         from           "../jobs.js"             ;/**/               export                        const               MODEL_GREEN
       =[.08     , 1 ,          .16];                         export         function                 createVerse2        (   {                         sync:               r   ,
            hook:               c ,letters:h,opts:i={}}){     const               l=(t,               s)=>r               . word ( "Verse 2" ,t,s);     const               f = {
            vertex              : l ( 0,0),normal:l(0,1),     texture             :l(0,               2 ) ,               fog:l(0,3),buffer:l(1,0),     alpha               :l(1,



  1 ) ,               bump:          l(1,2),and:l(1,          3 ) , gloss :l(1,4),          shader              :l(2,          0),raytrace:l(2          , 1),
  light               :l(2,          2),that:l(2,3),          bends:l(2,4),sixty:l          (3,0)               ,/**/          frames :l(3,1),          and4:
  l(3,2               ),it:     l(3,3               )   ,     doesnt              :l(3,     4),endW:l(     3 , 5 ) };     const               p =f.     vertex
  ./**/               start     ;/**/               const     d =r.               section   ("Hook",1)     .lines[0].     words               [ 0].     start
  ;const u=[          160 ,     2.2,0               ]   ;     const               m = {     from:     45.72     ,at:[     176 ,               135,-     46]};
  const M=f.          fog .     end +               .95 ;     const               g   =     spline    ([{t:     M,v:[     0,0,0               ]},{t     : M +
  .49,v     :[0,0     ,-6.3     ]},{t               : M +     .82,v:[0,.1,-14.3]},          {t:f.     alpha     ./**/     start+.26,v:[.9,.5,-38]},     {t:f.
  gloss     .end,     v :[-     .7,.9               ,-70]     },{t:f.shader.start,          v:[.4     , 1,-     108]}     ,{t:f.raytrace.start,v:[0     , 1,-
  116]}          , { t : f.     light               ./**/     start     ,v:[0               ,1.1,               -137]     },{t:               f   .     light
  ./**/          start+.2,v     : [0,               1.2,-     143.4     ]},{t               : f .               bends     ./**/               start     -.05,
  v:[.3               ,1.25     ,   -               148.6     ]},{t          : f .          bends               .end-     .1,v:               [2.4,     1.4,-
  152.6               ]},{t     : f .               bends     .end+          .25,v          :[3.9               ,.9,-     152.9               ]},{t     : f .
  bends               .end+          .8,v:[4.87,.6,-          154.25              ]}]);     const               v=n=>     {if(n               < p){     const s=t((n-m.from)/(p-m
  .from               ) ) ;          return o(m.at,u          ,s*s)               }/**/     const               e=.18     *Math               .sin(     r.beatAt(n)*Math.PI);if(n



         <M)return[u[0],u[1]+e*s((n-p)/.3),u       [2]];const a=g(n),c=[u[0]+a[0],u[1]       +e+a[1]                     ,u[2]+a
         [2]];return n>=x[0]&&n<x[1]?y(n,c):       c};const w=v;const x=[f.frames.end,       f     .                     doesnt.
         start];function y(t,n){const e=s((t       - x [ 0 ])/(x[1]-x[0])),a=T(t),r=R;       const c                     =r[0]-a
                       [0],h=r                     [2]-a[2                                   ] , i =                     Math  .
                       hypot(c                     ,h),l=c                                   /i,f=h/                     i,p=i/2
                       ;const[                     d,u,m,M                                   ]=e<.5?                     [r,Math
                       .atan2(                     -f,-l),                                          1,e*2]:       [a,Math
                       .atan2(                     f,l),-1                                          ,e*2-1]       ; const
                       g=u+m*2                     * Math.                                          PI * M;       const v
                       =[d[0]+                     p *Math.cos(g),2.9+.25*Math.                            sin (4*                     Math . PI * e),d[2]+p*Math.sin(g)];
                       return o                    (n,v,s((t-x[0])/.1)*(1-s((t-                            x[1]+.1                     )/.1)))}const E=(t,s)=>({t:t,v:[...
                       s.cam,s                     . yaw,s.pitch,s.fov]});const                            b     =                     spline([E(p-.5,c.view(p-.5)),E(p,c.
                       view(p-                     .001)),                                          { t :f.       normal.
                       start,v                     : [288,                                          21,-64,       4.18,0,
                       1]},{t:                     f     .                                          texture       .start,
                       v:[262,                     12,-34,                                   4.36 ,-                     .03   ,
                       1.02]},                     { t :f.                                   fog   .                     start,v
                       : [228,                     4.5,-4,                                   4.6 ,0,                     1.06]},
                       { t :f.                     fog . end+.2,v:[204,1.9,.4,4.7,.05,       1.1]},{                     t:M-.25
                       ,v:[180                     ,1.75,.2,4.72,.06,1.1]},{t:M+.15,v:       [ 166 ,                     1.75,0,
                       4.75  ,                     .07,1.1]},{t:M+.5,v:[161,1.8,-2.5,6       , .08 ,                     1.1]},{



         t :f.buffer.start,v:[160.6,1.85,-6,       6.25  ,                     .08,1.1       ] } ,...[.5,1,1.5,2,2.6,3.2,              3.8,4.4,5,5.6,6.2,6.8].map(((t,s)=>
         { const  n=f.buffer.start+t,o=w(n);       const e                     =[.9,.4       ,-.6,-.9,.2,.8,.3,-.5,-.8,.1              ,.7,.2][s];return{t:n,v:[o[0]+e,1.9
         + .15*Math.min(s,5),o[2]+9+.8*Math.       min (t,                     3.2 ) ,       6.28,.1,1.1]}}))]);const k=[              136,-168,184,-128];const L=[160,3.4
                       , -146,                     2.4],R=                     [166.5,       2.6 , -                     157,2.6       ];const
                       O=(()=>                     { const                     t = R .       slice(0                     ,3).map       ( ((t,s
                       )=>t-L[                     s])),s=                     Math  .       hypot (                     ... t);       return t
                       . map((                     t=>t/s)                     ) })();       const S                     =(()=>{       const t
                       = Math.                     hypot(O                     [0],O[2       ]  )  ;                     return[       -O[2]/t
                       ,0,O[0]                     /t]})()                     ; const       A =1.2;                     const G       =  R  .
                       slice(0                     ,3).map                     ( ((t,s       )=>t-O[s]*(R[3]+A/2)));const              I=[...R.slice(0,3).map(((t,s
                       )=>t-O[                     s]*(R[3                     ]+L[3]+       A ))),L[3]];const N=(t,n)=>{              const o=n-ht-Math.hypot(t[0]
                       -it[0],                     t[2]-it                     [ 1 ])/       160;return[t[0],t[1],t[2],t[              3 ] * s (o/.35)]};const P=f.
                       light .                     start ;                     const D       = ( t,s       )=>   {                     const n
                       =s.map(                     ( ( s,n                     )=>s-t[       n])),o=       Math  .                     hypot(n
                       [0],n[2                     ]  )  ;                     return[       Math  .       atan2(n                     [0],-n[
                       2 ] ) ,                     Math  .                     atan2(n       [1],o)]              };const              _ = f .
                       sixty .                     start -                     .15,z=f       . and4.              start -              .25   ;
                       const F                     =t=>s((                     t - f .       and4  .              start)/              (  f  .
                       doesnt.                            start + .35 - f.and4.              start))                     ; const       T=t=>o(L,I,F(t));const C=t=>G.map((
                       (s,n)=>                            s-S[n]*t+(n===1?.25*t              /9:0)))                     ; const       V =spline([{t:P,v:[159,1.35,-156.5,
                       1.05]},                            { t:f.bends.start,v:[              158.6 ,                     1.45 ,-       157.2 ,1.05]},{t:f.bends.end+.3,v:[



                      155 , 2,-159.8,1.1]},{t:_,v:[150.8,2.3,-                160.6,1.15]},{t:z,v:[151                        ,2.35,-160.3,1.15]},{t:f
                      .doesnt.start,v:[...C(10),1]},{t:f.endW.                start,v:[...C(6.2),.9]},                        { t :f.endW.end,v:[...C(
                      5.2),.85]}]);const W=spline([{t:P,v:[160                , 3.6,-128]},{t:f.light.                        start+.3,v:[160,3.4,-138
                      ]},{t:f.                                        bends  .                        start,v:        [ 160.6,                        3.4,-146
                      ]},{t:f.                                        bends  .                        end+.3,v        :[163.6,                        3.1  , -
                      152.2]},                                        {t:_,v:[                        163.4  ,        2.9  , -                        151.8]},
                      {t:z,v:[                                        163.4  ,                        2.9  , -        151.8]},
                      { t : f.                                        doesnt .                        start,v:        G},{t:f.
                      endW.end                                        ,v:G}]);                        const $=        t=>    {
                      const n=1.6*Math.max(r.envelope(                "kick",t                        , 9 ),r.        envelope        ("snare",t,9));return 1-
                      Math .min(1,n)*(1-s((t-d)/.4))};                const X=                        t=>s((t-        f . it .        start )/(f.doesnt.start+
                      .3 - f.it.start));const j=(()=>{                const t=                        ["kick",        "snare",        "hat" ] . flatMap((t=>r.
                      hits(t,f                                        . bends.                        end , f.        sixty  .                        start ).
                      map((s=>                                        ({t:s[0]                        ,d:t})))        ) ) ; t.                        sort(((t
                      ,s)=>t.t                                        - s.t));                        return t        .filter(                        ((s,n)=>
                      !n||s.t-                                        t[n-1].t                        >.02||s.        d    !==                        "hat"))}
                      )  ( ) ;                                        const B=                        j.length        ? j [ j.                        length-1
                      ].t+.08:                                        0 ;const                        H = t=>{        let n=-1                        ;while(n
                      + 1 < j.                                                length&&j[n+1].t<=t)n++;                        if(n<0||t>B+.05)return[0
                      ,0,0,0];                                                const o=j.filter((s=>s.d                        !=="hat"&&s.t<=t)).pop()
                      ;const e                                                =o?Math.exp(-(t-o.t)/.12                        ):0;return[(.35+.65*e)*(



  1-s((t-B)/.05)),n+1,          0,0]}               ;/**/     const  U=[[147,13,-141],[     175,13,-159]];function Y(     t,n){const o=s((t-ht-.3)/     .2 );if(o<=0)return;
  for(const t of U){n.          seg3(               t,t,[     .85,.9,1].map((t=>t*5*o))     ,-3.2);n.seg3(t,t,[.85,.9     ,1].map((t=>t*.4*o)),-14)     ;n.seg3([t[0],0,t[2]
  ],[t[               0],t[     1]-.3               ,t[2]     ],[.3                         , .3,                         .35].                         map((               t=>t*
  .06))               ,.15)     }   }               const     Z   =                         spline                        ([{t:                         P,v:[               160 ,
  4.4,-               158 ,     .92]}               ,{t:f     ./**/                         bends                         ./**/                         start               , v:[
  159.2               ,4.6,     -/**/               158.8     ,.92]                         },{t:                         f   .                         bends               .end+
  .3 , v :[150.8,6.9,-          162.4               ,1.08     ]},{t:_,v:[148.6,7.6          ,-162.4,1.1]},{t:z,v          : [148.8,7.6,-162.1,          1.1 ] } ] );const K=
  spline([{t:P,v:[160,          3.2,-               146]}     ,{t:f.bends.start,v:          [160.4,3.1,-146.5]},          {t:f.bends.end+.3,v:          [163,2,-151.6]},{t:_
  , v:[               163.2     ,1.7,               -/**/     151.8                         ]},{t                         :z,v:                         [/**/     163.2
  ,1.7,               -/**/     151.8               ]}]);     const                         q=t=>                         { let                         n=V(t     ),e=W
  ( t);               if(t<     f   .               doesnt    ./**/                         start                         )   {                         const          a=1-s
  ((t-z               )/(f.     doesnt              ./**/     start                         -z));                         n=o(n                         , Z (          Math.
  min(t,z)),a);e=o(e,K               (Math.min(t,z))          , a)}                         const                         a=n.slice(0,3),[r,c]=D(a,     e ) ;               return{
  cam:a,yaw:r,pitch:c,               fov:n[3],shift:          0 }};                         const                         J=t=>{if(t>=P)return q(t)     ;let[               o,e,a



         ,r,c,h]=b(t);const            i=s((t                              -M)/.6);if(i>0){const s=            w (t);                  let e=            Math.atan2(s[0]-o,
         -(s[2]-a));while(e            <  r -                              Math . PI )e+=2*Math.PI;            while(                  e > r+            Math.PI)e-=2*Math.
   PI;r=n                  (r,e,i      )    }                              return{                 cam:[o      ,e,a],                  yaw:r,      pitch:                  c,fov:
   h    ,                  shift:      0 } };                              const                   Q =[f.      vertex                  .start      ,  f .                  normal
   .start                  ,  f .      texture                             .start                  ,f.fog      .start                  ]    ;      function                tt(t,s
   ,n=v,o                  =null,      e =1){                              if (i.                  hideModel   )/*m*/                  return;     const                   a=n(t)
   ;const r=(3.8+3*Math.exp(-Math      .max(0                              ,t-p)*5))*e,c=1+.35*(e-1            );const h=!i.lensModel&&t<d;s.      seg3(a,a,MODEL_GREEN.map((t=>t
   *r)),-4*c,true,0,0,false,h);s.      seg3(a                              ,a,MODEL_GREEN.map((t=>t            *.6*e)),-12*c,true,0,0,false,h      );s.seg3(a,a,MODEL_GREEN.map((
   t=> t*                  .14*e)      ),-32*                              c,true                              , 0,0,                  false,      h );s.                  seg3(a
   ,  a ,                  MODEL_GREEN .map((                              t=> t*                              .5*e))                  , .09,      true,0                  ,  0 ,
   false,                  h);let      l = a;                              const                               f    =                  typeof      o  ===                  "number"
   ?{n:o,                  dt   :      .012}:                              o??{n:                              t<p?24                  :8,dt:      .012};                  const
   u=(t,s                  )=>         Math.hypot(t[0]-s[0],t[1]-s[1]      ,t[2]-                              s[2]);                  for  (      let o=                  1;o<=f
   .n;o++                  )    {      const  a=n(t-o*f.dt),r=u(l,a);      if(r<=                              .05){l                  =  a ;      continue}               const



         i =n(t-(o-.5)*f.dt),p=u(i,l.              map(((t                     ,s)=>(t       +a[s])/                     2)))/r;       const d=p<.01?1:p<.04?2:p<.1
         ?4:8;let m=l;for(let r=1;r<=              d;r++){                     const l       =o-1+r/                     d , p=r       ===d?a:r*2===d?i:n(t-l*f.dt)
         ;s.seg3(m,p,MODEL_GREEN.map(              (t=>t*(                     1-l/(f.       n+1))**                     2*1.6*e       )),-2.2*c,true,0,0,true,h);m
         =p}l=a}                     } const       st=t=>t                     ./*ak*/       toUpperCase().       replace      (       /[^A-Z]/g                   , "" );
         const                       nt=t=>{       const s                     = Math.       hypot ( ...t);       return t.map((       t=>t/s)                     )  }  ;
         const                       ot=(t,s       ,n)=>t.                     map(((t       ,o)=>t+(s[o]-t       )*n));function       et(t,s,                     {until:
         n,at:o=                     [ 960 ,       330 ] ,                     fill:e=       .55   ,       dist:a=       60,when       : r =t.                     start +
         .08 }){                     const c       = st(t.                     text),i       =h(c,1)       ,l=J(r)       ; const       f=Math.                     tan (l.
         fov/2),                     p=Math.       cos (l.                     pitch),       d=Math.       sin (l.       pitch);       const u                     =[Math.
         sin (l.yaw)*p,d,-Math.cos(l.              yaw)*p]                     , m = [       Math  .       cos (l.       yaw),0,       Math.sin(l.yaw)];const M=[m[
         1]*u[2]-m[2]*u[1],m[2]*u[0]-              m[0]*u[                     2],m[0]       *u[1]-m       [1]*u[0       ]  ]  ;       const g=(o[0]/960-1)*f,v=(1-
         o[1]/540)*f*9/16;const w=nt(              u.map((                     (t,s)=>       t+m[s]*       g+M[s]*       v ) ));       const x=l.cam.map(((t,s)=>t+
         w[s]*a)                     );const       y=e*2*f                     * a /i.       width,E                     =  i  .       width*y
         ; const                     b=([t,s       ])=>[x[                     0]+m[0]       *(t*y-E                     /2),x[1       ]-(s+.5
         )*y,x[2                     ]+m[2]*       (t*y-E/                     2 ) ] ;       return{                     word:t,       kind:s,
         until:n                     ,size:y       ,/*e */                     strokes       :  i  .                     strokes       . map((
         t=> t .                     map(b))       ),right                     :m,away       : w } }                     const         at=[et(
         f     .                     vertex,       "points"                    ,{until       :  f  .                     normal.       start +
         .05 , at : [960,420],when:f.                     vertex.start+.3,dist:              45,fill                     : .6}),       et ( f.
         normal , "normals",{until:f.                     texture.start+.05,at:              [ 960 ,                     440 ] ,       when:f.
         normal . start +.25,dist:40,                     fill : .6 } ) , et(f.              texture                     ,/*it*/       "checker"



                              ,{until:f.fog.start+.05,                at:[960,                        460  ] ,        when:f.texture.start+.25,dist:36
                              , fill : .62}),et(f.fog,                "fog" ,{                        until:M-        .3,at:[960,470],when:f.fog.start
                              + .1,dist:22,fill:.4})];                const rt                        =[1,.93,        .8 ] ;function ct(n,e,a){if(n<e.
                      word   .                        start  )        return;                         const r=        n-e.word                        .start,c
                      =1-s((n-                        e.until)        /.12);if                        ( c <=0)        return;                         const h=
                      t(r/.16)                        ;const i        =   e  .                        strokes.        reduce((                        (t,s)=>t
                      +   s  .                        length-1        ),0);const l=h*i                ;let f=0        ;const p                        = e.kind
                      ==="fog"                        ?e.away.        map((t=>t*(30*r+                40*r*r))        ):[0,0,0                        ] ;const
                      d=e.kind                        ==="fog"        ?Math.exp(-r*1.6                )  : 1 ;        const u=                        t=>t.map
                      (((t,s)=>t+p[s]));const m=(t,s)=>t.map((        t=>t*s*c        *d));for        (const t        of   e .                        strokes)
                      for(let c=1;c<t.length;c++,f++){if(f>=l)        return;         const h=        u(t[c-1]        ),i=u(t[                        c ] ),p=
                      Math.hypot(i[0]-h[0],i[1]-h[1],i[2]-h[2]        ) ;const        d=[(i[0]        -h[0])/p        ,(i[1]-h                        [1])/p,(
                      i[2]-h[2                        ] ) /p];        const M=                d[0]*e.right[0]+        d [2]*e.                        right[2]
                      ;const g                        =nt([-d[        1 ] * e.                right[0],M,-d[1]        *e.right                        [2]]);if
                      ( e.kind                        ===/* */        "points"                ) {const t=Math.        max ( 1,                        Math   .
                      round(p/                        (e.size*        .16 )));                        const s=        1+2*Math                        .exp(-r*
                      7 );for(                        let  n=c        ===1?0:1                        ; n <=t;        n++  ) {                        const o=
                      ot(h,i,n                        / t );a.        seg3(o,o                        , m (rt,        2.2*s),-                        2.6    ,
                      false)}}                        else if(        e . kind                        ===/*r*/        "normals"){a.seg3(h,i,m(rt,1.1),
                      -  1.4 ,                        false );        const t=                        Math.max        ( 1 ,Math.round(p/(e.size*.3)));
                      const c=                        w(n);for        (let n=0                        ;n<t;n++        ) {const l=ot(h,i,(n+.5)/t),f=e.



         size*.2*s((r-.04)/            .12 );                                    for(const t of[1,-                  1]){const s=g.map((s=>s*            t)),n=nt(c.map(((t,s)=>t
         - l[s])));const e=            Math .                                    max(0,s[0]*n[0]+s[                  1]*n[1]+s[2]*n[2]);const            r=o([.3,.45,1].map((t=>t
   *.7)),                  MODEL_GREEN .map((                              t=> t*                  1.8)),      e*e);a                              .seg3(
   l , l.                  map(((      t,n)=>                              t+s[n]                  *f)),m      (r,1),                              - 1.1,
   false)                              }  } }                              else                    if (e.      kind                                ===
   "checker"                           )    {                              const                   t = e.      size *                              .11,s=
   Math .      max(1,Math.round(p      /t)),n                              = p/s;                  for  (            let  o =0;o<s;o++)                  for(const e of[-.5
   ,.5]){      const r=(o+(e>0?1:      0)+f)%                              2===0;                  const             c=ot(h,i,(o+.5)/s)                  .map(((s,n)=>s+g[n
   ]*e*t)                  );for(      const                               s of[-                  1/3,0,                              1/3]){                              const
   o = c.                  map(((      n,o)=>                              n+g[o]                  *s*t))                              ;  a .                              seg3(o
   .map((                  ( t ,s      )=>t-d                              [s]*n*                  .45)),                              o.map(                              ( (t,s
   )=>t+d                  [s]*n*      .45)),                              m(r?rt                  : [.5,                              .55  ,                              .65],r
         ? 1.3 :.16),t*.11,            false)}}}else{a.seg3(h,i,m(rt,            2 ),-2.4,false)}}}            const ht=f.shader.start-            .02,it=(()=>{const t=w(f
         . shader . start);            return[t[0],t[2]]})();const lt            =f.raytrace.start-            .03 ,ft=w(lt);const pt=[            "REAL" ,"TIME","PIXELS",



       "VOXELS"  , "BLIT" ,     "SYNC"              ,/**/          "VERTEX"      ,          "GLOSS"  , "TOKEN" ,          "TENSOR" ,"LOSS","GAMES",     "POINT"  , "LINES" ,
       "FOG"  ,  "ALPHA"  ,     "CYCLE"             ,/**/          "BUFFER"];const          dt=[[1,.08,.55],[.05          ,.8,1],[.55,.15,1],[1,.45     , .05],[1,.06,.12]];
  const                         ut =(               t=> (     )=>{t               = t *     16807               %/**/     2147483647                    ;/**/               return t
  /                             2147483647          })(91     )   ;               const     mt =[               ...       Array                         (36)]               .map(
  ((t,s                         )=> {               const     n=pt[               s%pt.     length              ]   ;     const                         o=s*7               %3!==
  0,e=o                         ?/**/               156.88    :/**/               163.12    ,a=o?               1:-1;     const                         r=-98               -s*6-
       ut()*3,c=.62,i=          .92 , l=.95,f=2.6+ut()*6;     const p=[];[...n].forEach     (((t,               s)=>{     const o=h(t,c),d=f+(          n.length-1-s)*i;for(
       const  t  of o.          strokes)p.push(t.map((([t     , s])=>[e+a*(.2+l/2)+t-o.     width               /2,d-     s,r])))}));const d=f          + n .length*i,u=e+a*
                      .12,m     =e+a*               (.28+     l);p.               push(     [[u,f               -.25,     r],[m                         , f -     .25,r
                      ],[m,     d,r],               [u,d,     r],[u               , f -     .25,r               ] ]);     return{                       strokes   : p ,
                      color     :dt[(               s*3+1     )%dt.               length    ]   ,               delay     :ut()                         *.25,          at:[e
                      , r],     side:               a,top     :d}})               )   ;     const               Mt=(t     ,s)=>                         {/**/          const
  n=Math.sin(t*127.1+s          */**/               311.7     )   *               43758.5453;return n-Math.floor          (n)};function gt(t,s){for     (/**/               const
  [n,o]of mt.entries()          )   {               const     e =t-               ht  -     Math .hypot(o.at[0]-          it[0],o.at[1]-it[1])/160-     o   .               delay



                      ;if(e<=0)continue;const a=e>.22?                        1:Mt(Math.floor(t*40),n)                >.45?1:0                        ; if(!a)
                      continue; const  r =o.color;for(                        const t of o.strokes)for                (let n=1                        ; n < t.
                      length;n++){const e=t[n-1],a=t[n                        ];s.seg3(e,a,r.map((t=>t                * 2.6)),                        .05,true
                      ,o.side,                        o.top);s        .seg3(e,                        a,r.map(        (t=>t*.1                        ) ) ,.3,
                      true ,o.                        side ,o.        top );s.                        seg3([e[        0],-e[1]                        ,e[2]],[
                      a[0],-a[                        1],a[2]]        ,r.map((                        t=>t*.5)        ) , .14,                        true ,o.
                      side ,o.                        top )}}}        const vt                        = { A :[                "01110",        "10001",
                      "10001",                        "11111",        "10001",                        "10001",                "10001"]        ,  B : [
                      "11110",                        "10001",        "10001",                        "11110",                "10001",        "10001",
                      "11110" ] , C :["01110","10001",                "10000","10000","10000","10001","01110"]                        ,  D : [
                      "11110","10001","10001","10001",                "10001" , "10001" , "11110"],E:["11111",                        "10000",
                      "10000","11110","10000","10000",                "11111" ] , G :["01110","10001","10000",                        "10111",
                      "10001",        "10001",                        "01111"]                        ,  H : [                        "10001",
                      "10001",        "10001",                        "11111",                        "10001",                        "10001",
                      "10001"]        ,  I : [                        "01110",                        "00100",                        "00100",
                      "00100",                "00100",                "00100",                        "01110"]                        ,  L : [
                      "10000",                "10000",                "10000",                        "10000",                        "10000",
                      "10000",                "11111"]                ,  N : [                        "10001",                        "11001",
                      "10101",                        "10011",        "10001",                        "10001",                        "10001"]
                      ,  R : [                        "11110",        "10001",                        "10001",                        "11110",
                      "10100",                        "10010",        "10001"]                        ,  S : [                        "01111",



   "10000"  , "10000" , "01110" ,      "00001","00001","11110"]                  ,  T : [ "11111" ,                  "00100" , "00100",            "00100"  , "00100" , "00100" ,
   "00100" ] ,Y:["10001","10001",      "01010","00100","00100",                  "00100","00100"]};                  const wt={x0:157.2            ,x1:162.8,z:-126.4,y0:7.6,cols
               : 47 ,                  rows:9                  } ;wt.      pitch=                  (wt.x1      -wt.x0                  )/(wt.      cols-1
               ) ;wt.                  y1=wt.                  y0+wt.      pitch*                  ( wt .      rows-1                  )    ;      const
               xt=[f.                  shader                  ,  f .      raytrace                ,  f .      light,                              f.that
               ,  f .                  bends]                  .map((      t=>({w                  :  t ,      text :                              st (t.
               text)}                  ) ) ) ;const yt=f.sixty.            start-.15;const Et=t=>{const s      =  t .                              length*6-1,n=Math.floor(
               ( wt .                  cols -s)/2),o=[];[...t].            forEach ( ((t,s)=>(vt[t]||[]).      forEach                             (((t,e)=>[...t].forEach(
               ( (t,a                  )=>{if      ( t===                  "1")o.                  push([      n+s*6+                              a,e+1]
               )}))))                  )  ) ;      return o                } ;xt.                  forEach     ((t=>{                              t.dots
               =Et(t.                  text)}            )  ) ;            const                   bt=[1,      .5,.08                  ]    ;      function
               kt(t,s                  ,n,o){            if(s>=            d    )                  return;     const                   e=t-ht      -Math.
               hypot(                  160-it                  [0],wt      .z-it[                  1 ] )/            160-.05;if(e<=0||t            >=yt+.3)return;const a=e>.2?1:
               Mt   (                  Math .                  floor(      t*40),                  99 ) >            .45?1:.2;const r=t            >= yt?Mt(Math.floor(t*40),98)>



   .6?.3:                                    0:1;const c=n.cam[                  2]<wt.z,h=t=>c?wt.            x1 -t*                  wt   .      pitch:wt.x0+t*wt.pitch;const i
   =t=>wt                                    . y1-t*wt.pitch,l=                  wt.z;const f=[-.5,            - .5,-                  .5],p=      wt.y1+.5;o.seg3([156.88,p,l],[
   163.12                                          ,p,l],                  f,.12)                  ;  o .      seg3([                  156.88                  ,p+.45
   , l],[                                          163.12                  ,p+.45                  ,l],f,      .08 );                  for  (                  let t=
   0;t<=8                                          ;t++){                  const                               s    =                  156.88                  +6.24*
   t/8;o.                                          seg3([                  s,p,l]                              ,[s,p+                  .45,l]                  ,f,.05
   );if(t                                          < 8)o.                  seg3([      s , p ,l],[156.88+      6.24 *(t+1)/8,p+.45,l],f,.04)}                  for  (
   let t=                                          0;t<=6                  ;t++){      const s=wt.y0-.12+      (wt.y1-wt.y0+.24)*t/6;o.seg3([                  wt.x0-
   .15,s,                                          l+.03]                  , [wt.                  x1+.15      , s,l+                  .03],[                  -.85,-
   .85 ,-                                          .85 ],                  .2)}o.                  seg3([      wt.x0-                  .1,p,l                  ],[wt.
   x0-.1,                                          wt.y1,                  l ],f,                  .05);o      .seg3(                  [wt.x1                  +.1,p,
   l],[wt                                          .x1+.1                  ,wt.y1                  ,l],f,      .05 );                  const                   u =xt.
   findLastIndex((s=>t>=s.w.start            ));const m=u>=0?xt                  [u]:null,M=u>0?xt[            u -1]:                  null ;                  const
   g = m ? (t-m.w.start)/.0025:0;            const v=new Set;if                  ( m)for(const[t,s]            of  m.                  dots )                  if(t<=



         g)v.add(t*16+s);if(M)for(const[t,s]       of  M .                     dots)if              ( t >g)v.add(t*16+s);              const  w=a*r;for(let t=0;t<wt.cols;
         t++ ) for ( let s=0;s<wt.rows;s++){       const n                     =[h(t),              i(s),l+(c?-.06:.06)];              if (v.has(t*16+s)&&w>0){o.seg3(n,n,
         bt.map((t=>t*1.5*w)),.07);o.seg3([n       [0],-n[                     1],n[2]              ] ,[n[0],-n[1],n[2]],              bt . map((t=>t*.35*w)),.12)}else{o.
                       seg3(n,                     n , bt.                     map ( (       t=> t *                     .05 )),                     .06)}}}
                       const                       Lt=t=>{                     const s       = w (t.                     start);                     return[
                       s[0],s[                     2 ] ]};                     const         Rt=t=>n                     ( n (n(                     260,110
                       ,s((t-M                     )/.8)),                     10,s((t       -  f  .                     shader.                     start -
                       .2)/.8)                     ),28,s(                     ( t -f.       raytrace                    . end)/                     .5 ) );
                       const                       Ot=t=>(                     {depth:       s((t-f.                     buffer.                     start +
                       .02 ) /                     .04 ) *(1-s((t-f.buffer.start-.42)/       .14 )),rain:s((t-f.bump.start+.05)/                     .9  ) ,
                       wetAt:f                     .gloss.start-.05,wetFrom:Lt(f.gloss       ) ,glassAt:f.alpha.start,glassFrom:                     Lt ( f.
                       alpha)}                     ) ;const St=()=>({lightsAt:ht,from:       it } ) ; const At=t=>n(1,.3,s((t-f.                     shader.
                       start -                     .3)/1))                     ; const       Gt=t=>{                     const n                     =s((t-f
                       .shader                     .start)                     / 1.2);       return[                     .009*n,                     .035*n,
                       .6*n,24                     ]  }  ;                     const         It =[f.                     buffer,                     f.alpha
                       ,f.bump                     ,f.and,                     f.gloss       ,  f  .                     shader]                     ; const
                       Nt = f.                     shader.                     start +       .5    ;                     const                       Pt=t=>{
                       const s                     = st(t.                     text),n       =h(s,1)                     ,o=Math                     .min(1,
                       5.2 /n.                     width),                     e = [];       for   (                     const t                     of  n .
                       strokes                     ) for (                     let s=1       ; s <t.                     length;                     s++ ) {
                       const[a                     ,r]=t[s                     -1],[c,       h]=t[s]                     ,i=Math                     .max(1,



   Math.round(Math.hypot(c-            a,h-r)/.15));for(let t=s===1?0      :1;t<=                  i;t++)      e .push([(a+(c-a)*t/i-n.                  width/2)*o,-(r+(h-r)*t/i
   + .5 )*o])}return{pts:e,            width:n.width*o}};const Dt=It.      map(Pt                  )    ;      const _t=t=>{const s=w(t                  ),n=J(t),o=nt([n.cam[0]-
   s[0],0                  ,n.cam      [2]-s[                              2 ]]);                  return{     base:[                  s[0]+o      [0]*2,
   n.cam[                  1]+1.1      ,s[2]+                              o[2]*2                  ]    ,      right:                  [Math.      cos(n.
   yaw),0                  ,Math.      sin(n.                              yaw)],back:o            }  } ;      const                   zt = [      .85 ,-
   .8,.85                  , -.8,      .85 ,-                              .2];const Ft            =(t,s,      [n,o],                  e=_t(s      ) )=>{
   const a=o+zt[t];let r=0;            if (It[t]===f.bump)r=.5*            Math .      exp(-(      (n/Dt[      t  ] .                  width+            .5-(s-f.bump.start
   +.1)*3)**2)/.02);return[            e.base[0]+e.right[0]*n+e            .back[      0]*r,e      .base[      1]+a,e                  .base[            2]+e.right[2]*n+e.
   back[2                  ]*r]};      const                               Tt =M+            .05,Ct=Nt+.8      ;  let                  Vt   =                              null ;
   const                   Wt=a((      ()=>e(                              {n:700            ,from:Tt,to:      Ct   ,                  leader                              :  w ,
   home:[                  0,2.6,      1.5 ],                              spread                  : 2.6,      fastest                 :  9 ,                              scatter
   : Nt ,                  bounds      :{lo:[                              157.5,                  .4 , -      1e4 ],                  hi : [                              162.5,
   22,1e4]},words:It.map(((            t,s)=>({gather:Math.max(s?It[s      - 1 ].                  start+      .05:0,t.start-.34),on:t.            start - .03 , off:t===f.
   shader?Nt:s<It.length-1?            It [ s +1].start-.03:t.end+.3,      release                 : .18,      slots:t=>{const n=_t(t);            return Dt [ s].pts.map((



         o=>Ft(s,t,o,n)))}})))}))            );const $t=[0,0,0]            ,Xt=[0                  ,0,0];      function jt(t,n){if(t<Tt||t>Ct      )/*e*/                  return;
         Vt??=Wt.get();const o=J(            t),e=J(t-1/60).cam            , a=o.                  cam  .      map(((t,s)=>t-e[s]));const r=[      Math .                  cos(o.
   yaw),0                                          ,Math.                  sin(o.                  yaw)];                  for  (                  let o=                  0;o<Vt
   .n;o++                                          ){if(t                  < Vt .                  born(o                  )||!Vt                  .at(t,                  o,$t))
   continue;                                       Vt.at(                        t-1/60      ,o,Xt)                        ; for(                        let t=      0;t<3;
   t++)Xt                                          [ t]=(                        Xt[t]+      a [t]+                        $t[t])                        /  2 ;      const{
         word:e,place:c,lit                        :h}=Vt                              ./*a*/                              writing                             (t,o);
         const i=1-s((t-Nt-                        .1 ) /                              .45 );                              if(i<=                              0    )
                           continue;               let l=                        (.4+2*      h )*i;                        if(h>0                              &&It[e
                           ]===f.                  alpha)                        l=.4+2      *h*(1-                        .85 *(                              Dt[e].
                           pts[c]                  [0]/Dt                  [ e ].                  width+                  .5));n                              .seg3(
                           h>.5?[                  ...$t]                  : [...                  Xt ],[                  ...$t]                              , rt .
   map((t=>t*l)),-1.3,h===0                  );if(h>0&&It[e]===            f    .                  gloss)                  {const                              s=Math
   . max (0,Math.sin(t*9+c*                  2.4 ) )**6*h;if(s>            .02 ){                  const                   t=.16*                              s ; n.



  seg3($t.map(((s,n)=>s-r[n     ] * t)),$t.map(((s,n               )=> s+r[n]*t)),          rt  .               map((     t=>t*1.4*s)),-1,false);n.          seg3([$t[0],$t[1]-t,
  $t[2]],[$t[0],$t[1]+t,$t[     2]],rt.map((t=>t*1.4               *s)),-1,false)}          } } }               const     Bt  =  150  ,  Ht  =  new          Float32Array(Bt);let
  Ut=0,                         Yt  =               null,     Zt=60               ;/**/     function       Kt (t){Ht[     Ut]=t                         ./**/
  stats                         ( ) .               gpuMs     || 0;               Ut =(     Ut +1)%Bt;     const  s =     performance                   .now(
  );if(                         Yt!==               null)     {/**/               const     t =s-     Yt;if     ( t>0     && t<                         250 )
  Zt+=(                         1e3/t               -Zt)*     .05 }               Yt=s}     const     qt={x     :96,y     :742,                         w:610
  , h:250},Jt=f.sixty.          start - .02,Qt=d-.1;          const ts=t=>s((t-Jt)/.3)*     (1-s(     (t-Qt     )/.15     ));function ss(t,n){               const  o=ts(t);
  if(o<=0)return null;          const e=n.stats(),a=          50*(1-s((t-Jt)/.3));const     {x:r,     w:c,h     : i}=     qt,l=qt.y+a;const f=               [];const p=(t,s
  , n,o                         )=>f.     push(               [[t,s               ],[n,     s],[n               ,o],[     t,o],                                             [t,s]
  ] ) ;                         const     d=(t,               s,n,o               , e =     false               )=> {     const                                             a=h(t
  ,o),r                         =e?s-          a   .          width               : s ;     for (               const     t  of                                             a   .
  strokes                       ) f .          push(          t.map               ((([t     , s ]               )=>[r     +t,n+                                             s])))
  };p(r                         ,l,r+               c,l+i     ) ;d(               "FRAME TIME",r+               24,l+     42   ,   20   )   ;  d  (     `${Math.round(Zt)} FPS`
  ,r+c-                         24,l+               42,20     ,true               )   ;     const               u =r+     24 , m=r+c-24,M=l+62,g=l+     192,v=20;const w=t=>



  g   -               Math.     min(t,v)/v*(g-M);f.push([     [ u ,g],[m,g]]);for(          let t=0;t<24;t++){const s     = u+(m-u)*t/24,n=s+(m-u)/     48;f.               push(
  [[s,w               (1e3/     60 ) ],[n,w(1e3/60)]])}d(     "16.7 MS",m,w(1e3/60          ) -8,13,true);const x=[];     for ( let t=0;t<Bt;t++)x.     push(               [u+(m
  -u)*t               /(Bt-     1),w(                         Ht [(               Ut+t)               %Bt])               ]);f.                         push(               x);d(
  (`GPU `+            `${(e.gpuMs||0).toFixed(1)} `+          `MS    FRAME `+     `${Math.floor(t*60)}  `+                `  ${e.w} X `+                `${e.h}`)           ,r+24
  , l +               228 ,     15 );                         let y               = 0 ;               for (               const                              t  of     f)for
  ( let               s=1;s     < t .                         length              ;s++)               y  +=               Math.                              hypot     (t[s]
  [0]-t               [s-1]     [0],t[s][1]-t[s-1][1          ]);let E=y*s((t-Jt)/                    .4 );               const  b = 1.1 *o,k=                    MODEL_GREEN
  .map(               (t=>t     * b));for(const t of          f ) for(let s=1;s<t.                    length              &&E>0;s++){const[o,e                    ]=t[s
  -1],[               a,r]=     t[s],                         c   =     Math.                         hypot               (a-o,                              r-e),     h   =
  Math.               min(1     , E /                         Math.     max(c                         ,1e-6               ));n.                              seg(o     ,e,o+
       (a-o)     *h,e+          (r-e)                         * h ,          ...k,                    1.3);               E-=c}                         return{             panel
       : [r-     14,l-          14,r+                         c+14,          l +i+                    14 ],               panelDim                      :.88*               o } }
            return{             V:f,start:p,end:d,model:w     ,/**/               GLASS               : L ,               MIRROR:R,GLASS_TO:I,PLAZA     : k ,               record
            : Kt,               gpuMs:()=>({gpuMs:Ht,head     : Ut,               fps :               Zt}),               during(t,s,n){if(t<m.from     ||t>=               p||!s



  )/**/               return s       ; tt ( t , n );          return{...s,verse2:{          model               :w(t)          ,  power  : i .          hideModel
  ? 0 :               260 ,          color         :          MODEL_GREEN,ring:[0,          0,1,1               ]   ,          waves:[1e6,1e6,          1e6 ,
  1e6],               fog:[     0,0,0               , 0],     fill:               [0,1,     0  , 0 ] ,     checker:0}     } } ,               frame     (t,n,
  {now:               o =t,     view:               e =J,     model               :a=v,     panel : r=     true,trail     : h =               null,     emph:
  l=1,floods          : p =     true,               bare:     m   =               false     }={})     {/**/     const     M =c.               frame     (Math
  . min(t,c.          end -     .001)               )   ;     const               g=e(o     );if(     ! m){     tt(o,     n,a,h               , l);     for (
  const     s  of     at)ct     (t,s,               n);jt     (t,n)}gt(t,n);kt(t,o          ,g,n)     ;if(p     )Y(t,     n);Kt(n);const w=r?ss(t,n     )   :
  null;     const     x = [     .45 ,               .75 ,     .48 ] ,y=Math.hypot(          ...x)     ;/**/     return{   ... M , ... g,exposure:M.     exposure
  ,/**/          clock : M.     clock               +Math     .max(     0,o-c               .end)               ,/**/     verse2              :   {     model
  :a(o)          , power:i.     hideModel           ?0:Rt     ( t),     color               :/**/               MODEL_GREEN,                  ring:     [u[0]
  ,u[2]               ,240,     1.6],               waves     : Q ,          fog:[          .03*(               1-s((     t -f.               buffer    ./**/
  start               )/.5)     ) ,7,               .14 ,     .0012          ]   ,          fill:               [...x     .map(               (t=>t     /y)),
  .5*(1               -s((t          -f.shader.start          )/.6)               ) ] ,     checker             :.22,     puddles             :At(t     ),line2:Ot(t),line3:St(),
  murk:               Gt(t)          ,whitted:{glass          :N(T(               t),t)     ,/**/               mirror    :N(R,               t ) ,     plaza :k,rays:[lt,...ft],



         orbs : [ X ( t ) , 140,$(o),o<d&&i.       lensLines !== false?1.5:0],...o<d?{       lens  :                     true}:{
         } } ,glitch:H(t)},beamWindow:[Math.       floor(g.cam[0]/8),Math.floor(g.cam[       2 ]/8)-                     12],...
         w?{panel:w}:{}}}}}/*l time  make */
