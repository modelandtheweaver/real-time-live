// Real Time: scenes/flock.js laid out as art, spelling FLOCK. The same code to read: plain/scenes/flock.js

   import  { finish  as  t } from      "../jobs.js"                              ;const o=t=>()=>{t                  |=0;t=t+1831565813            |0;let                  o=Math
   . imul(t^t>>>15,1|t);o=o+Math.      imul(o                                    ^ o >>> 7,61|o)^o;                  return( (o^o>>>14)            >>>0)/                  4294967296
   }    ;                              export                              function                */*m*/      flockSteps              ({n:t,      from:n            ,to:r,
   rate:e                              = 120,                              seed:l                  =  7 ,      leader                  :  f ,      home:s            =[0,0,
   0  ] ,                              bounds                              :  a ,                  words:      i =[],                              spread      :c=2.2
   ,birth                              :h=.6,                              fastest                 :u=14,      scatter                             :  M =      Infinity
   }){const m=o(l);const w=            Math .                              ceil((                  r-n)*e      )+1,y=                              1/e;const A=
   new Float32Array(w*t*3);            const                               p =new                  Float32Array(t*3),                              d    =   new
   Float32Array                        (t*3);                              const                   I =new      Int32Array                          ( t ).      fill(-
   1  ) ;                              const                               g =new                  Int32Array  ( t ).                              fill(-      1  ) ;
   const                               F =new                              Int8Array               (w*t),      b =new                  Int16Array  (w*t),            x =new
   Uint8Array                          (w*t);                              const                   k =new      Float32Array            ( t );      const             j =new
   Float32Array                        (t*3);const q=f(n);for(let o=0            ;o<t;o++){k[o]=n+h                  *m();for(let t=0;t            <3;t++                  ){p[o*
   3+t]=q                              [ t ] ; j[o*3+t]=(m()-.5)*12}}            const S=.45,U=8192                  ;const E=(t,o,n)=>            {const                  r=Math



   .imul(Math.floor(t/S),73856093      )^Math                                    .imul(Math.floor(o                  /S),19349663)^Math            .imul(                  Math .
   floor (n/S),83492791);return r      >>>0&U                                    - 1 } ;const v=new                  Int32Array ( t),z=            new                     Int32Array
   (t),B=                              new                                 Int32Array              (U+1);      const                   C =new      Uint8Array        (  i .
   length                              )    ;                              const                   D=(t,o      )=>o<t                  .on?G(      ( o-t.            gather
   ) /(t.                              on -t.                              gather                  )):o<t      .off?1                              :1-G((      o - t.
   off)/(                              t    .                              release                 ??.25)      )    ;                              const       G=t=>{
   t=Math.max(0,Math.min(1,            t ) );                              return t                *t*(3-      2*t)};                              const  H=new
   Float32Array (3);for(let            o=0;o<                              w;o++)                  {/*a*/      yield;                              const r=n+o*
   y    ;                              const                               e=f(r)                  ,l=f(r      +y),h=                              [0,1,2      ].map(
   (t=>(l                              [t]-e[                              t])/y)                  ) ; i.      forEach                             (((o,n      )=>{if
   (!C[n]                              &&r>=o                              ./*k*/                  gather      ){C[n]                  =  1 ;      const             e = o.
   slots(                              r);for                              (let o                  =0;o<e      ./*e*/                  length      ;o++){            let l=
   - 1,f=                              Infinity;for(let n=0;n<t;n++){            if(I[n]>=0||r<k[n]                  )continue;const t=            (p[n*3                  ]-e[o]
   [0])**                              2+(p[n*3+1]-e[o][1])**2+(p[n*3            +2]-e[o][2])**2;if                  (t<f){f=t;l=n}}if(            l>=0){                  I[l]=n



   ; g [l]=o}}}if(C[n]===1&&r>=o.      off+(o                                    .release??.25)){C[                  n]=2;for(let o=0;o            <t;o++                  )if(I[
   o ]===n){I[o]=-1;g[o]=-1}}}));      const                                     m =i.map((t=>r>=t.                  gather&&r<t.off+(t            ./* */                  release
   ??.25)                              ? [ t.                              slots(                  r ),t.      slots(                  r+y)]:      null))            ;const
   w = i.                              map ((                              t=>D(t                  ,r)));      B.fill                  ( 0 );      for  (            let o=
   0;o<t;                              o++){v                              [o]=E(                  p[o*3]      ,p[o*3                              +1],p[      o*3+2]
   );B[v[                              o ] +1                              ]++  }                  for  (      let t=                              0;t<U;      t++)B[
   t + 1]+=B[t];{const o=B.            slice(                              0 ,U);                  for  (      let n=                              0;n<t;n++)z[
   o[v[n]]++]=n}for(let o=0            ; o<t;                              o++ ){                  const       t=o*3,                              n=p[t],l=p[t
   +1],f=                              p[t+2]                              ;if(r<                  k[o]){      for  (                              let o=      0;o<3;
   o++){p                              [t+o]=                              e[o];d                  [t+o]=      h[o]+j                              [t+o]}      continue}
   H.fill                              ( 0 );                              const                   i=I[o]      >=0?w[                  I[o]]:      0;if(i            < 1 ){
   let a=                              0,i=0,                              u=0,m=                  0,w=0,      y=0,A=                  0,I=0,      F=0,b=            0;for(
   let t=                              -1;t<=1;t++)for(let e=-1;e<=1;            e++)for(let s=-1;s                  <=1;s++){const c=E            (n+t*S                  ,l+e*S
   ,f+s*S                              );for(let t=B[c];t<B[c+1];t++)            {const e=z[t];if(e                  ===o||g[e]>=0||r<k            [ e ])                  continue;



   const s=n-p[e*3],c=l-p[e*3+1],      h=f-p[                                    e*3+2],M=s*s+c*c+h                  * h ; if ( M >S*S)            continue;               if(++a
   >10)break;if(M<.09){const t=1/      Math .                                    max(M,.004);i+=s*t                  ;u+=c*t;m+=h*t}w+=            d[e*3]                  ;y+=d[
   e*3+1]                              ;A+=d[                              e*3+2]                  ;I+=p[      e*3];F                  +=p[e*      3+1];b            +=p[e*
   3+2]}}                              a=Math                              .min(a                  ,10);H      [0]=i*                  .35;H[      1 ]=u*            .35;H[
   2 ]=m*                              .35;if                              (a){H[                  0]+=(w      /a-d[t                              ])*2.2      +(I/a-
   p[t])*                              3;H[1]                              +=(y/a                  -d[t+1      ])*2.2                              +(F/a-      p[t+1]
   ) *3;H[2]+=(A/a-d[t+2])*            2.2+(b                              /a-p[t                  +2])*3      }const                              x =r>=M;for(
   let o=0;o<3;o++)H[o]+=(h            [o]-d[                              t+o])*                  1.4+(x      ?0:(e[                              o]+s[o]-p[t+
   o ] )*                              2.4 );                              if(x){                  const       o=p[t]                              -e[0],      n=p[t+
   1]-e[1                              ]-s[1]                              +.5,r=                  Math .      max  (                              Math .      hypot(
   o ,n),                              .05);H                              [0]+=o                  /r*40;      H[1]+=                  n/r*40      }const            j=p[t]
   -e[0]-                              s[0],q                              =p[t+1                  ]-e[1]      -s[1];                  if(!x)      { H[0]            += -q*
   3.2;H[                              1]+=j*3.2}const U=p[t]-e[0]-s[            0],v=p[t+1]-e[1]-s                  [1],C=p[t+2]-e[2]-            s [2];                  const
   D=Math                              .sqrt(U*U+v*v+C*C);if(D>c&&!x)            for ( let o=0;o<3;                  o++)H[o]+=(e[o]+s[            o]-p[t                  +o])*(



   D-c)*6}if(i>0){const[n,r]=[m[I      [o]][0                                    ][g[o]],m[I[o]][1]                  [g[o]]];for(let o=            0;o<3;                  o++ ){
   const e=(r[o]-n[o])/y;H[o]=H[o      ]*(1-i                                    ) +((n[o]-p[t+o])*                  900+(e-d[t+o])*60)            *i}}if                  ( r<M)
   for  (                              let o=                              0;o<3;                  o++ ){      if(p[t                  +o]<a.      lo[o])            H[o]+=
   (a.lo[                              o]-p[t                              + o])*                  400;if      (p[t+o                  ]>a.hi      [o])H[            o]+=(a
   .hi[o]                              -p[t+o                              ])*400                  } for(      let o=                              0;o<3;      o++)d[
   t+o]+=                              H[o]*y                              ;if(i<                  .5&&r<      M  ) {                              const       o=d[t]
   -h[0],n=d[t+1]-h[1],r=d[            t+2]-h                              [2],e=                  Math .      sqrt(o                              *o+n*n+r*r);
   if(e>u){const l=u/e;d[t]            =h[0]+                              o*l;d[                  t+1]=h      [1]+n*                              l;d[t+2]=h[2
   ]+r*l}                              }}for(                              let o=                  0;o<t*      3;o++)                              p[o]+=      d[o]*y
   ;A.set                              (p,o*t                              * 3 );                  for  (      let n=                              0;n<t;      n++){F
   [o*t+n                              ]=I[n]                              ;b[o*t                  +n]=g[      n];x[o                  *t+n]=      I[n]>=            0&&r>=
   i[I[n]                              ] .on?                              Math .                  round(      w[I[n]                  ]*255)      : 0 }}            return{
   n : t,                              from:n,to:r,at(o,r,l=[0,0,0]){            if(o<n)return null                  ;const f=Math.min(            (o-n)*                  e , w-
   1.001)                              ,s=Math.floor(f),a=f-s;const i            =(s*t+r)*3,c=((s+1                  )*t+r)*3;for(let t            =0;t<3                  ;t++)l



   [ t]=A[i+t]+(A[c+t]-A[i+t])*a;      return l                                  } , born :t=>k[t],                  writing(o,r){if(o<            n    )                  return{
   word :-1,place:-1,lit:0};const      l=Math                                    .min(Math.round((o                  - n )*e),w-1)*t+r;            return{                 word:F
   [ l ],                              place:                              b [l],                  lit:x[      l]/255                  } } }}      export            const
   simulateFlock                       =o=>t(                              flockSteps              (o));
