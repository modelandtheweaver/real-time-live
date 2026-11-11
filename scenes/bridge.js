// Real Time: scenes/bridge.js laid out as art, spelling WE BUILT IT TO DRAW TRIANGLES FOR THE GAMES FOR THE CRACK THEN WE FED IT ALL OUR PICTURES AND NOW IT DRAWS US BACK. The same code to read: plain/scenes/bridge.js

                                              import {                        MINTERM         as  t , MASK  as  n , SOURCE  as  o}from
                                              "../gfx.js"                     ;const s        = t=> Math.max(0,Math.min(1,t));const e=
                                              t=>{t=s(                        t   )  ;        return t*t*(3-2*t)};const a=t=>1-(1-s(t)
                                              ) ** 3 ;                        const r=        ( t ,n,o
                                              )=>t+(n-                        t ) * o;        const c=
                                              ( t ,n,o                        )=>t.map        ( ( (t,s
                                              )=>r(t,n                        [s],o)))        ;const i
                                              =(t,n)=>                        Math   .        hypot(t[
                                              0]-n[0],                        t[1]-n[1        ]   )  ;
                                              export          const           PALE_BLUE       = [ .36 , .66 , 1 ];export const
                                              RECAP_TIMES     = [17.3,        18.5   ,        23.5 , 30.5,32.5,38.5,43.5,46.9,
                                              52.5,54,        55 , 66,        69.5,72,        77  ,  87.5 ] ; export  function
                                              createBridge    ({sync:f        ,letters        :   l  ,
                                              script:h        ,verse3:        u      ,        MODEL_GREEN
                                              :   m  ,        silhouette      :M=null,        next :d=
                                              null   ,        opts:p={        }  } ) {        const g=
                                              (t,n)=>f        . word (        "Bridge"        , t ,n);
                                              const x=        {we:g(0,        0),it0:g        ( 0 ,2),
                                                      triangles       :g(0,5),                games : g(1,2),for2:g(1,3),crack:g(1,5),
                                                      then:g(2        ,  0 ) ,                pictures : g(2,6),and:g(3,0),now:g(3,1),
                                                      itA:g(3,        2),itB:g                ( 3,3),back:g(3,6)};const b=f.bars[Math.



   floor(f.barAt(x.we.start            ) ) ];                  const             w = b,k=f.section(            "Build"                             ).lines[0].words[0].start-.45,
   E = k ; const  y = t=>f.            timeOfBeat              (Math.            round(f.beatAt(b))            + t );                              const  A =(t,n)=>{const o=n/h.
   cap,s=                  [];let      e = 0;                  for  (                  const                   n of t                                          )    {
   const                   t = h.      glyphs                  [n]||h                  ./*m*/                  glyphs                                          ["?"];
   for  (                  const       n of t                  . s ){                  const                   t =[];                                          for  (
   let s=                  0;s<n.      length                  ;s+=2)                  t.push                  ([e+n[                                          s]*o,n
   [s+1]*o]);s.push(t)}e+=t            . w*o}                  return{                 strokes                 :  s ,                                          width:
   e } };const I=46,B=1012;            const                   P = f.                  section                 (/*a*/                                          "Bridge"
   )    .                  lines.      map ((                  t=>  {                  const                   n = A(                                          " ",I)
   .width                  , o=t.      words.                  map ((                  t=> ({                  wd :t,                                          ...A(t
   .text,                  I)})))      ;let s                  =960-(                  o    .                  reduce                                          (((t,n
   )=>t+n                  .width      ),0)+n                  * ( o.                  length                  -1))/2                                          ;/*k*/
   return o .map((t=>{const                  o =s;s+=t.width+n;                  return{...t,x:o}})            ) } ));function v(t,n,o,s,e,a=                  1.6,r=
   0,c=0){let f=0;for(const                  t of n)for(let n=1                  ; n<t.length;n++)f            += i(t[n],t[n-1]);let l=f*o,h=                  null ;



                                                      for(const o of n)for(let                n=1;n<o.length&&l>0;n++){const[f,u]=o[n-
                                                      1],[m,M]=o[n],d=i(o[n],o                [n-1]),p=Math.min(1,l/Math.max(d,1e-6));
                                                      t.seg(r+f,c+u,r+f+(m-f)*                p ,c+u+(M-u)*p,s[0]*e,s[1]*e,s[2]*e,a);l
                                                              -=d;h=[r                                        +f+(m-f)
                                                              *p,c+u+(                                        M-u)*p]}
                                                              return h                                        }/*e i*/
                                                              function                                        L(t,n,o)
                                                              {   P  .                                        forEach(
                                                              ((s,a)=>                                        {if(t<s[
                                                              0 ] .wd.                                        start  -
                                                              .05    )                                        return;
                                                              const r=                                        P[a+1]?.
                                                              [ 0].wd.                                        start  ;
                                                              const c=                                        r?1-e((t
                                                              - r+.4)/                                        .3):1-e(
                                                              (t-k)/.3                                        );if(c<=
                                                              0      )                                        return;
                                                              for    (                                        const  e
                                                      of  s ){if(t<e.wd.start)                                break;
                                                      const s=v(n,e.strokes,(t                                - e .wd.
                                                      start)/Math.min(.5,Math.                                max(.18,



                                              e .wd.end-e.wd.start)),o,1*c,1.6,e.x,B);                if(s&&t<e.wd.start+.5)n.
                                              seg(...s,...s,...o.map((t=>t*1.6*c)),2.2                ) } } ) ) } let  R=null;
                                              function O(t,n,o,s,e,a){const r=R&&Math.                abs(R.t-(e-a))<.001&&a>0
                                                              &&a<.1&&                        n &&i(R.                        at , n)<
                                                              160?R.at                        :n;R={t:                        e,at:n};
                                                              if(!n||s                        <=  0  )                        return;t
                                                              .seg(...                        r ,...n,                        ...o.map
                                                              ( (t=>t*                        2.6*s)),                        3);t.seg
                                                              ( ... r,                        ...n,...                        o .map((
                                                              t=>t*.5*                        s)),13)}                        const S=
                                                              (t,n,o,s                        ,e,a,r,c                        )=>    {
                                                              const i=                        l(n,e);v                        ( t , i.
                                                              strokes,                        r,a,.55*                        c,1.3,o-
                                                              i.width/                        2 , s)};                        const _=
                                                              {line:b+                        .12,dot0                        : b+.19,
                                                              dot : b+                        .33,gone                        : b+.7};
                                                              const G=                        ( )=> u.                        modelScreen
                                                              ?.(b)||[                        960,520]                        ;/*t r*/
                                                              function                                q(t){const n=G();const o
                                                              = r ( 1,                                .004,s((t-b)/(_.line-b))
                                                              ** 2 ) ;                                const a=r(1,.004,s((t-_.



         dot0 ) /(_.dot-_.dot0))**2);              const  c = Math.min(10,Math.                     sqrt(1/(a*o)))*(1-e((              t-_.dot                     ) / (_.
         gone-_.dot)));return{squeeze              : [a,o,...n],squeezeGain:c}}                     const C=[600,760],N=[              1320  ,                     760],T=
         [960,230];const U=.35,z=.8,F              =1.3;const W=x.it0.start,H=x                     .triangles.start,j=x.              triangles                   .start+
         .4,D=x.                     triangles     . end ;                     const V       =f.bars                     [ Math.       floor(f                     .barAt(
         D))+1];                     const J       =760,K=                     680,Q=[       300   ,                     1620 ];       const X                     =  6  ;
         const Y                     = Math.       floor((                     C[1]-T[       1])/X);                     function      Z(t,n,o                     , s ) {
         const e                     =(t-s[1       ])/(n[1                     ]-s[1])       ;/*ea*/                     return[       [r(s[0]                     ,n[0],e
         ),r(F,U                     ,e)],[r       (s[0],o                     [0],e),       r(F,z,e                     ) ] ] }       function                    $(t,n,o
         ){const                     a=e((t-       D)/(V-D                     )  )  ;       const i                     =c(C,[Q       [0],J],                     a),f=c(
         N,[Q[1]                     ,J],a),       l=c(T,[960,K],a);const h=(t,              s,e,a)=>{if(e>0)n.seg(t[0],t[1],r(t       [0],s[0       ],e),r(       t[1],s[
         1 ],e),                     ... o .       map((t=>t*a)),2)};let u=null              ; const m=e((t-x.we.start)/(W-x.we.       start))       ,M=e((t       -W)/(H-
         W)),d=e                     ((t-H)/       (j-H));const p=1-a;h(l,i,m,1              *p);h(i,f,M,1);h(f,l,d,1*p);if(t<W)       u=c(l,i       , m ) ;       else if
         (t<H)u=                     c(i,f,M       ) ;else       if(t<j)                     u=c(f,l                     , d ) ;       const g       =s((t-j       )/(D-j)
         ) , b =                     Math  .       floor(g       *Y),w=1                     -e(a*3)                     ;if(t>=       j&&w>0)       { for (       let t=0
         ;  t <=                     Math  .       min(b,Y       -1);t++                     ){const                     s=l[1]+       (t+.5)*       X*(i[1]       -l[1])/
         (C[1]-T                     [ 1 ]);       const[[              e,a],[c              ,h]]=Z(                     s,i,f,l       );const       m=t===b       ?g*Y-b:
         1;const                     M=8;for       (let t=              0;t<M&&              t /M<m;                     t++ ) {       const i       =t/M,f=       Math  .
         min((t+                     1)/M,m)       ,l=r(a,              h,(i+f)              /2)*.55                     * w ;n.       seg(r(e       ,c,i),s       ,r(e,c,
         f),s,...o.map((t=>t*l)),1.6)              } if (t                     ===b&&g       <1)u=[r                     (e,c,m)              ,s]}}if       (g>=1&&
         t<D+.02)u=[f[0],f[1]-X];if(a              > 0)h([                     960,J],       [960,K]                     , e((a-              .5)*2),       1  )  ;
         return u}const tt=V;const nt              = [[tt,                     1540  ,       650,0],                     [ y(9),              680 ,J,       180],[y



         ( 10 ),380,660,110],[x.games.start,       1160,J,170]];function ot(t){                     const n=Math.max(1,nt
         .findIndex((n=>t<n[0])));const[o,e,       a]=nt[Math.min(n,nt.length-1                     ) - 1 ],[c,i,f,l]=nt[
         Math.min(n,nt.length-1)];const h=s(       (t-o)/(c-o));return[r(e,i,h)                     ,r(a,f,h)-l*4*h*(1-h)
                       ]     }                     function                    st(t,n,                     o  )  {
                       const s                     =1-e((t                     -  x  .                     games .
                       start)/                     .2 );n.                     seg(Q[0                     ],J,Q[1
                       ],J,...                     o.map((                     t=>t*1*                     s)),2);
                       n .seg(                     960 ,J,                     960 ,K,                     ... o .
                       map ( (                     t=>t*1*                     s)),2);                     for(let
                       s=1;s<=                     10 ;s++){const e=ot(t-(s-1)*                            .02),a=                     ot (t-s*.02);if(t-s*.02<tt)break;n.
                       seg(...                     e,...a,...o.map((t=>t*.4*(1-                            s/11)))                     , -2.4)}S(n,"TENNIS FOR TWO, 1958",
                       960,330                     , 26 , o , e((t-tt)/.35),s);                            return ot                   ( t )}const et=x.games.start,at=et+
                       .22   ;                     const         rt=[10,                                   146 ] ;
                       const                       ct=[[at       , 193 ,                                   120],[y
                       ( 12 ),                     294,52]       ,[y(13)                                   ,26,116
                       ],[y(14                     ) ,294,              76],[x.                            crack .
                       start ,                     230,40]              ];const                            it=t=>{
                       const n                     = Math.              max (1,                            ct    .
                       findIndex                   ((n=>t<                     n[0])))              ;const o=ct[Math.min(
                       n , ct.                     length-                     1)-1],e              = ct [ Math.min(n,ct.
                       length-                     1 ) ] ;                     const a              =s((t-o[0])/(e[0]-o[0



       ]));return[r(o[          1],e[               1],a)          ,r(o[2],e[2],a)          ] } ;                         const ft={1:["010","110",          "010","010","111"],2
       : ["111","001",          "111"               ,/**/          "100","111"],5:          [/**/                         "111" ,"100","111","001",          "111" ] , 7 :["111",
  "001"               ,/**/     "010"               ,/**/     "010"               ,/**/     "010"                         ],8:[                         "111"
  ,/**/               "101"     ,/**/               "111"     ,/**/               "101"     ,/**/                         "111"                         ],9:[
  "111"               ,/**/     "101"    ,          "111"     ,/**/                         "001"                         ,/**/                         "111"
  ] } ;               function  lt(n,s,e,a          ,r){[     ...s]                         ./**/                         forEach                       (((s,
  c )=> ft[s].forEach(((s,i     )=> [     ...s]     ./**/     forEach   ( ((s,f)=>{if(s     ===                           "1" )n.blit({kind:o.               flat,minterm:t.
  copy,value:7,box:[e+(c*4+     f)*r,     a+i*r     ,e+(c     *4+f+     1)*r,a+(i+1)*r]     })}))                         ))))}function ht(n,s               ,a){const i=e((
  n-et)               /(at-     et));          if (n<at){     const               t=r(J     ,rt[1                         ]*6,i                                             ),n=r
  (J,rt               [0]*6     ,i);s          .seg(Q[0]*     (1-i)               ,t,r(     Q[1],                         1920,                                             i),t,
  ...a,               2);s.     seg(Q               [0]*(     1-i),               n,r(Q     [ 1],                         1920,                                             i),n,
  ...a.               map((     t=>t*               i)),2     ) ;s.               seg (     960,r                         (J,rt                                             [1]*6
  , i),               960,r     (K,rt               [0]*6          , i ) ,...a,2);          return c ( ot(et),[193*6,     120 * 6],i)}const f=n>=x.     crack .start?e((n-x.
  crack               ./**/     start               )/.12          ) : 0 ;if(f>=1)          return null;s.blit({kind:     o . flat ,minterm:t.copy,     value:7,box:[0,rt[0]



                      , 320 , rt [0]+2]});s.blit({kind:o.flat,                minterm :t.copy,value:7,                box:[0,rt[1],320,rt[1]+2]});for(
                      let  n = rt[0]+4;n<rt[1]-2;n+=8)s.blit({                kind : o.flat,minterm:t.                copy,value:7,box:[159,n,161,n+4]
                      } );lt(s,"19",160-12-28,rt[0]+8,3);lt(s,                "72" ,160+14,rt[0]+8,3);                const[l,h]=it(n);const u=t=>Math
                      .max(rt[                                        0 ] +10,                        Math.min        ( rt[1]-                        10 ,t));
                      const m=                                        u (it(n-                        .1)[1]),        M=u(it(n                        -.08)[1]
                      );s.blit                                        ({kind:o                        . flat ,        minterm:                        t .copy,
                      value:7,                                        box:[20,                        m-8,23,m        +8]});s.                        blit ( {
                      kind :o.                                        flat   ,                        minterm:        t .copy,                        value:7,
                      box:[297                                        ,M-8,300                        ,M+8]});        s.blit({                        kind :o.
                      flat,minterm:t.copy,value:7,box:                [l-2,h-2                        ,l+2,h+2        ] });return[l*6,h*6]}const ut=x.
                      for2 . start , mt=x.crack.start;                const Mt                        =/*l t*/        "MODEL & THE WEAVER",dt=15,pt=44
                      ;const gt=(()=>{const t=l(Mt,dt)                ,n=160-t                        .width/2        ; const o=[];let s=n;for(const t
                      of  Mt){                                        const n=                        l(t,dt);        o.push({        ch:t,x:s
                      ,strokes                                        :   n  .                        strokes,        width:n.        width});
                      s += n .                                        width  }                        return o        } ) ( );        const xt
                      =gt.find                                        ( (t=>t.                        ch==="&"        ));const                bt = xt.
                      strokes.                                        map((t=>                        t.map(((        [t,n])=>                [(xt.x+t
                      )*6,(pt+                                        n)*6])))                        ) ;const        wt     =                ("SHARING IS CARING "+
                      "... CARING IS "+                                       "REPAIRING "+ "..."),kt=                11 , Et=                        132    ;
                      const yt                                                = ( ()=>{let t=0;return[                ... wt].                        map((n=>
                      {const o                                                =l(n,kt);const s=t;t+=o.                width  ;                        return{



                      ch:n,x:s,...o}}))})();const At=(yt.at(-1        ).x+330-                        300)/(x.        then.start+.1-mt);function It(s,e,a,r,c)
                      { for (const[i,f,l]of[[1,1,8],[0,0,c]]){        const c=                        s      .        strokeCount();for(const t of e)for(let n
                      =1;n<t.length;n++){for(const o of[0,.7])        s.stroke                        (a+i+t[n        -1][0]+o,r+f+t[n-1][1],a+i+t[n][0]+o,r+f
                                      +t[n][1]                        )}let h=                        1e9 , u=        1e9 ,m=-
                                      1e9 ,M=-                        1e9;for(                        const  t        of e)for
                                      (const[n                        ,o]of t)                        {h=Math.        min(h,n)
                                      ;m=Math.                        max(m,n)                        ;u=Math.        min(u,o)
                                      ;M=Math.                        max(M,o)                        }s.blit(        {kind:o.
                                      text   ,                        minterm:                        t.cookie        ,mask:n.
                                      sprite ,                        value:l,first:c,count:s.strokeCount()-c,        box:[a+i+h-2,r+f+u-2,a+i+m+3,r+f
                                      +M+2]})}                        }const Bt=[...Array(90)].map(((t,n)=>({x        :n*787.3%1920,y:70+n*431.7%820,v
                                      : [ 240,                        520 , 1100][n%3]})));function Pt(n,s,r){        const c=e((n-ut)/.15),i=1-e((n-x
                                      . then .                        start )/                        .25  ) ;        const l=
                                      c*i;if(l                        <=  0  )                        return null     ;  for (
                                      const  t                        of  Bt){                        const o=        ((t.x-t.
                                      v*(n-ut)                        ) %1920+                        1920 ) %        1920 ;s.
                                      seg(o,t.                        y,o+t.v*                        .025,t.y        , ... r.
                                      map((n=>                        n *(t.v/                        1100)*.7        *l)),1.4
                                      ) }const                        h =a((n-                        ut)/.3),        u=f.beatAt(n);for(let n=0;n<7;n++){const
                                      e=-20+h*                        (100+52*                        Math.sin        (u*Math.PI/2+n*.55));s.blit({kind:o.bar,
                                      minterm:                        t .copy,                        value:n%        2?8:0,m0:[e,5,0,0],box:[0,e-5,320,e+5]})



         } gt.forEach(((t,o                  )=> { if ( t===xt)            return;                 const       r=mt+Math.abs(o-gt.indexOf(xt)            ) * .018 ;if(n<r)return;
         const  c =-5*Math.                  abs ( Math .sin(u*            Math .                  PI/2+o      * .4 ) ) * e((n-r)/.2);It(s,t.            strokes,t.x,pt+c-6*(1-a(
   (n-r)/                  .12)),      15)}))                  ;const      m=330-At*(n-      mt);if(n>=mt      ) for(                              const
   t   of                  yt ) {      const                   o=m+t.      x;if(o<-16||      o >330||t.ch      ===" "                              )/*i*/
   continue;                           It(s,t                  ./*m*/      strokes     ,o,Et+      6*Math      .sin(o                              *.045+
   n*5),7                              )    }                  const       M=v(s,      bt,e((      n -ut-      .05)/(                              mt+.08
   - ut -      .05)),r,1.2*i,2.2)      ; return M } const  vt=x.then.      start,      Lt = [      960  ,      500];const Rt=f.beatAt(x                  . then.start),Ot=[
   800  ,      450 ] , St=120,_t=      1600;const Gt=(()=>{const t=Ot      [0]/(1      -  2 *      .045);      return{ w:t,top:Ot[1]/2+                  .05*t,bottom:Ot[1]
   /2+.16                  *t}})(      )    ;                  const       qt   =                  RECAP_TIMES .map((                                                      ( t ,n
   )=>  {                  const       o=n%2?                  1:-1,s      =t=>f.                  timeOfBeat  (Rt+n/                                                      2 +t);
   const                   e=Math      .min(s                  (1.75)      ,x.now                  . end+      .2),a=                                                      Math .
   min(s(                  .45),e      - .4);                  return{     k : n,                  side:o      ,land:                                                      s (0),
         pull:a,gone:e,tilt            : ( o*                  1.8+.9      *Math.                  sin(n*      2.7 ))*Math.PI/180,dy:14*Math.      sin(n*1.9)}}));const Ct=
         qt.at(-1).gone+.1;            function                Nt(t,n      , o ){                  let i=      0;const f=[];for(const n of qt      ){i+=t>=n.gone?.35*Math.



                      exp(-(t-n.gone)*10):0;const l=(t-(n.land                -.16))/.16;if(l<=0||t>=n                .gone)continue;const h=a(l),u=e(
                      ( t - n.land)/(n.pull-n.land)),m=s((t-n.                pull )/(n.gone-n.pull));                const  M =r(1.6,1,h)*r(1,.97,u)*
                      Math.exp(-5.5*m**1.6),d=_t*(1/M-1);const                p=-n.side*.8*Math.PI*e(m                *2.2),g=n.side*(Ot[0]/2+St/2),x=
                      n . dy ;                                        const b=                        o [0]+g*        Math.cos                        ( p )-x*
                      Math.sin                                        (p),w=o[                        1 ] + g*        Math.sin                        ( p )+x*
                      Math.cos                                        (  p ) ;                        const k=        n.tilt-n                        . side *
                      1.1*Math                                        .PI*e(m)                        **1.3,E=        1.1*e(m*                        1.3  ) ;
                      const y=                                        Math.cos                        ( k ),A=        Math.sin                        ( k ),I=
                      Math.cos                                        ( E ),B=                        Math.sin        (  E ) ;                        const P=
                      [ [ -1,-1],[1,-1],[-1,1],[1,1]].                map((([t                        , n])=>{        const o=n<0?-Gt.top:Gt.bottom,s=
                      t*Gt.w/2,e=o*I,a=-o*B;return[b+s                *y-e*A,w                        +s*A+e*y        ,d+a]}));const v=e(l*2.5)*(1-e((
                      m-.9)/.1));f.push({z:d,args:[P,n                .k,v,c([                        1,1,1],[        .55,1,.6],.5*e(m)),o,_t,[1,1,1,1
                      ] ]})}f.                                        sort(((t                        ,n)=>n.z        - t.z)).        forEach(
                      ( t=> n.                                        picture(                        ...  t .        args)));        return i
                      }  const                                        Tt=[.45,                        1 , .5];        function        Ut(t,n,o
                      ,s){if(t                                        <vt-.2||                        t>=Ct+.3        || s<=0)                return;
                      const a=                                        1 -e((t-                        Ct)/.3),        r=c(Tt,[                .62,.82,
                      1],e((t-                                        x . and.                        start)/(        x . now.                end - x.
                      and    .                                                start)));n.glow(o[0],o[1                ] ,60,r,                        .35*s*a)
                      ;n.glow(                                                o[0],o[1],18,r,.8*s*a);n                .glow(o[                        0],o[1],
                      7,[.92,1                                                ,.94],s*a)}const zt=(t,n                , o )=>{                        const e=



                      s(.5+.5*(n-t)/o);return r(n,t,e)-o*e*(1-        e  ) } ;                        const Ft        =(t,n,o,e,a,r,c)=>{const i=t-o,f=n-e,l=a
                      -o,h=r-e;const u=s((i*l+f*h)/(l*l+h*h));        const m=                        i-l*u,M=        f - h * u ;return Math.sqrt(m*m+M*M)-c};
                      function Wt(t){const n=f.beatAt(t);const        o = 16 *                        Math.exp        ( -(n-Math.floor(n))*5),s=30*Math.sin(n*
                                      Math.PI/                        2);const                        e = 12 *        Math.sin
                                      (n*Math.                        PI),a=20                        * Math .        sin ( n*
                                      Math.PI*                        2),r=960                        +s;const        c = r+s*
                                      .35 , i=                        318+o,l=                        s*.004,h        = Math .
                                      cos(l),u                        = Math .                        sin (l);        return(t
                                      , n )=>{                        const s=                        t-c,f=n-        i,l=s*h+
                                      f*u,m=-s                        *u+f*h;let M=(Math.sqrt((l/84)**2+(m/106        )**2)-1)*84;M=zt(M,Ft(t,n,r,400+
                                      o *.5,r,                        520,40),26);M=zt(M,Ft(t,n,r-215,572-e,r+        215 ,572+e,70),34);const d=Math.
                                      abs(t-r)                        -140,p=Math.abs(n-900)-300;const g=Math.        max(d,0),x=Math.max(p,0);M=zt(M,
                                      Math   .                        sqrt(g*g                        + x *x)+        Math.min
                                      ( Math .                        max(d,p)                        , 0)-70,        30);for(
                                      const  o                        of[-1,1]                        ) {const        s =r+o*(
                                      318+a*o)                        ,c=865,i                        = o*e;M=        zt(M,Ft(
                                      t,n,r+o*                        250,595+                        i,s,c,56        ),24);M=
                                      zt(M,Ft(                        t,n,s,c,                        r+o*150,        1140,46)
                                      , 24 ) }                        return M                        } }const        Ht ={x0:-30,y0:40,step:15,nx:133,ny:79};
                                      const jt                        = M && {                        step   :        1920/M.w,nx:M.w+2,ny:M.h+2};if(jt)Object
                                      .assign(                        jt,{x0:-                        .5 * jt.        step , y0 : - .5 *jt.step});const Dt=new



         Float32Array(Math.            max(Ht.nx*Ht.ny,jt?jt.nx                  * jt . ny : 0 ) );                  function  Vt ( t){            const{                  nx :n,
         ny:o}=jt,{w:s,h:e,            cols :a,sheetW:r,data:c,                  fps : i , start:l,                  frames:h,beatShift            :u=0}=                  M    ;
   const                   m=u?f.      timeOfBeat              (  f .      beatAt                  (t)+u)      :  t ;                  const       d=Math            .max(0
   ,Math.                  min(h-      1.001,                  (m-l)*      i)),p=                  Math .      floor(                  d),g=d      -  p ;            const
   x=(t,n                              ,o)=>c                  [(Math      .floor                  (t/a)*      e+o)*r                              +t%a*s      + n ];
   for  (                              let t=                  0;t<o;      t++  )                  for  (      let o=                              0;o<n;      o++ ){
   const                               a=o-1,r=t-1;Dt[t*n+o]=a<            0||r<0||a>=s||r>=e?.5:.5-((1-g      )*x(p,                              a,r)+g*x(p+1
   ,a,r))                              / 255}return jt}function            Jt(t){const n=Wt(t),{x0:o,y0:s      ,step:                              e,nx:a,ny:r}
   = Ht ;                              const       c=4,i=                  ( t ,n                  )=>  t      ===0||                              n ===0      ||t>=a
   - 1||n                              >=r-1;      for  (                  let t=                  0;t<r;      t +=c)                              for  (      let r=
   0;r<a;                  r +=c)      Dt[t*a            +r]=i(            r,t)?1                  :n(o+r      *e,s+t                  * e );      for  (            let t=
   0;t<r;                  t++  )      for  (            let f=            0;f<a;                  f++ ){      if(f%c                  ===0&&      t%c===            0    )
         continue;if(i(f,t)            ){Dt[t                  *a+f]=      1    ;                  continue}         const  l=Math.min(            Math .                  round(
         f/c)*c,Math.floor(            (a-1)/                  c)*c),      h=Math                  . min(            Math.round(t/c)*c,            Math .                  floor(



         (r-1)/c)*c);const u=Dt[h*a+l];Dt[t*       a + f]=                     Math  .       abs ( u )>c*e*1.5?u:n(o+f*e,s+t*e)}       return Ht                   }/*e */
         function Kt(t){const{x0:n,y0:o,step       :s,nx:e                     ,ny:a}=       jt ? Vt(t):Jt(t);const r=new Map,c=       new Map                     ; const
         i=(t,a,c,i)=>{const f=(a*e+t)*2+(i>       a?1:0);                     if (!r.       has(f)){const l=Dt[a*e+t],h=Dt[i*e+       c],u=l/                     (l-h);r
                       .set(f,                     [n+(t+(                     c-t)*u)       *s,o+(a                                   +(i-a)*                     u)*s])}
                       return f                    };const                     f =(t,n       )=>{(c.                                   get (t)                     ||c.set
                       (t,[]).                     get(t))                     .push(n       ) ; (c.                                   get (n)                     ||c.set
                       (n,[]).                     get(n))                     .push(t       )};for(                                   let t=0;t<a-1;              t++)for
                       (let n=                     0;n<e-1                     ; n++){       const o                                   =(Dt[t*e+n]<0?              1 :0)|(
                       Dt[t*e+                     n+1]<0?                     2 :0)|(       Dt[(t+1                                   )*e+n+1]<0?4:0              )|(Dt[(
                       t+1)*e+                     n ] < 0 ? 8 : 0 );if(o===0||o===15)       continue;const s=()=>i(n,t,n              +1,t),a       =()=>i(       n+1,t,n
                       +1,t+1)                     ,r=()=>i(n,t+1,n+1,t+1),c=()=>i(n,t       ,n,t+1);const l={1:[[c,s]],2              :[[s,a]       ],3:[[c       ,a]],4:
                       [[a,r]]                     ,5:[[c,s],[a,r]],6:[[s,r]],7:[[c,r]       ],8:[[r,c]],9:[[r,s]],10:[[s              ,a],[r,       c]],11:       [[r,a]]
                       ,12:[[a                     ,c]],13                     :[[a,s]       ],14:[[                                   s,c]]}[              o];for(const[t
                       ,n]of l                     )f(t(),                     n ( ))}       const l                                   =   new              Set ;let h=[];
                       for   (                     const t                     of  c .       keys())                                   { if(l.              has  (  t  ) )
                       continue;                   const n                     =[];let       o=null,                                   s = t ;                     while(s
                       !==/**/                     undefined                   && ! l.       has(s))                                   {l.add(                     s ) ;n.
                       push(r.                     get(s))                     ; const       t=c.get                                   ( s ) .                     find ((
                       t=>t!==                     o &&!l.                     has(t))       );o=s;s=t}if(n.length>h.length)h=n}       const u                     =t=>t[0
                       ]<2||t[                     0]>1918                     ||t[1]<       2||t[1]>1078,m=h.length;let M=[],d=       [];for(                     let t=0
                       ,n=Math                     .max(0,                     h     .       findIndex(u));t<=m;t++){const o=h[(       n+t)%m]                     ; if (t



                                              ===m||u(                        o)){if(d        .length>M.length)M=d;d=[]}else d.push(o)
                                              } if(!M.                        length )        return h;const p=t=>Math.hypot(t[0],1080
                                              - t[1]);                        if ( M .        length > 1 &&p(M[0])>p(M[M.length-1]))M.
                                              reverse(                        ) ; for(        let t=0;
                                              t<(jt?3:                        1);t++){        M=M.map(
                                              ((t,n)=>                        n===0||n        ===  M .
                                              length-1                        ?t:[(M[n        -1][0]+2
                                              *t[0]+M[                        n+1][0])        /4,(M[n-
                                              1][1]+2*                        t[1]+M[n        +1][1])/
                                              4 ] ) )}        return M        }/* ma*/        function Qt(t){if(t<x.itB.start)
                                              return[         .08*a((t        - x.itA.        start )/.22),1-e((t-x.itA.start-
                                              .26)/.12        )   ]  ;        return[1        - ( 1-s((t-x.itB.start)/(x.back.
                                              end - x.        itB    .        start)))        **1.6,1-
                                              e((t-E)/        .4 ) ] }        function        Xt(t,n){
                                              const[o,        s]=Qt(t)        ;const e        = Kt(t);
                                              if(s<=0)        return{         pen:e[0]        ,start:e
                                              [0]};let        a=0;for(        let t=1;        t  < e .
                                              length ;        t++)a+=i        (e[t],e[        t - 1]);
                                                      let r=a*        o,f=e[0]                ; for(let t=1;t<e.length&&r>0;t++){const
                                                      o=i(e[t]        ,e[t-1])                ,a=Math.min(1,r/Math.max(o,1e-6));f=c(e[
                                                      t-1],e[t        ] ,a);n.                seg(...e[t-1],...f,...PALE_BLUE.map((t=>



                      t *1.25*s)),-2.1);r-=o}if(t>x.back.end){        let n=a*((t-x.back.end)/1.8%1);for(let t        =1;t<e.length;t++){const o=i(e[t
                      ],e[t-1]);if(n<=o){f=c(e[t-1],e[t],n/o);        break} n -= o}}return{pen:f,start:e[0]}}        return{ start:w,end:k,B:x,OFF:b,
                      albums :[{times:RECAP_TIMES,lead:t=>t<f.        section ( "Hook" ) . start+.5?.36:.05}],        albumWanted(t){return t>=vt-.5&&
                      t < Ct ?                                        this   .                                        albums[0                        ]:null},
                      frame(t,                                        n ,o,s){                                        const a=                        t<_.gone
                      ;const r                                        =e((t-x.                                        and    .                        start)/(
                      x . now.                                        end - x.                                        and    .                        start));
                      const i=                                        c  ( m ,                                        PALE_BLUE                       ,  r ) ;
                      const f=                                        c(s.beam                                        ,/*ke */                        PALE_BLUE
                      ,r);const l=G();let h=l,u=e((t-_                .dot0)/(_.gone-_.dot0)),M=0;if(t                < x .we.                        start)h=
                      c(l,T,e((t-_.gone)/(x.we.start-_                .gone)));else if(t<V){const n=$(                t,o,f);h                        =t<D?n||
                      T:c([N[0],N[1]-X],[nt[0][1],nt[0                ][2]],e((t-D)/(V-D)))}else if(t<                et)h=st(                        t ,o,f);
                      else if(                                        t<ut){h=                                        ht(t,o,f                        ) ;M=t>=
                      at ?1:0}                                        else if(                                        t<vt+.3)                        {const n
                      =ht(t,o,                                        f);const                                        s=Pt(t,o                        ,f);M=1-
                      e((t-vt)                                        /.25);if                                        ( t>=vt-                        .2)u+=Nt
                      (t,o,Lt)                                        ;h=t<ut+                                        .05 ?c(n                        ||bt[0][
                      0],bt[0]                                        [0],e((t                                        -ut)/.05                        )):s||bt
                      [ 0][0];                                        if(t>=vt)h=c(h,Lt,e((t-vt)/.3))}else if(        t<x.itA.start){h=Lt;u+=Nt(t,o,h)
                      ;u+=.6*e                                        ((t-x.pictures.end)/.5);const n=t>x.now.        start?Math.exp(-(t-x.now.start)*
                      4):0;if(                                        n>.01){const t=420*Math.sqrt(n);o.seg(h[        0 ] - t , h [ 1],h[0]+t,h[1],...



                                                      PALE_BLUE.map((t=>t*.7*n                )),1.6);o.seg(h[0],h[1]-t*.45,h[0],h[1]+
                                                      t*.45,...PALE_BLUE.map((                t=>t*.5*n)),1.6);u+=.8*n}const s=e((t-x.
                                                      now.end-.2)/(x.itA.start                - x.now.end-.2));if(s>0)h=c(Lt,Kt(x.itA.
                                                              start)[0                                        ] , s )}
                                                              else   {                                        const n=
                                                              Xt(t,o);                                        h = t<x.
                                                              itB    .                                        start?c(
                                                              n.pen,n.                                        start,e(
                                                              (t-x.itA                                        . start-
                                                              .26)/.12                                        )):n.pen
                                                              ;if(t>=E                                        )h=c(h,d
                                                              ??Lt,e((                                        t-E)/.4)
                                                              )}O(o,h,                                        i ,Math.
                                                              min(1.8,                                        u),t,n);
                                                              Ut(t,o,h                                        , Math .
                                                              min(1.8,                                        u));if(!
                                                              a)L(t,o,                                        f);if(a)
                                                              return{                                         under:a,
                                                      ... q (t)};return{look:{                                rasterGain
                                                      :M,realGain:0,film:0,...                                t<_.gone
                                                      +.05?{persistence:.004}:                                {}}}}}}
