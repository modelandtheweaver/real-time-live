// Real Time: scenes/figure.js laid out as art, spelling FIGURE. The same code to read: plain/scenes/figure.js

  const  t = t=>Math.max(0,          Math.min(1,t));               const n=n=>{n=t          ( n);               return n  *n*(3-2*n)};const o=          ( t,n,o)=>t+(n-t)*o;const
  s=(t,n)=>[t[0]+n[0],t[1]+          n[1],t[2]+n[2]]               ; const  e=(t,n          )=>[t               [0]-n     [0],t[1]-n[1],t[2]-n          [2]];const c=(t,n)=>[t[0]
  *n,t[                                   1]*n,               t[2]*               n ] ;     const               h=(t,     n)=>t               [0]*n     [0]+t
  [1]*n                                   [1]+t               [2]*n               [ 2];     const               a=t=>     Math.               sqrt(     h(t,t
  ) ) ;                                   const               r=t=>                         c(t,1               /(a(t     )||1)               )   ;     const
  i=(t,                                   n)=>[               t[1]*                         n[2]-               t[2]*     n[1],               t[2]*     n[0]-
  t[0]*n[2],t[0]*n[1]-                    t[1]*               n[0]]     ;import{project     as l}               from      "./hook.js" ; export          const/*make it rea*/
  UNITS_PER_METRE=1/3;                    export              function  projector ( t){     const               n = [     Math.sin(t.yaw)*Math          . cos(t.pitch),Math.
  sin(t                                   ./**/               pitch               ) , -     Math.               cos(t     .yaw)     *Math               .cos(
  t   .                                   pitch               ) ] ;               const     o=960               /Math     .tan(     t.fov               / 2);
  return s=>                              {/**/               const               c=e(s     , t .               cam),     h=c[0          ]*n[0          ]+c[1
  ]*n[1                                   ]+c[2               ]*n[2               ];if(     h<.05               )/**/     return null    ;/**/          const
  a=l(t                              ,c);return a?[a               [0],a[1],h,o/h]               : null }}export          function            unprojector(t){const n=[Math.sin(t.
  yaw)*                              Math . cos ( t.               pitch),Math.sin               (t.pitch),-Math          .cos(               t.yaw     ) * Math . cos(t.pitch)];



  const o=[Math.cos(t.yaw),          0 , Math.sin(t.               yaw)];const s=[          o[1]*               n[2]-     o[2]*n[1],o[2]*n[0]-          o[0]*n[2],o[0]*n[1]-o[1]*
  n[0]];const e=Math.tan(t.          fov/2);return(c               ,h,a)=>{const r          = (c/               960-1     )*e,i=(1-h/540)*e*9/          16+(t.shift??0);return[0,
  1,2].                                   map((               e=>t.               cam[e     ]+a*(               n[e]+     o[e]*               r+s[e     ]*i))
  ) } }                                   export              function            lightLine (t,n,               o,s,e     =true               ) {t.     seg3(
  n,o,s                                   ,-1.8               ,e,0,                         0   ,               true)     ; t .               seg3(     n,o,s
  .map(                                   (t=>t               *.07)                         ),-9,               e,0,0     ,true               ) ;t.     seg3(
  [n[0],-n[1],n[2]],[o                    [0],-               o[1],     o [ 2]],s.map((     t=>t*               .18))     , - 3.2,e,0,0,true)}          const  M ={hipY:.93,
  hipW :.09,thigh:.45,                    shin:               .43 ,     ankleY:.08,foot     :.17,               waist     :.12,chest:.36,neck:          .53  ,  head : .69 ,
  shoulderW                               :.18,               upper               :.29,     fore:               .26 ,     hand:     .17 ,               stride
  :.74}                                   ;/**/               const               u =[[     "hipL"              ,/**/     "hipR"    , .1,               .1],[
  "bellyL"                                ,/**/               "chestL"            , .1,     .112]               ,   [     "bellyR"       ,/**/          "chestR"
  , .1,                                   .112]               ,   [               "shoulderL",                  "shoulderR",             .062,          .062]
  ,   [                              "neckLo"      ,               "neckHi" ,.052,               .048],["headLo"          ,/**/               "headHi"  ,.094,.098],["shoulderL",
  "elbowL"                           , .05 , .04 ],[               "elbowL"      ,               "wristL" , .04,          .03],               [/**/     "wristL","tipL",.03,.016]



  , [ "shoulderR","elbowR",          .05 , .04 ] , [               "elbowR"      ,          "wristR"            ,.04,     .03 ] , [ "wristR" ,          "tipR",.03,.016],["hipL",
  "kneeL" , .083 , .056 ],[          "kneeL"       ,               "ankleL" ,.053,          .036]               ,   [     "heelL","toeL",.038,          .024 ] , ["hipR","kneeR",
  .083,                                   .056]               ,   [               "kneeR"   ,/**/               "ankleR"  ,.053               ,.036     ] , [
  "heelR"                                 ,/**/               "toeR"              ,.038     ,.024               ] ] ;     export              const     HEAD=
  5   ,                                   LEG_L               =[12,                         13,14               ]   ,     LEG_R               =[15,     16,17
  ]   ;                                   function            f(t,n                         ,o,i,               l ) {     let M               =e(n,     t ) ;
  const u=Math.min(a(M                    ),(o+               i ) *     .999);M=c(r(M),     u ) ;               const     f=s(t,M);const p=r(M          );let L=e(l,c(p,h(l,
  p)));L=r(L);const d=                    (o*o-               i*i+u     * u ) /(2*u),m=     Math.               sqrt(     Math.max(0,o*o-d*d))          ;return[s(s(t,c(p,d)
  ),c(L                                   ,m)),               f ] }               export    function            pose(     {s:t=     0   ,               walking
  :h=0,                                   reach               :i=0}               ={}){     const               l={};     const     u   =               Math.
  floor                                   (t),p               =t-u;               const     L =M.               stride    ;/**/          const          d=L*t
  ;/**/                                   const               m=h*-               .022*     Math.               cos(2     *Math          .PI*p          )   ;
  const                              w=u%2===0;const               R =h*.018*Math.               sin(Math.PI*t);          const               x=[d,     M .hipY+m,R];const y=.12*
  Math.                              sin(Math.PI*t)*               h ;const k=(t,n               )=> [t[0]*Math.          cos(n               )-t[2     ] *Math.sin(n),t[1],t[0]*



  Math.sin(n)+t[2]*Math.cos          (n)];l.hipL=s(x               , k ([0,-.02,M.          hipW]               ,-y))     ; l .hipR=s(x,k([0,-          .02,-M.hipW],-y));const g
  =(t,s)=>{const e=t==="R"?          0:1;let c=Math.               floor((s-e)/2)*          2 +e;               const     a=s-c;const r=t=>L*(          t+.5);const i=t==="R"?-.1
  : .1;                                   if (a               <=                  1.15      ||h<=               0   )     return{             p:[r(     c),0,
  i ] ,                                   lift:               0   ,               swing     : 0};               const     l=n((               a   -     1.15)
  /.85)                                   ;/**/               return{                       p:[o(               r(c),     r(c+2               ),l),     .09 *
  Math.                                   sin (               Math.                         PI*l)               , i],     lift:               Math.     sin (
  Math.PI*l),swing:l}}                    ;/**/               const     b={R:[L*.42,0,-     .1],L               :[-L*     .42,0,.1]};for(const          n of["L","R"]){const
  o=g(n,t);const e=h<1                    ?s(c(               b[n],     1-h),c(o.p,h)):     o .p;               const     a=n==="L"?.06*(1-h):          0;const r=[e[0]-.02,
  M   .                                   ankleY              +e[1]               +a,e[     2 ]];               const     i =l[     "hip"               + n];
  const                                   [u,p]               =f(i,               r ,M.     thigh               , M .     shin,     [1,0,               0]);l
  [/**/                                   "knee"              +n]=u               ; l [     "ankle"             +n]=p     ;/**/          const          L=.04
  * o .                                   lift*               h -a*               .9;l[     "heel"              +n]=s     (p,[-          .05,-          .04,0
  ]);l[                              "toe"+n]=s(p,[M               .foot,-M.ankleY               + .03 + L ,0])}          const               E=.06     *h+.02;const I=(t,n=0)=>s
  (x,[t                              *Math.sin(E)+n,               t*Math.cos(E),0               ]);const P=-.6*          y ;l.               bellyL    =s(I(M.waist),k([0,0,.05]



  ,P));l.bellyR=s(I(M.waist          ),k([0,0,-.05],               P));l.chestL=s(          I (M.               chest     ),k([-.01,0,.065],P)          );l.chestR=s(I(M.chest),k
  ( [ - .01,0,-.065],P));l.          neckLo=I(M.neck               - .07 , .01);l.          neckHi              =I(M.     neck + .03 , .02);l.          headLo=I(M.head-.04,.03);
  l   .                                   headHi              =I(M.               head+     .035,               .015)     ; l .               head=     I (M.
  head,                                   .02);               l   .               shoulderL =s(I(               M   .     chest               +.07)     ,k([0
  ,0,M.                                   shoulderW           ],P))                         ; l .               shoulderR =s(I(               M   .     chest
  +.07)                                   ,k([0               ,0,-M                         ./**/               shoulderW ],P))               ;/**/     const
  q = n=> .3*Math.sin(                    Math.               PI*(t     +(n==="L"?0:1))     ) *h;               for (     const t of["L","R"])          {  const   n  =  l [
  "shoulder"+t],u=q(t)                    , f=t               ===       "L" ? .06:-.06;     let p               = r([     Math . sin(u),-Math.          cos(u),f]);let L=.2+
  .3  *                                   Math.               max(0               ,Math     .sin(               u))*h     ;if(h     < 1){               const
  n = t                                   ===                 "L"?r               ( [ -     .25,-               1,.18     ]):r(     [.5,-               .5 ,-
  .12])                                   ;p=r(               s(c(p               ,h),c     (n,1-               h)));     L=o(t          ===            "L" ?
  .35 :                                   .3,L,               h)}if               (t===     "R"&&               i>0){     p=r(s          (c(p,          1-i),
  c(r([                              .45,.9,-.05]),i               ) ));L*=1-i*.8}               const d=s(n,c(p          , M .               upper     ));let m=e([1,0,0],c(p,p[
  0]));                              if(a(m)<.2)m=e(               [0,1,0],c(p,p[1               ] ) ) ; m=r(m);          const               w=r(s     ( c ( p,Math.cos(L)),c(m,



  Math.sin(L))));const R=s(          d,c(w,M.fore));               l["elbow"+t]=d;          l   [               "wrist"   +t]=R;l["tip"+t]=s(R          , c (w,M.hand))}return l}
  export function placed(t,          n  ,  o  ,  s =               UNITS_PER_METRE          )   {               const     e = [Math.sin(o),0,-          Math.cos(o)],c=[e[2],0,-e
  [0]];                                   const               h={};               for (     const               o  in     t ) {               const     a=t[o
  ];h[o                                   ]=[n[               0]+(e               [0]*a     [0]+c               [0]*a     [2])*               s,n[1     ]+a[1
  ]*s,n                                   [2]+(               e[2]*                         a[0]+               c[2]*     a[2])               *s]}h     ./**/
  scale                                   = s ;               return h                      }/**/               function  p(t,n               ,o,s,     e,c,h
  ,a){const r=e-o,i=c-                    s ,l=               Math.     sqrt (r*r+i*i);     if(l<               1e-6)     return Math.sqrt((t-          o)**2+(n-s)**2)-Math
  .max(h,a);const M=r/                    l,u=i               / l ;     const f=(t-o)*u     -(n-s               )*M,p     = ( t -o)*M+(n-s)*u;          const L=Math.abs(f),
  d =p;                                   const               m=(h-               a)/l,     w   =               Math.     sqrt(     Math.               max(0
  ,1-m*                                   m ));               const               R=-m*     L+w*d               ;if(R     < 0 )     return Math         .sqrt
  (L*L+                                   d*d)-               h;if(               R>w*l     )/**/               return Math.             sqrt(          L*L+(
  d -l)                                   **2)-               a   ;               return L  *w+d*               m -h}     const          L=[[]          ,[3,0
  ],[0,                              1],[3,1],[1,2],               [3,0,1,2],[0,2]               ,[3,2],[2,3],[2          ,0],[               0,1,2     ,3],[2,1],[1,3],[1,0],[0,
  3],[]                              ] ; let d=null;               const  m=(n,s,e               )=> {const c=t(          .5+.5               *(s-n     )/e);return o(s,n,c)-e*c*



  ( 1 - c)};export function          outline ( n,s,{               cells:e=120,gap          :c=4}               ={}){     const h=[];let a=1e9          ,r=1e9,i=-1e9,l=-1e9,M=0,
  f =0;for(const[t,o,e,c]of          u){const u=s(n[               t ]),p=s(n[o]);          if(!u               ||!p)     return null;const L=          e * n . scale*u[3],d=c*n.
  scale                                   *p[3]               ; h .               push(     [u[0]               ,u[1]     ,p[0]               ,p[1]     ,L,d,
  u[2],                                   p[2]]               ) ;a=               Math.     min(a               ,u[0]     -L,p[               0]-d)     ; i =
  Math.                                   max(i               ,u[0]                         +L,p[               0]+d)     ; r =               Math.     min(r
  ,u[1]                                   -L,p[               1]-d)                         ; l =               Math.     max(l               ,u[1]     +L,p[
  1]+d);M+=u[2]+p[2];f                    +=2}M               /= f;     const  R=l-r,x=     Math.               max(R     , i - a)/e,y=.022*n.          scale*s(n.head)[3];a
  -=3*x;r-=3*x;i+=3*x;                    l+=3*               x   ;     const  k =Math.     ceil(               (i-a)     /x)+1,g=Math.ceil((l          -r)/x)+1;const b=new
  Float32Array                            (k*g)               ;/**/               const     E =h.               map((     t=>       Math.               max(t
  [4],t                                   [5])+               y*2))               ;for(     let t               =0;t<     g;t++     )   {               const
  n=r+t                                   *x,o=               [];h.               forEach   (((t,               s)=>{     if (n          >=             Math.
  min(t                                   [1],t               [3])-               E [s]     &&n<=               Math.     max(t          [1],t          [3])+
  E[s])                              o . push(s)}));               for(let s=0;s<k               ; s++){if(s===0          ||  t               === 0     || s ===k-1||t===g-1||!o.
  length                             ) { b[t*k+s]=1;               continue} const               e =a+s*x;let c=          1e9 ;               for (     const t of o){const o=h[t



  ];if(e<Math.min(o[0],o[2]          )-E[t]||e>Math.               max(o[0],o[2])+          E[t])               continue; c=m(c,p(e,n,o[0],o[1          ],o[2],o[3],o[4],o[5]),y)
  }b[t*k+s]=c}}const I=k*g*          2;if(!d||d.n<I)               d = {n:I,px:new          Float32Array        ( I),     py:new Float32Array(          I),a:new Int32Array(I),b:
  new                                     Int32Array          ( I),               used:     new                 Uint8Array(I)};               const     {px:P
  ,py:q                                   ,a:A,               b :H,               used:     W}=d;               const     _=[];               const     Y=(t,
  n , o                                   )=> {               const                         s=(n*               k+t)*     2 +o;               if(!W     [s]){
  W[s]=                                   1;A[s               ]=-1;                         H[s]=               -1;_.     push(               s ) ;     const
  e = t+(o?0:1),c=n+o;                    const               h=b[n     *k+t],i=b[c*k+e     ],l=h               /(h-i     );P[s]=a+(t+(e-t)*l)          *x;q[s]=r+(n+(c-n)*l
  ) *x}return s};const                    F=(t,               n)=>{     if(A[t]<0)A[t]=     n   ;               else      H[t]=n;if(A[n]<0)A[n          ]=t;else H[n]=t};for
  ( let                                   t=0;t               <g-1;               t++ )     for (               let n     =0;n<     k -1;               n++){
  const                                   o=(b[               t*k+n               ]<0?1     :0)|(               b[t*k     +n+1]     <0?2:               0)|(b
  [(t+1                                   )*k+n               +1]<0               ?4:0)     |(b[(               t+1)*     k+n]<          0?8:0          );if(
  o===0                                   ||  o               ===15               )/**/     continue;           const     s=L[o          ];for          ( let
  o=0;o                              <s.length;o+=2)               {const e=[s[o],               s [ o+1]].map((          o=> o               ===0?     Y(n,t,0):o===1?Y(n+1,t,1)
  :o===                              2?Y(n,t+1,0):Y(               n,t,1)));F(e[0]               ,e[1])}}let T=[          ];for               (/**/     const t of _){if(W[t]!==1



  ) continue;const n=[];let          o=-1,s=t;while(               s>=0&&W[s]===1)          {W[s]               =2;n.     push ( [P[s],q[s]]);          const t=A[s]!==o&&A[s]>=0
  &&W[A[s]]===1?A[s]:H[s]>=          0&&W[H[s]]===1?               H[s]:-1;o=s;s=t          }if(n               ./**/     length>T.length)T=n}          for (const t of _)W[t]=0;
  let j                                   = T ;               for (               let t     =0;t<               3;t++     )   {               const     t =j.
  length                                  ;j=j.               map((               ( n,o     )=> {               const     s=j[(               o+t-1     )%t],
  e=j[(                                   o+1)%               t ] ;                         return[             (s[0]     +2*n[               0]+e[     0])/4
  ,(s[1                                   ]+2*n               [1]+e                         [1])/               4]}))     }j=w(               j,c).     map((
  ([n,s])=>{let e=1e9,                    c=M,a               =-1;h     . forEach(((h,r     )=> {               const     i=p(n,s,h[0],h[1],h[          2 ],h[3],h[4],h[5]);
  if ( i < e){e=i;a=r;                    const               l=h[2     ]-h[0],M=h[3]-h     [1],u               =l*l+     M*M;const f=u>0?t(((          n-h[0])*l+(s-h[1])*M
  )/u):                                   0;c=o               (h[6]               ,h[7]     ,f)}}               ) ) ;     return[   n,s,c               ,a]})
  )   ;                                   return{             line:               j   ,     depth               : M}}     function  w(t,n               )   {
  const                                   o =t.               length              ;if(o     < 3 )               return t  ; let          s =0;          for (
  let n                                   =0;n<               o;n++               )   {     const               e=t[n     ],c=t          [(n+1          )%o];
  s  +=                              Math.hypot(c[0]               -e[0],c[1]-e[1]               )}const e=Math.          max(8               ,Math     . round(s/n)),c=s/e,h=[];
  let a                              = 0,r=0,i=Math.               hypot(t[1][0]-t               [0][0],t[1][1]-          t[0][               1 ]);     for ( let  n =0;n<e;n++){



  const s=n*c;while(r+i<s&&          a<o-1){r+=i;a++               ;const n=t[a],s          =t[(a               +1)%o     ];i=Math.hypot(s[0]-          n[0],s[1]-n[1])}const e=t
  [a],l=t[(a+1)%o],M=i>0?(s          -r)/i:0;h.push(               [e[0]+(l[0]-e[0          ])*M,               e[1]+     ( l [ 1 ]-e[1])*M])}          return h }export function
  nearest                                 (t,n)               { let               o=0,s     =/**/               Infinity  ; t .               forEach   (((t,
  e)=>{                                   const               c=(t[               0]-n[     0])**               2+(t[     1]-n[               1])**     2;if(
  c<s){                                   s=c;o               =e}})                         )   ;               return o  }/**/               export    function
  walkFrom                                (t,n,               o ,s=                         null)               {/**/     const               e =t.     length
  ;const c=(n,o)=>(t[(                    n+e)%               e][0]     -o[0])**2+(t[(n     +e)%e               ][1]-     o [ 1 ])**2;const h=          Math . max ( 2,Math.
  floor(e/12));s??=c(n                    +h,o)               <c(n-     h,o)?1:-1;const     a=[],               r=[];     let i=0;for(let o=0;          o<=e;o++){const c=t[
  ((n+s                                   *o)%e               +e)%e               ];if(     o)i+=               Math.     hypot     (c[0]               -a[o-
  1][0]                                   ,c[1]               -a[o-               1][1]     ) ;a.               push(     c);r.     push(               i ) }
  return{                                 pts:a               ,at:r               ,/**/     total               : i}}     export         function       hair(
  t,n,o                                   = 0){               const               e = [     Math.               sin(n     ),0,-          Math.          cos(n
  )],h=                              [e[2],0,-e[0]],               a=t.scale;const               r=c(e,-1),i=s(t          .head               ,s(c(     r,.085*a),[0,.035*a,0]));
  const                              l=[];const M=28               ; for(let t=0;t               <= M;t++){const          n=t/M               * 2 *     Math . PI ;const e=.5-.5*



  Math.cos(n),u=Math.sin(n)          ; const f=.2*e+               .02*o*e,p=.09*e          * e -               .065*     u,L=.03*u+.03*o*e;l.          push(s(i,s(s(c(r,f*a),[0,
  - p * a ,0]),c(h,L*a))))}          return l}export               function/*l t*/          behindHead          (t,n)     { const o=n(t.head);          if ( ! o)return()=>false;
  const                                   s   =               .105*               t   .     scale               *o[3]     ;/**/               return t=>{/**/
  const                                   e=n(t               )   ;               return!   e||e[               2]>o[     2]&&(               e[0]-     o[0])
  **2+(                                   (e[1]               -o[1]                         )*.9)               **2<s     *s}}
