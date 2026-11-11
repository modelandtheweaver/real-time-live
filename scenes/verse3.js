// Real Time: scenes/verse3.js laid out as art, spelling CPU GPU TPU FLOPS MIP MAPS GIGA BYTES CRYSTAL CLOCKS TENSOR TOKEN WEIGHT AND LOSS LEARN THE PICTURE COUNT THE COST. The same code to read: plain/scenes/verse3.js

                              import { WEIGHTS  as  t,                FLOPS_PER_STEP  as n,LEARN as e}                from/**/                        "../learn.js"
                              ; import { project as s,                toward  as  o } from"./hook.js";                const r=                        t=>Math.
                              max ( 0 ,Math.min(1,t));                const c=t=>{t=r(t);return t*t*(3                - 2*t)};                        const a=
                      ( t ,n,e                        )=>t+(n-        t ) * e;                        const i=        ( t ,n,e                        )=>t.map
                      ( ( (t,s                        )=>a(t,n        [s],e)))                        ;const l        =t=>Math                        .round(t
                      )      .                        toLocaleString  ("en-GB"                        );export        function                        createVerse3
                      ({sync:o                                        ,hook2:h                        ,letters        :   u  ,                        MODEL_GREEN
                      :f,world                                        :   p  ,                        tokens:x        ,opts:M=                        { } } ){
                      const m=                                        (t,n)=>o                        . word (        "Verse 3"                       , t ,n);
                      const d=                                        {cpu:m(0,0),gpu:m(0,1),tpu:m(0,2                ),flops:                        m (0,3),
                      mipmaps:                                        m(1,0),gigabytes:m(1,1),crystal:                m (1,2),                        clocks:m
                      ( 1 ,3),                                        ten:m(2,0),token:m(2,1),weight:m                ( 2 ,2),                        loss:m(2
                      ,  4 ) ,                                        learn:m(                                        3 , 0 ),                        the1:m(3
                      ,  1 ) ,                                        picture:                                        m (3,2),                        count:m(
                      3,3),the                                        :m(3,4),                                        cost:m(3                        , 5 ) };
                      const g=                        .2293  ;        const E=                                        [    ...                        Array(7)
                      ].map(((                        t,n)=>d.        ten    .                                        start+n*                        g  ) ) ;
                      const S=                        {/*mak*/        "m-mipmaps,"                                    :  [ d .                        mipmaps.
                              start , d.mipmaps.start+                .115 ] ,                                                "ten-ten-ten-ten-tensor,"
                              : E,"la-learn":[d.learn.                start,d.                                                learn .start+.23]};const
                              k = d . cpu . start,A=o.                section(                                                "Bridge").lines[0].words



                              [0].start;const T=o.bars                [Math.floor(o.barAt(A))];const w                =d.learn                        . start;
                              const I=d.mipmaps.start,                R = d .loss.start;const O=()=>M.                learnRate                       ?? 1.5 ;
                              const  b=()=>.6;const y=                t=>{const n=Math.max(0,t-w),e=b(                )      ;                        return Math
                      . floor(                        60*O()*(        n -e*(1-                        Math.exp        (-n/e)))                        )};const
                      $=()=>M.                        learnSeed       ??  1  ;                        const N=        ()=>Math                        .ceil(y(
                      A )/50)*                        50;const        P =[2*p.                        mapW /p.        cell,2*p                        .mapH/p.
                      cell ] ;                                        const H=                        (t,n)=>[        t*p.cell                        ,(n-P[1]
                      )*p.cell                                        ] ;const                        L={cam:[        174.5  ,                        2461.5,-
                      161],yaw                                        :  .15 ,                        pitch  :        1.2,fov:                        1.4  } ;
                      const G=        H(35,13.5);const F=H(P[0        ] / 2,P[1]/2);const v=d.cpu.end-                .15    ;                        const D=
                      (t,n)=>[        Math.sin(t)*Math.cos(n),        Math . sin(n),-Math.cos(t)*Math.                cos(n)];                        const B=
                      [[d.cpu.        end , [G[0],3,G[1]],.5,-        .62 , 115],[d.gpu.start,[300,4,-                178],.55                        , - .55,
                      340],[d.                        tpu    .        start,[F                                        [0],10,F                        [ 1]-8],
                      .62,-.42                        ,430],[d        . flops.                                        start,[F                        [0],10,F
                      [1]],.8,                        -.75,560        ] , [ d.                                        mipmaps.                        start,[F
                      [0],0,F[                        1]],.82,        - 1.05 ,                                        1150 ]];                        function
                      C ( t ){                        const n=        B      .                                        findIndex                       ((n=>t<n
                      [ 0 ]));                        const e=        ( t ,n,e                                        )=>({at:                        i(t[1],n
                              [1],e),yaw:a(t[2],n[2],e                ),pitch:                                                a(t[3],n[3],e),dist:t[4]
                              *Math.pow(n[4]/t[4],e)})                ;if(n===                                                0)return e(B[0],B[0],0);
                              if ( n < 0)return e(B[B.                length-1                                                ] , B [ B .length-1],0);



                      return e(B[n-1],B[n],c((t-B[n-1][0])/(B[        n][0]-B[n-1][0])))}const U=[[R,[                F[0],0,F                        [1]],.82
                      ,-1.05,1150],[d.picture.end+.2,[G[0]+30,        6 , G [ 1 ] +10],1.25,-.7,330]];                function                        W ( t ){
                      const [n,e]=U,s=c((t-n[0])/(e[0]-n[0]));        return{at:i(n[1],e[1],s),yaw:a(n                [2],e[2]                        ,  s ) ,
                                      pitch:a(                        n[3],e[3                        ] , s ),        dist:n[4                        ] *Math.
                                      pow(e[4]                        /n[4],s)                        }      }        function                        Y ( t ){
                                      const n=                        t>=R?W(t                        ):C(t),e        =D(n.yaw                        ,n.pitch
                                      ) ;const                        s =n.at.                        map(((t,        s)=>t-e[                        s ] * n.
                                      dist ));                        const o=                        r((t-k)/        ( d.cpu.                        end-k));
                                      const l=                        c(o*1.4)                        ,h=c(o);        return{                         cam:i(L.
                                      cam,s,h)                        ,yaw:a(L.yaw,n.yaw,l),pitch:a(L.                pitch,n.                        pitch,l)
                                      ,fov:a(L                        .fov,1,l),shift:0}}const V=[177,                2424 , -                        167  ] ;
                                      const X=                        .012;const z=31;const J=13;const                K = (t,n                        )=>(n/X-
                                      t ) * p.                        cell   ;                                        const j=                        t=>(t+.5
                                      -P[1])*p                        . cell ;                                        function                        Q ( t ){
                                      const n=                        [G[0],9,                                        G[1]];if                        ( t <v){
                                      const e=                        c(r((t-k                                        )/(v-k))                        )      ;
                                      return[a                        (V[0],n[                                        0],e),a(                        V[1],n[1
                                      ] ,Math.                        pow(e,.7                                        )),a(V[2                        ],n[2],e
                                      )]}const                        e=[G[0],                                                34 , G [ 1]];if(t<d.gpu.
                                      start  )                        return n                                                ;const s=d.gpu.start+.55
                                      ;if(t<s)                        return i                                                ( n,e,c((t-d.gpu.start)/



   .55));const o=[0,z,j(J)];if(t<      d.tpu.                                    start)return i(e,o            ,c((t-s)/(d.tpu.start-s)                  ));const l=t-d.tpu.start
   ;const h=Math.min(Math.max(0,K      (J,l))                                    , P [ 0 ]*p.cell);            const u=[h,z,j(J)];if(t<                  d .flops.start)return u;
   if(t<R                              )    {                              const                   n=Y(t)      . cam;                  return i    (u,i(u
   ,n,.5)                              ,c((t-                              d    .                  flops.      start)                  /.5))}      const
   f=[G[0                              ] +30,                              30 +3*                  Math .      sin((t                  -R)*3)      ,G[1]+
   10 ] ;                              const                               x=rt(t                  );if(!      x    )                  return f    ;const
   M=Y(t),m=D(M.yaw,M.pitch            ),g=f.                              reduce                  (((t,n      ,e)=>t+(n-M.cam[e])*m[e]                  ),0);return i(f,Z(
   M,x.xy[0],x.xy[1],g),x.k            )    }                              function                Z(t,n,      e , s,o=34){const r=D(t.                  yaw , t.pitch),c=[
   Math .                              cos(t.                              yaw),0                  ,Math.      sin(t.                                                      yaw)];
   const                               a=[c[1                              ]*r[2]                  -c[2]*      r[1],c                                                      [2]*r[
   0]-c[0                              ]*r[2]                              ,c[0]*                  r[1]-c      [1]*r[                                                      0 ] ];
   const                               i=Math                              .tan(t                  .fov/2      ),l=(n                                                      /1920*
   2-1)*i                              , h = ( 1-e/1080*2)*i*9/16+(t.            shift??0);const u=            r.map(                              ((t,n)=>t+c[n]*l+a[n]*h)
   )    ;                              const f=u[1]<0&&t.cam[1]+u[1]*            s<o?(t.cam[1]-o)/-            u[1]:s                              ; return t.cam.map(((t,n



                      )=>t+u[n                        ] * f))}                const _=[...S["la-learn"                ] , d.the1.start,d.picture.end];
                      const q=                        [300,520                , 740 ] , tt=[260,1660];                const  nt=t=>[tt[(t+1)%2],q[t]];
                      let  et=                        null,st=                null,ot=null;function rt                ( t ){const n=_[0]-.26,e=d.cost.
                      end;if(t<n||t>=T        + 1)return null;                        if(t<_[0                        ]      )                        return{
                      xy:[tt[0],q[0]],        k:c((t-n)/.26)};                        const s=                        _      .                        findLastIndex
                      ((n=>n<=t));if(s        <q.length){const                        n=(t-_[s                        ])/(_[s+                        1]-_[s])
                      ,e=s?nt(        s-1):[tt        [0],q[0]                        ] ;const                        o=a(e[0]                        ,tt[(s+1
                      )%2],c((        n-.1)/.9        )),r=a(e                        [1],q[s]                        ,c(n/.12                        )   )  ;
                      return{         xy:[o,r]        , k :1}}                        const o=                        nt ( q .                        length-1
                      );if(t<d        . count.        start  )                        return{                         xy : i ( o,st??[860,470],c((t-d.
                      picture.        end)/(d.        count  .                        start-d.                        picture . end ) ) ),k:1};if(t<e)
                      return{         xy :et??        st??[860                        ,470],k:                        1 };return{xy:ot??et??ct(),k:1}}
                      const ct                        =()=>tn(                        d .cost.                        end  , {
                      done:y(d                        . cost .                        end  ) ,                        gpuMs :(
                      )=> 0}).                        tip    ;                        function                        at ( t){
                      return{                         front  :                        Math.max                        (0,(t-v+
                      .05  ) *                        1400),at                        :G,cpu:t                        -v,gpu:t
                      - d.gpu.                        start  ,                        tpu:t-d.                        tpu    .
                      start }}                        const it                =[1,.6,.18];function lt(                t , n ){
                      const e=                        t-d.tpu.                start ; if ( e<0)return;                const s=
                      c(e/.15)                        *(1-c((t                -d.flops.start-.2)/.3));                if(s<=0)



         return;                     const o              =P[0]*p.cell,r=j(1)-4              , a=j(35)+4;const i=[],l=[];                     for (let t=0;t<4;t++)for(let
         n=0;n<7                     ;n++)i.              push(1+9*t+n);for(let              t=0;t<8;t++)for(let n=0;n<8;                     n++ ) l .push(1+10*t+n);for(
         const t                     of  i){              const r=j(t),c=K(t,e)              ; n.seg3([0,z,r],[o,z,r],it.                     map((t=>t*.12*s)),-1.1,true)
         ; if(c>0&&c<o+       40 ) n .seg3([       Math  .                     max(0,c       -40),z,                     r ] , [       Math  .
         min(o,c),z,r],       it .map((t=>t*       1.4*s))                     , -2.4,       true )}                     for   (       const t
         of l){const o=       (t+.5)*p.cell,       c=e/X-t                     ;n.seg3       ([o,z,r                     ],[o,z,       a ] ,f.
         map ( (       t=> t *       .12*s))       , -1.1,                     true );       if (c>0                     &&c<40)       { const
         t = j (       Math  .       min (c,       35.5)),                     e = j (       Math  .                     max(1,c       -5));n.
         seg3([o       ,z,e],[       o,z,t],       f.map((                     t=> t *       1.4*s))                     , -2.4,       true)}}
         }/*e */       function      ht(t,n,       e,s=1,o=f){let r=0;for(const t of n       )for(let n=1;n<t.length;n++)                     r+=Math.hypot(t[n][0]
         -t[n-1]       [0],t[n       ][1]-t[       n-1][1]);let c=r*e,a=null;const i=o       .map((t=>t*1.1*s));for(const                     e of n)for(let n=1;n<
         e     .       length        && c>0;       n++){const[s,o]=e[n-1],[r,l]=e[n],h       =Math.hypot(r-s,l-o),u=Math.                     min ( 1,c/Math.max(h,
         1e-6));                     t.seg(s       ,o,s+(r                     -s)*u,o       +(l-o)*                                                               u,...i,
         1.3);a=                     [s+(r-s       )*u,o+(                     l-o)*u]       ; c-=h}                                                               return a
         }/*it*/                     function      ut(t,n,                     e=1){if       ( !n||e                                                               <=  0 )
         return;                     t.seg(n       [0],n[1                     ],n[0],       n [ 1],                                                               ... f .
         map ( (                     t=> t *       2.4*e))                     , 3);t.       seg(n[0                                                               ],n[1],
         n[0],n[                     1],...f       . map((                     t=>t*.5       *e)),12                                                               )}const
         ft =new                     Map   ;       const                       pt=(t,n       )=>   {                                   const e=n+" "+t;let s=ft.get
         (e);if(                     !s){if(       ft.size                     >400)ft       .clear(                                   ) ; s = u (t,n);ft.set(e,s)}
         return s                    }     ;       function                    xt ( ){       const t                                   =[];return{strokes:t,box(n,e



                ,s,o){t.push([[n,e],[                     s,e],[s,o],[n,o],[n,e                     ] ] ) },line(n){if(n.                     length >1)t.push(n)},
                text(n,e,s,o,r="left"                     ){const c=pt(n,o),a=r                     ==="right"?e-c.width:                     r === "center" ? e-c.
                width/2:e;for(const n                     of c.strokes)t.push(n                     .map((([t,n])=>[a+t,s                     +n])))},mono(n,e,s,o)
         { const                     r=o*.72                     ;[...n]                     ./* r*/                     forEach       ( ((n,c                     )=>{if(
         n===" "                     )/*ea*/                     return;                     const a                     =pt(n,o       ),i=e+c                     *r+(r-a
         .width)                     /2;for(                     const n                     of  a .                     strokes       )t.push                     (n.map(
         (([t,n]                                                 )=>[i+t                     ,s+n]))                                   ) } ));                     return n
         .length                                                 * r }}}                     const                                     Mt=[24,                     806   ,
         1896  ,                                                 1056 ];                     const                                     mt=[48,                     852,368
         ,1032],       dt=[392,852,712,1032]                     , gt =[                     744,852       ,1264,1032];const Et=       [...Array(7)].map(((t,n)=>[1744,64+
         n * 98,       1744+136,64+n*98+76.5                     ] ) ) ;                     const         St=[1620,24,1896,776]       ; const  kt = 4;function At(s,o,a){
         const i       =c((s-R)/.25);const h                     =c((s-R                     ) /.6);       const  u=xt();u.text(       "THE FRAME" , mt[0],mt[1]-12,13);u.
         box(...                     mt );u.                     text  (                     "WHERE IT'S WRONG"          ,dt[0],       dt [1]-                     12,13);
         u .box(                     ...dt);                     const[f                     ,p,x,M]                     =gt,m=N       ( ) ;u.                     text  (
         "LOSS",                     f,p-12,                     13 );u.                     box(f,p                     , x,M);       const d                     =t=>p+(
         M-p)*r(                     - Math.                     log10 (                     Math  .                     max (t,       1e-9))/                     kt);for
         (let t=                     1;t<kt;                     t++ ) {                     const n                     =p+(M-p       )*t/kt;                     u.line(
         [[f,n],                     [f+8,n]                     ] ) }u.                     text  (                     "1" ,f+       14,p+16                     ,10);u.
                text("0.0001",f+14,M-                     6 , 10 ) ; u . text (                     `STEPS 0 TO ${m}` ,x-              10,M-8,                     10    ,
                "right" ) ;const g=a.                     lossSteps ; if (g>0){                     const t=[],n=Math.max              (1,Math                     .ceil(g
                /160));for(let e=0;e<                     g;e+=n)t.push([f+(x-f                     )*e/m,d(a.loss[e])]);              t.push(                     [f+(x-f



   )*(g-1)/m,d(a.loss[g-1])            ] );u.                  line(t      );const e=-10*Math.log10(Math.      max(a.loss[g-1],1e-9));u.text(            (`${a.loss[g-1].toFixed(4)} `+
   `  ${e.toFixed(1)} `+               `DB`),                  x,p-12      ,13,"right")}const E=1296,S=a.      done  *  n  / 1e9 ; u . text (            `STEP ${a.done}` ,E,880,
   17);u.                  text (      `${l(e.batch)} PIXELS A STEP`,                  E,918,                  15);u.                              text (
   `${l(t)} WEIGHTS`       ,E,952      ,15);u                  .text(                  (`${a.msPerStep?a.msPerStep.toFixed(2):"-"} `+              `MS A STEP ON THE `+
   `GPU`)                  ,E,986            ,15);u      .text(                        `${S.toFixed(1)} GFLOP SO FAR`                              ,  E ,
   1020 ,                  15);u.            text (      "WHAT ITS GRIDS HAVE LEARNED" ,St[2]                  -16,48                              , 12 ,
   "right");Et.forEach(((t,                        n)=>{u                              . box(                  ...  t  )  ;  u . text (                  `${16<<n} X ${9<<n}`
   , t [ 0 ]-12,t[1]+44,10,                        "right"                             ) }));                  ht ( o , u.strokes,h,i);                  return[ { rect:Mt,
   kind:4                  ,alpha                  :.72*i                              }  , {                  rect :                                                      St   ,
   kind:4                  ,alpha                  :.72*i                              }  , {                  rect :                                                      mt   ,
   kind:1                  ,alpha                  : i},{                              rect :                  dt   ,                                                      kind:2
   ,alpha                  : i },                  ...Et.                              map(((                  t,n)=>                                                      ({rect
   :t,kind:3,level:n,alpha:                        i})))]                              }const                  Tt=[[1976,16e7,"CRAY-1"],[1985      ,19e8,"CRAY-2"],[1993.5,
   597e8 ] ,[1997.5,1068e9,                        "ASCI RED: THE FIRST TERAFLOP"      ]  , [                  2000.9,49e11],[2002.5,3586e10]      ,  [  2008.5 , 1026e12 ,



         "ROADRUNNER: THE FIRST PETAFLOP"] , [2011.9,1051e13],[            2013.5                  ,/*l*/            3386e13],[2016.5,9301e13
         ],[2018.5,1223e14]            , [ 2020.5 , 4155e14 ],[            2022.5                  ,/* */            1102e15                ,
   "FRONTIER: THE FIRST EXAFLOP"]      ,    [                  2024.9      ,/*t*/                  1742e15     ]  , [
   2025.9                  ,/*i*/      1809e15                 ]  ] ;      const                   wt=t=>      {const
   n =Tt.                              findIndex               ((n=>n            [0]>t)      );if(n            <= 0 )
   return n                            === 0?                  Tt[0][            1]:Tt[      Tt   .            length
   -1][1]                              ;const[e,s]=Tt[n-1],[o,r                        ]=Tt[n                        ] ; return s*Math.            pow(r/s,(t-e)/(o-e))};const It
   = t=>{                              const  n =Tt.findIndex((                        n=>n[1                        ] >= t ));if(n<=0)            return Tt [ Math.max(0,n)][0];
   const[                              e ,s]=      Tt[n-1                              ],[o,r                                          ]=Tt[n
   ]    ;                              return e    +(o-e)                              *Math.                                          log(t/
   s  ) /                  Math .      log(r/            s ) };                        const                                           Rt =[[
   1e18 ,                  "EXA"]      ,[1e15            ,/*m*/                        "PETA"                                          ]  , [
         1e12,"TERA"],[1e9,            "GIGA"                  ],[1e6                  ,/*e*/                  "MEGA" ] ];const Ot=t=>{
         const[n,e]=Rt.find            ((([n]                  )=>t>=                  n ))||                  Rt [ 4 ] ; const  s=t/n;



                      return(`${s<10?s.toFixed(1):Math.round(s)} `+           `${e}FLOPS`)};const bt=[                70 ,770,
                      1010 , 1030];const yt=d.cpu.end-.1,$t=d.                flops.start;function Nt(                t ,n,e){
                      if(t<yt)return null;const s=c((t-yt)/.15                ) * ( 1 -c((t-d.mipmaps.                start  +
                                      .02)/.05                        ) );if(s                        <=  0  )        return null
                                      ;const o                        = 1976 +                        49.9*c((        t -yt)/(
                                      $t-yt));                        const r=                        e .flops        && t>=d.
                                      flops  .                        start?e.                        flops:0;        const i=
                                      r?c((t-d                        . flops.                        start )/        .15 ):0;
                                      const[l,                        h ,u,f]=                        bt;const        p =Math.
                                      max(o+2,                        1990 ) + i*Math.max(0,2027-Math.max(o+2,        1990 ));
                                      const x=                        Math.log10(wt(o))+.7;const M=Math.min(x-        6,r?a(x-
                                      6 ,Math.                        log10(r)-.6,i):x-6);const m=t=>l+(u-l)*(        t-1976)/
                                      (p-1976)                        ;const g                        =t=>f-(f        - h ) *(
                                      Math   .                        log10(t)                        -M)/(x-M        ) ;const
                                      E=xt();E                        . text (                        ("THE WORLD'S FASTEST "+
                                      "COMPUTER, YEAR BY "+           "YEAR"),                        l ,h-16,        15 ) ;E.
                                      line([[l                        ,h],[l,f                        ],[u,f]]        ) ; for(
                                      let  t =                        Math   .                        ceil(M);        t<=x;t++
                                      ) {const                        n=g(10**                        t ) ; E.        line([[l,n],[l+(t%3===0?14:6),n]]);if(t%
                                      3===0&&t                        >=6&&t<=                        18 ) E .        text ( Ot(10**t),l+20,n+6,12)}for(let t=
                                      1980;t<=                        p;t+=10)                        {const n        = m ( t);E.line([[n,f],[n,f-6]]);E.text(



       `${t}` ,n,f+20,          12  ,                              "center")}const               S =[];const k=[          ...Tt               .map(          ( t=>t[0])).filter((
       t=>t<o)),o];for          (/**/                              const  t of k){               const n=wt(t),e          =g(n)               ;if(e          <= f ) S.push([m(t),
  Math.               max(h     ,e)])                         } E .               line(     S ) ;               for (     const          [t,n,          e ]of
  Tt ){               if(!e     ||t>o                         )/**/               continue; const               s=m(t     ),r=g          ( n);          if(r>
  f||r<                         h   )                         continue;           E   .     line(                         [[s-4     ,r-4]               ,[s+4
  ,r+4]                         ]);E.                         line(               [[s-4     ,r+4]                         ,[s+4     ,r-4]               ]);E.
  text(                         `${e}, ${Math.floor(t)}`      ,s+10               ,r+18     ,12)}                         if  (  S .                         length){const[t
  ,n]=S                         [ S .                         length              -1];E     .text                         (/*  mak*/                         `${Math.floor(o)}`
  ,t+8,                         n-10,                         18 )}               if (r     &&i>0                         )   {     const                                   t =m(
  2026)                         ,n=g(                         r),e=               It(r)     ,s=m(                         e ) ;     for (                                   let e
  =t;e>               s+6;e     -=14)                         E   .               line(     [[e,n               ] , [     Math.          max(s                              ,e-7)
  ,n]])               ; E .     box(t                         -5,n-               5,t+5     ,n+5)               ; E .     text(          `THIS MACHINE, NOW: ${Ot(r)}, MEASURED`,
       t - 12,n+24,14,          "right"  )  ;  E . text (          `${Math.floor(e)}`            , s , n -12,14,          "center"            )}ht(     n,E.strokes,c((t-yt)
       / .25 ) , s ) ;          return{panel:[l-24,h-44,u          + 24 , f + 38],               panelDim:.92*s}          }/**/               const     Pt=[0,180,1280,900];



  const  Ht = t=>t===0?Pt:[     1280,180+720*(1-Math.pow(     2,1-t               ) ) ,          1280 +1280/2**t,180+          720*(1-Math.pow          (2,-t))];const Lt=[0
  , 0 ,.115,.23,.3,.34,.38,     .42,.46,.5].map((t=>I+t))     ;/**/               function       Gt(t,n){const s=c((t          - I)/.12);const          o=[{rect:i([0,0,1920
            ,1080               ],Pt,                         s ) ,               kind:     5   ,                         level               :0}];     const               r=xt(
            );for               ( let                         n=1;n               < 10;     n++){                         if(t<               Lt[n]     )/**/               break;
            const               s=Ht(                         n);o.push(          {rect     : s ,                         kind:               5   ,     level               : n ,
            alpha               :c((t                         - Lt [n])/          .04)}     );if(                         n<=4)               { r .     box (               ...s)
            ; r .               text               (          (`${Math.max(1,e.w>>n)} `+         `X `+/*e it r*/          `${Math.max(1,e.h>>n)}`),     s [ 2]+14,s[1]+Math.
            min (               28,(s[3]-s[1])/2+6),          13)}}     if(s>     .5){r          . box(...Pt);r.          text(               `${e.w} X ${e.h}`,Pt[0]+14,Pt[
            3]+30               ,13);                         r   .          text     (                         ("MIPMAPS: THE FRAME, "+      "HALVED, AND HALVED "+
            "AGAIN")            ,Pt[0                         ]+14,          Pt [1]-22,                         15 )}     ht(n,               r   .     strokes   ,1,1)
            ;/**/               return o                      }/**/               function                      Ft(t,     n ) {               const     e =n.          stats
            (),s=               e.w*e                         .h*4;               const                         o=xt(     ) ;o.               text(     (`THIS FRAME: `+
            `${l(e.w)} X `+     `${l(e.h)} PIXELS, `+/**/     `${l(s)} `+         `BYTES`)  ,  960 , 1036 , 18 ,               "center" ) ; o.          text(               (`60 A SECOND: `+
            `${(s*60/1e9).toFixed(2)} `+`GIGABYTES A `+       `SECOND`)           ,960,     1066,14,"center");ht               (n,o.strokes,c(          (t-d.               gigabytes



   .start)/.2),1);return[{rect:[0            ,0,1920,1008],kind            :  6 ,                  level:      ( t - d.gigabytes.start)*70}]}      const                   vt=24;
   const Dt=x.lines.map(((t,n)=>t            . map ( ( (t,e)=>{            const                   s = o.      section ( "Verse 3").lines[n].      words[                  e  ] ;
               const                   r=S[t.                  text];      let c=            -  1 ;            return t                            ./*e*/                  tokens
               .map((                  ( n ,e                  )=>  {      let o;            if(r){            if (n.                              text                    !=="-"
               ) c++;                  const                   t=Math      .max(0      ,c);o=                  ( t<r.                              length?r[t]:            r [ r.
               length                  - 1 ]+                  .035*(      t - r.      length                  +1))+(                              n.text==="-"            ?.035:
               0  ) }                  else o                  =  s .      start+e*Math                        .min(.06,Math.max(.12,s.            end-s.      start)      /  t .
               tokens                  ./*a*/                  length      );return{...                        n ,at:o,voice:t.voice===            "both"      ? e%2?      "her":
               "him":                  t    .                  voice}      }))}))      .flat(                  ) ) );                              const             Bt = {him:f,
               her:[1                  , .6 ,                  .18]};      function    Ct(t,n                  )    {                              const             e=n*.72,s=n*
               .35,o=                  n*.22;                  let r=      0    ;            const             c = t.                              map ((                  t=>  {
               const                   n = t.                  text .      replace           (/^ /,            "" ) .                              length                  ,  c =
               Math .                        max(1,n)*e+2*s+(t.            text .                  startsWith  (" ")?e*.6:0);const a={x:r,w:c      };r+=c                  +  o ;
               return a                      }));return{boxes:c            ,width                  : r-o,      pitch:e,pad:s}}function Ut(t,n      ,e,s,o                  ,r,a=1



  )   {               const     i =Ct(n,o),l=e-i.width/2;          let  h =null;n.               forEach ( ((n,e          )=> {               if(r<     n.at)return;const u=c((r-
  n.at)               /.05)     , f = i.boxes[e],p=l+f.x;          const x=xt();x.               box(p,s-o-i.pad          ,p+f.               w,s+i     .pad);let M=p+i.pad;if(n.
  text.               startsWith(" ")                                   ) {x.               line(               [[M,s     - o *               .25],               [M,s]
  ,[M+i               ./**/     pitch                                   *.45,               s],[M               + i .     pitch               *.45,               s -o*
  .25]]               );M+=     i   .                                   pitch               *.6}x                         .mono               ( n .               text.
  replace             (/^ /     ,""),                                   M,s,o               ) ;x.                         text(               `${n.id}`           ,p+f.
  w/2,s     + i .     pad+o     *.62,o*.42,"center")                    ;h=ht               (t,x.     strokes,u,a,Bt[     n.voice])||h}));return h}               function
  Wt(t,     n ) {     const     e=Dt.findLastIndex((                    n=>n.               length    && t >=n[0].at-     .05));if(e<0)return;Ut(n,               Dt[e]
  ,960,     80,vt     , t)}     const                                   Yt={x               :560,               base:     760 ,               top :               400 ,
  tine:     30  ,     gap :     30 };                                   function            Vt(t)               {/**/     const               n=18*               Math.
  sin(2     *Math     .PI*8     *(t-d                                   ./**/               crystal             ./**/     start               ) ) ;               const
  e=Yt.     base-     110,s     =e-Yt                                   .top,               o=Yt.               tine,     r=Yt.               gap/2               ;/**/
       const     c=(t,          o )=> o * n*((e-t)/s)**2;          const  a=(t,n,o               )=>{const r=[];          for (               let a               = 0;a
       <=10;     a++){          const i=o?1-a/10:a/10,l=e          -s*i;r.push([t+               c ( l , n),l])}          return r            }   ;               const



                              i=(t,n,e,s,o)=>[...Array                (9)].map                        ( ( (r,c        )=>{const a=s+(o-s)*c/8;return[t
                              +e*Math.cos(a),n+e*Math.                sin(a)]}                        ));const        l=Yt.x-r-o,h=Yt.x+r+o;Vt.tip=[Yt
                              .x+r+o/2+c(Yt.top,1),Yt.                top-o/2]                        ;return[        ...a(l,-1,false),...i(Yt.x-r-o/2
                      + c (Yt.                        top,-1),        Yt.top,o                        /2,Math.        PI , 2 *                        Math.PI)
                      .slice(1                        ) ,...a(        Yt.x-r,-                        1,true).        slice(1)                        ,...i(Yt
                      . x,e,r,                        Math.PI,        0).slice                        (1),...a        (Yt.x+r,                        1,false)
                      .slice(1                        ) ,...i(        Yt.x+r+o/2+c(Yt.                top ,1),        Yt.top,o                        /2,Math.
                      PI , 2 *                        Math.PI)        .slice(1),...a(h                ,1,true)        .slice(1                        ),[h,Yt.
                      base],[l                        ,Yt.base        ] , [ l , e ] ]}                function        Xt(t,n){                        const e=
                      xt();e.line(Vt(t));const s=Yt.x-110,o=Yt        .x+110,r        =Yt.top-        40,a=Yt.        base+20,                        i = 50 ;
                      const l=(t,n,e)=>[...Array(7)].map(((s,o        )=>    {        const r=        e +Math.        PI/2*o/6                        ;return[
                      t + i*Math.cos(r),n+i*Math.sin(r)]}));e.        line ( [        ...l(o-i        , r +i,-        Math.PI/                        2),...l(
                      o-i,a-i,                        0),...l(        s+i,a-i,                Math.PI/2),...l(        s+i,r+i,                        Math.PI)
                      ,[o-i,r]                        ] ) ; e.        line ([[                Yt.x-30,a],[Yt.x        - 30 ,a+                        110]]);e
                      .line([[                        Yt.x+30,        a],[Yt.x                + 30,a+110]]);e.        text   (                        "QUARTZ, CUT AS A TUNING FORK"
                      ,Yt.x,Yt                        .top-100        ,  18  ,                        "center"        );e.text                        (/*l t*/
                      ("32,768 VIBRATIONS A "+        "SECOND: 2 TO THE "+                            "15TH"),        Yt.x,Yt.                        top -70,
                      14     ,                        "center"        );e.text                        (/*ime*/        "(SHOWN 4,096 TIMES SLOWER)"    ,Yt.x,a+
                      150 ,12,                        "center"        ) ;const                        h=ht(n,e        . strokes ,c((t-d.crystal.start+
                      .05)/.35                        ) , 1 );        return c                        ( ( t-d.        crystal.start-.3)/.1)>0?Vt.tip:h
                      }  const                        zt = t=>        String(t                        )      .        padStart(2,"0");function Jt(t,n)



         { const                                          e=new Date,s=String(e                     .getMilliseconds()).padStart              (  3  ,  "0"  ) ; const  o =
         `${zt(e.getHours())}:${zt(e.getMinutes())}:${zt(e.getSeconds())}`;/**/                     const r=xt();const a=1330,i=              600 ,l=80,h=l*.72,u=a-6*h;r.
         text  (                                          "THIS MACHINE'S CLOCK, NOW"               , a , i-l-50,18,"center");r.              mono(o,u,i,l);r.mono(s,u+9*h
         , i,l);                                   const f                     =u+8.5*       h;const                                   p  =  [
         "JANUARY"                                 ,/*  */                     "FEBRUARY"    ,/*ma*/                                   "MARCH"
         ,/*ke*/                                   "APRIL"                     ,"MAY",       "JUNE",                                   "JULY",
         "AUGUST"                                  ,/* i*/                     "SEPTEMBER"   ,/*t */                                   "OCTOBER"
         ,/*re*/                                   "NOVEMBER"                  ,/*al*/       "DECEMBER"                                ] ; r .
         text  (                                   (`${e.getDate()} `+         `${p[e.getMonth()]} `+                                  `${e.getFullYear()}`)
         ,a,i+70                                   ,  22 ,                     "center"             );ht(n,r.strokes,c((t                     -d.clocks.start)/.25)
         , 1 ) ;                                   return[                     f,i-4]}              const Kt=[[0],[1],[2]                     , [ 3 ],[4],[5],[6]];
         const                                     jt=t=>[                     380+92*              t ,560-64*t,380+92*t+                     640 , 560 -64*t+360];
         const                                     Qt=t=>E                     [  Kt .                                   findIndex                                 ((n=>n.
         includes                                  (t)))]+                     .06*Kt.                                   find ((                                   n=> n .
         includes                                  ( t))).                     indexOf                                   ( t ) ;                                   function
         Zt(t,n,                                   e = 0){                     const s                                   = [],o=                                   xt ( );
         let  r=                                   null  ;                     for(let                                   o=0;o<7                                   ; o++){
         const a                                   =Qt(o);                     if(t<a)                                   break;                                    const l
         =1-c((t-a)/.08);let h=jt(o).map(((t              ,n)=>t-(n%2?60*l:0)))              ;if(e>0)h=i(h,_t(o),c(e));s.              push({rect:h,kind:7,level:o,
         alpha:1-l});const u=xt();u.box(...h              )   ;   u  .  text  (              `${16<<o} X ${9<<o}`,h[2]+10              , h [ 1 ] + 22,13);r=ht(n,u.
         strokes,c((t-a)/.12),1)||r}if(t>=E[              6 ] && e <=0){o.text(              "THE TENSOR: 7 GRIDS, 1,572,768 NUMBERS"  ,960,1010,20,"center");ht(n,



   o    .                              strokes , c ( (t-E[6])/.2),1)}            return{ insets :s,            tip : r } }const _t=t=>{            const                   n=t%4,
   e=Math                              . floor (t/4);return[40+n*470,            150+e*440,40+n*470            + 440 , 150+e*440+248]};            function                qt(n,e
   )    {                              const                               s=r((n                  -  d .      weight                  .start      )/.2);                  const{
   insets                              :o}=Zt                              (n,e,s                  )    ;      const                   a=_t(7      ) ; o.                  push({
   rect:a                              ,kind:                              8    ,                  alpha:      c((n-d                  ./* */      weight.start            - .1)/
   .1)});                              const                               i=xt()                  ;i.box      (...a)                  ;  i .      text       (            "ITS SMALL NETWORK: 579"
   ,a[0]+                              10 , a[3]+26,13);i.text(            (`WEIGHTS: ${l(t)}, AT `+/*t*/      `RANDOM, TO BE `+/*ime*/            `LEARNED`)  , 960,      1010 ,
   20   ,                              "center");const h=ht(e,i            .strokes,c((n-d.weight.start)/      .35),1);return{insets:o,            tip:h}      }/* */      function
   tn(t,e                              )    {                              const                   s=[[d.      count,      `${l(e.done)} STEPS`    ] ,[d.            the        ,
   `${l(e.gpuMs())} MS ON THE GPU`     ] ,[d.                              cost ,                  (`${(e.done*n/1e9).toFixed(1)} `+               `BILLION `+       `FLOATING-POINT `+
   `OPERATIONS`)                       ]];let                              o=null                  ;const      a = s.            map(((            [n,e],                  o )=>{
   const                               c=xt()                              ;  c .                  text(e      , 960,            470+o*            70,34,                  "center"
   );const a=s[o+1]?.[0].start??d      . cost.end,i=n.start+.85*(a-n.      start)                  ;const      l=r((t                  -  n .      start)                  /(i-n.
   start));const h=c.strokes[0][0      ],u=c.strokes[c.strokes.length      -1],f=                  u [ u.      length                  - 1 ];      return{                 strokes



                      :c.strokes,reveal:l,first:h,last:f,from:        n.start,                        done :i,        next : a}}));a.forEach(((n,e)=>{if(t>=n.
                      from&&t<n.done)o=nn(n.strokes,n.reveal);        else if(                        t >= n .        done&&t<n.next)o=a[e+1]?i(n.last,a[e+1].
                      first ,c((t-n.done)/(n.next-n.done))):n.        last}));                        if(t>=d.        cost.end)o=a[2].last;return{rows:a,tip:o
                                      ,first:a                        [  0 ] .                        first }}        function
                                      nn(t,n){                        let e=0;                        for    (        const  n
                                      of t)for                        (let t=1                        ; t < n.        length ;
                                      t++ )e+=                        Math   .                        hypot(n[        t][0]-n[
                                      t-1][0],                        n[t][1]-                        n[t-1][1        ]);let s
                                      =e*n,o=t                        [ 0][0];                        for    (        const  n
                                      of t)for                        (let t=1;t<n.length&&s>0;t++){const[e,r]        =n[t-1],[c,a]=n[t],i=Math.hypot(
                                      c-e,a-r)                        ,l=Math.min(1,s/Math.max(i,1e-6));o=[e+(        c-e)*l,r+(a-r)*l];s-=i}return o}
                                      function                        en(t,n,e,s){if(t<d.count.start)return[];        const o=c((t-d.count.start)/.15)
                                      ;  for (                        const  t                        of   s .        rows)if(
                                      t.reveal                        >0)ht(n,                        t      .        strokes,
                                      t.reveal                        ,  o ) ;                        return[{        rect : [
                                      300,400,                        1620,640                        ],kind:4        , alpha:
                                      .6 *o}]}                        function                        sn(t,n){        const e=
                                      t >= d .                        count  .                        start-.1        && t <d.
                                      cost.end                        +  .2  ;                        const s=        h.frame(h.end-.001,n,{now:t,view:Y,model
                                      :Q,lyric                        : false,                        floods :        false,trail:{n:e?6:40,dt:.012},emph:2.2}
                                      ) ;const                        o=c((t-k                        -.2)/.5)        ; const  r=s.verse2.whitted;return{...s,



         haze:s.haze*a(1,.15,o),die:{                     ... at(t),unshadowed:                     true } ,verse2:{...s.
         verse2 , murk:s.verse2.murk.                     map(((t,n)=>n<2?t*(1-                     o ) :t)),line2:{...s.
         verse2 .line2,rain:s.verse2.                     line2 . rain * (1-o),                     wetAt :1e6},whitted:{
         ... r ,                     glass:[                     0,0,0,0                     ]     ,                     mirror:
         [0,0,0,                     0  ]  ,                     plaza:[                     1,1,0,0                     ] } }}}
         return{                     start:k                     ,end:A,                     V : d ,                     tokenLine
         :(t,n,e                     ,s,o,r=                     1)=>Ut(                     t,n,e,s
         ,vt,o,r                     )     ,                     learnGrab                   :t=>t>=
         I&&t<R?                     I:null,                     modelScreen                 :t=>{if
         (t>=d.cost.end)return ot??ct                            (  )  ;                     const n                                   =Y(t),e=Q(t);return s(n,e.map(((t,e
         )=> t-n.cam[e])))},warmFrom:                            t=>t>=R                     &&t<A?R                                   -.05:null,frame(t,n,e={}){const s=n
         . learnState();if(t<I){const                            e=sn(t,                     n);lt(t                                   ,n);Wt(t,n);if(t>=d.flops.start-.5)
         n.learn                                                 ({bench                     : true,
         grab:I,                                                 grabNow                     : t>=I-
         .1 } );                                                 const o                     =Nt(t,n
         , s ) ;                                                 return{                     real:o?                     { ...e,
         panel:o                                                 }:e}}if                     ( t<R){                     if(t<d.
         token .                                                 start||                     t >= d.                     weight.
         start )                                          Wt(t,n);const e={seed                     : $ ( ) , noise : M .
         learnNoise                                       ?? 1,steps:0};if(t<d.                     gigabytes . start){n.
         learn({                                          insets:Gt(t,n),base:1                     ,gain:1});return{look



         :{realGain:0}}}if(t<d.crystal.start       ) { n .                     learn({       insets:Ft(t,n),base:1,gain:1              });return{look:{realGain:0}}}if(t<E
         [ 0 ] ) {const e=Xt(t,n);ut(n,t>=d.       clocks.                     start?i       ( e , Jt(t,n),c((t-d.clocks.              start - .15)/.25)):e);return{look:{
         realGain : 0}}}if(t<d.token.start){       const {                     insets:       s ,tip:o}=Zt(t,n);ut(n,o);n.              learn({...e,insets:s,base:1,gain:1}
                       )     ;                     return{                     look :{       realGain                    :0}}}if       ( t <d.
                       weight.                     start){                     const s       =  Dt .                     slice(0       ,3);let
                       o=null;                     s     .                     forEach       ( ((e,s                     )=> {o=       Ut(n,e,
                       960,430                     +s*130,                     26,t)||       o}));n.                     type ({       text  :
                       "THE LYRIC, AS WHISPER READ IT", x:                     960 ,y:       250,cap                     :  22 ,       color:[
                       .75,.8,                     .75 ] ,                     tracking      :  .2 ,                     align :       "center"
                       ,alpha:                     c((t-d.                     token .       start ) / .08 )});ut(n,o);n.              learn({...e,insets:[],base:1
                       ,gain:1                     }  )  ;                     return{       look : { realGain:0}}}const{              insets:s,tip:o}=qt(t,n);ut(n
                       , o);n.                     learn({                     ... e ,       insets : s ,base:1,gain:1});              return{ look :{realGain:0}}}
                       const o                     =tn(t,s                     );et=o.       tip;st=       o.first                     ;if(t>=
                       d.cost.                     end&&t<                     T)ot=o.       tip   ;       const r                     =sn(t,n
                       );Wt(t,                     n  )  ;                     const a       =[...At       (t,n,s)                     ,...en(
                       t,n,s,o                     )  ]  ;                     const l       =e.hold              ?s.done              :  M  .
                       learnBench                  ?s.done                     +  M  .       learnBench           :y(t);n              .learn(
                       {seed:$                     (  )  ,                     noise:M       ./* m*/              learnNoise           ??  1 ,
                       grab:R,                            grabNow:true,steps:l,              gain:1,                     cover:0       , insets : a});return{real:r,look:{
                       realGain                           :0}}}}}/*ake it rea*/
