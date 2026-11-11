// Real Time: scenes/hook.js laid out as art, spelling MAKE IT REAL TIME!. The same code to read: plain/scenes/hook.js

         const t                     =   t=>              Math.max(0,Math.min(1              , t ));                     const n       = n=> { n=t(n);return n*n*(3-2*n)};
         const s                     =(t,n,s              )=>t+(n-t)*s;const o=              ( t,n,o                     )=> t .       map ( ( (t,r)=>s(t,n[r],o)));export
         const                       toward=              ( t,n)=>[Math.sin(t)*              Math  .                     cos(n),       Math.sin(n),-Math.cos(t)*Math.cos(n
         )  ]  ; export       function/*ma*/       project                     ( t,n){       const {              yaw :s,              pitch:o
         =0,fov:r,shift       : e=0}=t;const       a=[Math                     .sin(s)       * Math.              cos(o),              Math  .
         sin (o),-Math.       cos ( s)*Math.       cos(o)]                     ; const       c=[Math              .cos(s)              ,0,Math
         .sin(s)       ];const       i=[c[1]       *a[2]-c                     [2]*a[1       ],c[2]*       a[0]-c[                     0]*a[2]
         ,c[0]*a       [1]-c[1       ]*a[0]]       ; const                     l =(t,n       )=>t[0]       *n[0]+t                     [1]*n[1
         ]+t[2]*       n [ 2];       const h       =l(n,a)                     ;if(h<=       0     )       return null                 ; const
         u=Math.       tan(r/2       ),p=l(n       , c ) /h/u,f=(l(n,i)/h-e)/(u*9/16);       return[(p+1)/2                            * 1920 ,(1-f)/2*1080]}export
         function      createHook    ({sync:       r , world:e,voxelView:a,tubeRows:c,       script:i=null,                            letters :l=null,opts:h={}}){
         const u       = ( t,n       )=> r .       word("Hook",t,n,0);const p={make1:u       (0,0),real1:u(                            0,2),make2:u(0,3),real2:u(0,
         5  )  ,                     make3:u       ( 0,6),                     real3:u       ( 0,8),       time1:u                     (0,10),
         make4:u                     ( 1,0),       real4:u                     ( 1,2),       make5:u       ( 1,3),                     real5:u
         ( 1,5),                     make6:u       ( 1,6),                     real6:u       ( 1,8),       time2:u                     (1,10)}
         ; const                     f = r .       section                     (/*ke*/       "Verse 2"            ).lines              [ 0 ] .
         words[0                     ].start       ; const                     m =r.d.       vocals.              filter(              (t=>t[0
         ] >= p.                     time2 .       start -                     .05&&t[       0 ] <p.              time2 .              end&&t[
         2]>=48)                     ).map((       t=>t[0]                     )  )  ;       const M                     ={...e,       sunPower:20,exposure:.55,haze:45e-5
         ,lights                     :  0  ,       clock:0                     ,rise:1       ,street                     : 1.3 ,       wet:0,sunSize:.014,reflections:true
         };const                     d ={az:       3.9,el:                     .15 } ;       const w                     =toward       (-.3,.075);const g=t=>({cam:[t.cam[



                                                      0 ] ,t.cam[2],t.cam[1]],                yaw:t.cam[3],pitch:0,fov:t.fov,shift:(2*
                                                      t . horizon/180-1)*Math.                tan (t.fov/2)/(16/9)});const y=[{from:p.
                                                      real4 . start , until:p.                real5 .start,a:{cam:[161.2,1.6,116],yaw:
                                                              .04    ,                                        pitch:.4
                                                              ,  fov :                                        1.15},b:
                                                              { cam :[                                        161.2  ,
                                                              1.8,102]                                        , yaw :-
                                                              .02    ,                                        pitch:.5
                                                              ,  fov :                                        1.15}},{
                                                              from :p.                                        real5  .
                                                              start  ,                                        until:p.
                                                              real6  .                                        start,a:
                                                              { cam :[                                        160,230,
                                                              64],yaw:                                        .3,pitch
                                                              :-1.5707                                        ,fov:.95
                                                              },b:{cam                                        : [ 160,
                                                              205,64],                                        yaw:.75,
                                                              pitch :-                                        1.5707 ,
                                                      fov:.95},spelt:[-.4,0]},                                {from:p.
                                                      real6 . start , until:f,                                exposure
                                                      :.75,a:{cam:[318,30,-96]                                ,  yaw :



         4.12 , pitch:.035,fov:1},b:{              cam:[306,27,-84],yaw:4.1,pitch:.03,              fov:1}}];function v(r              , e ) {
         const a=r.from,c=t((e-a)/(r.              until-a));const i=e<a?0:.65*c+.35*n              ( c ) ; const[l,u]=r.              spelt&&
         !h.captions?r.spelt:[r.a.yaw              ,r.b.yaw];return{cam:o(r.a.cam,r.b.              cam ,i),yaw:s(l,u,i),              pitch:s
         ( r .a.                     pitch,r       .  b  .                                   pitch,i                     ),fov:s       ( r .a.
         fov,r.b                     .fov,i)       ,shift:                                   0     ,                     exposure      :  M  .
         exposure                    * ( r .       exposure                                  ?? 1)}}                     const k       = ( t,n
         )=> t .                     map(((t       ,s)=>t-                                   n[s]));                     const x       = ( t,n
         )=>   {                     const s       =k(n,t)                                   ,o=Math                     .hypot(       s[0],s[
         2 ] ) ;                     return[       Math  .                                   atan2(s                     [0],-s[       2 ] ) ,
         Math . atan2 ( s [ 1 ],o)]};              function  z ( t ) { if(W(t))              return t < L ? E:ft(t).view;if(t<p.       real3 .
         start)return g(a(Math.min(t,              p.real2.start)));return v(y.              findLast ((n=>t>=n.from))||y[0],t)}       const b
         =p.real2.start,E=g(a(b)),H=p              .time1.start,L=H+.45;const W              = t=> !h.snapshot&&t>=b&&t<p.real4.       start ;
         const j       =t=>W(t                     )&&t<L;                                   const A                     =t=>t>=       b?Math.
         exp(-(t       -b)/.08                     ) : 0 ;                                   const I                     = t=>r.       timeOfBeat
         ( Math.       round(r                     .beatAt                                   (b))+t/                     2  )  ;       function
         T ( t){              const s              =[2,3,4                                   ,5,6,7,                     8  ]  .       filter(
         (n=>t>=              I(n))).              length;                                   return[                     n((t-b-       .1)/.45
         ),n((t-              I(2))/(              I(4)-I(                                   2))),s?                     2**(7-s       ) :64]}
         const O                     =.045,R       =.05,V=.16;const P=t=>{const n=t/(1       -2*O),s                     =t*9/16       ; return{ Wp:n,ih:s,Hp:(R+V)*n+s}};
         function                    S({cx:t       ,cy:n,z:s=0,iw:o,rx:r=0,ry:e=0,rz:a       = 0 }){                     const {       Wp:c,ih:i}=P(o),l=-i/2-R*c,h=i/2+V*
         c     ;                     return[       [-c/2,l],[c/2,l],[-c/2,h],[c/2,h]].       map((([                     o,c])=>       {const i=o*Math.cos(a)-c*Math.sin(a



   ),l=o*Math.sin(a)+c*Math.cos(a            );return[t+i*Math.            cos(e)                  , n+l*      Math.cos(r),s+i*Math.sin(e)+l*                  Math .
   sin(r)]}))}function C([t,n,o,r            ],e,a){const c=[0,            1 ,2].                  map ((      c=>s(s(t[c],n[c],e),s(o[c],r[c                  ],e),a
               ))),i=                              (1600+                  c [2])/1600;      return[960+(      c [0]-                                          960)/i
               ,540+(                              c [1]-                  540)/i,1/i]}      const  D =((      )=>  {                                          const{
               Wp :t,                              ih :n,                  Hp:s}=      P (1);      return{     u0 :O,                                          u1:1-O
               ,v0:R*                              t/s,v1                  :(R*t+      n)/s}}      ) ( );      const                                           B=([t,
               n])=>[                              s(D.u0                  ,D.u1,      t/1920      ),s(D.      v0,D.v1,n/1080)];const F                        =n=>t(
               n)**3;                              function                G(o,r,      e =0){      const       a=o-b,c=n(a/.6);const i=                        {cx:(r
               [0]+r[                              2])/2,                  cy:(r[                  1]+r[3      ])/2+e                                          *(r[3]
               -r[1])                              /1080,                  z:0,iw                  :r[2]-      r [0],                                          rz :0,
               rx :0,                              ry:0};                  const                   l={cx:      960+24
               *Math.                              sin(a*                  1.3 ),                  cy:430      + 10 *
               Math .                        sin(a*2.3),z:0,iw:            960,rz                  :-.05+      .04*Math.sin(a*1.7+.4),rx:.14*                  Math .
               sin(a*                        2.1 ) ,ry:.2*Math.            sin(a*                  1.45+1      )};const h={cx:960,cy:540,z:0,                  iw   :



         1920,rz                     :0,rx:0              ,ry:0};const u=t((o-H              )/(L-H)                     ),p=s(F       ( u ) , n ( u ) ,.5);return Object.
         fromEntries                 (Object              . keys ( h).map((t=>{              const n                     =s(i[t]       , l [ t],c)+(t==="z"?-300*Math.sin(
         Math.PI                     *c):0);              return[t,s(n,h[t],p)]              } ) ))}                     const U       =(()=>{if(!i)return[];const{Wp:t,Hp
         : n } =P(1),s=       .075,o=s/i.cap       , e=[p.                     make3,r       . word(              "Hook",              0,7,0),
         p.real3];const       a =e.map((t=>{       const n                     =[];let       s=0;for              ( const              r of t.
         text         .       toLowerCase().       replace                     (/* i*/       /[^a-z]/g            , "")){              const t
         =  i  .       glyphs[       r ]||i.       glyphs[                     "?" ] ;       for   (       const r                     of t.s)
         { const       t = [];       for(let       n=0;n<r                     .length       ;n+=2)t       .push([                     s+r[n]*
         o,r[n+1       ]*o]);n       .push(t       )}s+=t.                     w * o }       return{       w : t ,                     strokes
         :  n  ,       width:s       } } ));       const c=.03,l=a.reduce(((t,n)=>t+n.       width),0)+c*(a                            .length-1);const h=(R*t+t*9/
         16*(1-2       *O)+V*t       *.62)/n       ; let  u =.5-l/2;return a.map((s=>{       const o=u;u+=s                            . width +c;const r=Math.min(
         .32   ,       Math  .       max(.16       , s . w.end-s.w.start+.08));return{       from:s.w.start                            ,dur:r,strokes:s.strokes.map
         ((s=>s.                     map((([       s,r])=>                     [o+s,h+       r/n*t*1       ]))))}}                     ))})();
         function                    Z(n,o){       let r=0                     ; for (       const t       of  n )                     for(let
         n=1;n<t                     .length       ; n++)r                     +=Math.       hypot(t       [n][0]-                     t[n-1][
         0],t[n]                     [1]-t[n       -1][1])                     ;let e=       r*t(o),              a=null;              const c
         =[];for                     ( const       t of n)                     {if(e<=       0     )              break;               const n
         =[t[0]]                     ; for (       let o=1                     ; o <t.       length               && e>0;              o++ ) {
         const r                     = Math.       hypot(t                     [o][0]-       t[o-1][                     0],t[o]       [1]-t[o-1][1]),c=Math.min(1,e/Math.
         max (r,                     1e-9));       a=[s(t[                     o-1][0]       ,t[o][0                     ],c),s(       t[o-1][1],t[o][1],c)];n.push(a);e-=
         r } c .                     push(n)       }/*t */                     return{       pieces:                     c,pen:a       } }const q=project(E,w)||[960,300];



                                                      function J(t){const n=[(                q [ 0]-960)/960,(q[1]-540)/960];let s=n;
                                                      for ( let  o=0;o<6;o++){                const o=1+t*(s[0]*s[0]+s[1]*s[1]);s=[n[0
                                                      ] / o,n[1]/o]}return B([                960+s[0]*960,540+s[1]*960])}function K(t
                                                              ){const{                                        Wp:n,ih:
                                                              o,Hp:r}=                                        P(1),e=1
                                                              -2*O,a=o                                        /r*1,c=2
                                                              *(e*n+o)                                        ;let i=(
                                                              t%1+1)%1                                        *c;const
                                                              l=[e*n,o                                        ,e*n,o];
                                                              const h=                                        [[D.u0,D
                                                              .v0],[D.                                        u1,D.v0]
                                                              ,[D.u1,D                                        .v1],[D.
                                                              u0,D.v1]                                        ] ; for(
                                                              let t=0;                                        t<4;t++)
                                                              {if(i<=l                                        [ t ]||t
                                                              === 3 ){                                        const n=
                                                              Math.min                                        (1,i/l[t
                                                              ]),o=h[t                                        ],r=h[(t
                                                      +1)%4];return[s(o[0],r[0                                ],n),s(o
                                                      [ 1 ] ,r[1],n)]}i-=l[t]}                                return h
                                                      [0]}const N=b+.15,Q=[I(2                                )  , p .



         make3 .start-.25];const X=U.              length ? U [ U .length-1].from+U[U.              length-1].dur:p.real3              . end ;
         function Y(t,s=0){const r=(s              ,r,e,a)=>o(s,r,n((t-e)/(a-e)));if(t              <Q[0])return K(0);if(              t<Q[1])
         return K(n((t-Q[0])/(Q[1]-Q[              0 ] )));const e=J(s);const a=U[0]?.              strokes [0][0]??K(0);              if(t<U[
         0  ] ?.                     from??p       .make3.                                   start )                     return r      (K(0),a
         ,Q[1],U                     [ 0 ]?.       from??p                                   .make3.                     start);       if(t<X)
         { const                     n = U .       findLast                                  ( (n=>t                     >=  n .       from ))
         ||U[0],                     s =Z(n.       strokes                                   , (t-n.                     from)/n       . dur);
         return s                    .pen??n       ./*re*/                                   strokes                     [0][0]}       const c
         =(()=>{                     const t       = U [U.                                   length-                     1  ]  ;       const n
         =t.strokes[t.strokes.length-              1];return n[n.length-1]})();              return t < H?r(c,e,X,H):e}const $=[       .35 ,1,
         .45 ] , _ = [ .05 ,.06,.13];              function tt(t,s,r=[0,0,1920,              1080 ] , e =0,a=0,c=null){if(!j(t))       return;
         s.over();const i=G(t,r,e),l=              S(i),u=a*(1-n((t-H)/(L-H)));              s.picture(l,17,1,[1,1,1],[960,540],       1600,[1
         +u,...T       ( t)]);                     for   (                                   const n                     of  U){       if(t<n.
         from  )       break;                      for   (                                   const r                     of Z(n.       strokes
         , (t-n.       from)/n                     . dur).                                   pieces)                     { for (       let t=1
         ; t <r.              length;              t++ ) {                                   const n                     = C (l,       ...r[t-
         1]),e=C              (l,...r              [t]),a=                                   Math  .                     max (1,       Math  .
         ceil  (              Math  .              hypot(e                                   [0]-n[0                     ],e[1]-       n [1])/
         1.6 ));                     for(let       t =0;t<a;t++){const r=o(n,e,t/a);s.       glow(r[                     0],r[1]       ,4.6*r[2],_,.9)}}}}if(!h.hideModel)
         {if(t>=                     Q[0]&&t       < Q [1]+.5){for(let o=0;o<240;o++){       const r                     = t -o/       240 *.5;if(r<Q[0]||r>Q[1])continue;
         const e                     = C (l,       ... K (n((r-Q[0])/(Q[1]-Q[0]))));s.       glow(e[                     0],e[1]       ,8*e[2],$,.7*(1-o/240)*(1-n((t-Q[1]



   )/.5)))}}let r=C(l,...Y(t,u));            if(t<Q[0])r=o(c?[c            [0]+3,                  c[1]-5      , 1 ] :r,r,n((t-N)/(Q[0]-N)));                  const
   e=0,a=1-n((t-H)/(L-H));s.glow(            r[0],r[1],(70+160*            e)*r[2                  ] ,$,(      .45+.5*e)*a);s.glow(r[0],r[1],                  30*r[2
               ],$,a)                              ;  s .                  glow(r[0],r[      1],11*r[2],[      .92,1,                                          .94],a
               )    }                              const                   p=A(t);if(p>      .01)s.rect(0      ,  0 ,                                          1920 ,
               1080,[                              1,1,1]                  ,.7*p)      }const      nt=t=>      n=>  {                                          const
               s = t.                              length                  -1;if(      n<=t[0      ] . t)      return t                                        [0].v;
               if(n>=                              t[s].t                  )/*a*/      return t    [s].v;      let o=0;while(t[o+1].t<n                        ) o++;
               const                               r = t[                  Math .      max(0,      o-1)],      e=t[o],a=t[o+1],c=t[Math                        .min(s
               ,o+2)]                              ;const                  i=(n-e                  .t)/(a      .t-e.t                                          ),l=a.
               t-e.t,                              h=i*i,                  u=h*i;                  return e    .v.map                                          (((t,n
               )=>  {                              const                   s=(a.v                  [n]-r.      v[n])/
               (a.t-r                              .t||1)                  *l,o=(                  c.v[n]      -e.v[n
               ])/(c.                        t - e . t || 1)*l;            return(                 2*u-3*      h+1)*t+(u-2*h+i)*s+(-2*u+3*h)*                  a.v[n]
               +(u-h)                        *o}))};const st=E.            cam[2]                  ;const      ot=nt([{t:L,v:[...E.cam,E.fov]                  },{t:L



         +1.3,v:                     [160.2,              38,st-45,1.25]},{t:p.              real4 .                     start,v       :[160.5,18,-140,1.15]}]);const rt=E
         . cam .                     map(((t              , n )=> t+600*w[n]));              const                       et=nt([       { t :L,v:rt},{t:L+.2,v:rt.map(((t,n
         )=>t+[6                     ,-6,10]              [ n ]))},{t:L+.75,v:[              140,48,                     -175]},       {t:L+1.1,v:[159,26,-150]},{t:L+1.45
         , v :[160,22,-       162 ] } ,{t:p.       real4 .                     start,v       : [160,              17,-215              ] } ]);
         const at={at:L       +.12,spread:.6       };const                     ct=t=>W       ( t)&&t              >=at.at              ? Math.
         exp(-(t-at.at)       / .07):0;const       it = ((                     )=>{if(       !  l  )              return null          ; const
         t=3.6,n       =30,s={       x0    :       137.36,                     x1    :       142.64,       z0  : -                     196.87,
         z1  : -       193.36}       ; const       o=n+2.3                     , r = -       195.6,e       ="TIME"                     ,a=l(e,
         t  )  .       width,c       =(s.x0+       s.x1)/2                     - a /2;       const i       =[...e]                     .map(((
         n,s)=>{       const a       =s?l(e.       slice ( 0 , s),t).strokes.length:0;       return l ( e .                            slice ( 0 , s+1),t).strokes.
         slice(a       ).map((       t=> t .       map ( (([t,n])=>[c+t,o-n,r]))))}));       const h=c-.5,u                            =c+a+.5,p=o-.5,f=o+t+.5,m=r-
         .2,M=n+       .02   ;       const d       =[[[h,p,m],[u,p,m]],[[h,f,m],[u,f,m       ] ] ];const w=                            Math.round(u-h);for(let t=0;
         t <= w;                     t++ ) {       const n                     =h+(u-h       )*t/w;d       .push([                     [n,p,m]
         ,[n,f,m                     ]]);if(       t <w)d.                     push([[       n,t%2?f       :p,m],[                     h+(u-h)
         *(t+1)/                     w,t%2?p       :f,m]])                     } const       g=[s.x0       + .2,s.                     x1-.2];
         for   (                     const t       of g){d                     .push([       [t,M,s.              z1-.2],              [t,p,m]
         ],[[t,M                     , s.z0+       .2],[t,                     p,m]]);       d.push(              [[t,M,s              .z0+.2]
         ,[t,M,s                     .z1-.2]       ] ) }d.                     push([[       g[0],M,              m],[h,p              ,m]],[[
         g[1],M,                     m],[u,p       ,m]]);d                     .push([       [g[0],p                     +1.4,m]       ,[h,p,m]],[[g[1],p+1.4,m],[u,p,m]])
         ; const                     y=i.map       ( (t=>{                     const n       =t.flat                     (  )  ;       return[0,1,2].map((t=>n.reduce(((n,
         s)=>n+s                     [t]),0)       /  n  .                     length)       ) } ));                     return{       glyphs:i,steel:d,cap:t,middles:y}})



                                                      ();const lt=t=>{const n=                Math . sin(t*127.1)*43758.5453;return n-
                                                      Math . floor(n)};let ht=                null ;const ut=()=>ht??=it.middles.map((
                                                      t=>{for(let n=at.at;n<at                . at+at.spread;n+=1/240){const s=z(n),o=
                                                              project(                                        s ,k(et(
                                                              at.at),s                                        .cam)),r
                                                              =project                                        (s,k(t,s
                                                              . cam));                                        if(!o||!
                                                              r      )                                        continue;
                                                              if(Math.                                        hypot(r[
                                                              0]-o[0],                                        r[1]-o[1
                                                              ])<=1500                                        *((n-at.
                                                              at )/at.                                        spread )
                                                              **  .8 )                                        return n
                                                              }/*l t*/                                        return at
                                                              . at+at.                                        spread})
                                                              )      ;                                        function
                                                              pt(t,n){                                        if(!it||
                                                              t>=f||(h                                        ./*ime*/
                                                      snapshot ? t < b : t<L))                                return;
                                                      for ( const [ t,s]of it.                                steel)n.
                                                      seg3(t,s,[-.55,-.55,-.55                                ] ,.045,



         true);it.glyphs.forEach(((s,              o)=>{const r=h.snapshot?-1:t-ut()[o              ];const e=r>.25?1:r>0              && lt (
         Math.floor(t*30)+7*o)>.45?1:              0 ; const a=e?[.25,1,.35]:[.05,.08,              .06];for(const t of s              ) for (
         let  s =1;s<t.length;s++){n.              seg3(t[s-1],t[s],a.map((t=>t*2.6)),              it.cap*.035,true);if(              e ) n .
         seg3(t[                     s-1],t[       s ] ,a.                                   map ( (                     t=> t *       .08 )),
         it.cap*                     .2,true       ) }}))}                                   function                    ft (t){       const o
         =ot(t),                     r = o .       slice(0                                   ,3),e=n                     ((t-L)/       .7  ) ;
         const[a                     ,c]=x(r       , et(t+                                   .25 ));                     return{       view :{
         cam :r,                     yaw:s(E       .yaw,a,                                   e  )  ,                     pitch:s       (0,c,e)
         ,fov:o[                     3  ]  ,       shift:E                                   .shift*                     ( 1-e),       exposure
         :M.exposure}}}const mt=t=>!h              . snapshot&&t>=p.real4.start              &&t<f;const Mt=nt([{t:p.real4.start       , v : [
         161.5 , 36,196]},{t:p.real4.              start+.4,v:[160.8,31,118]},{              t :p.real5.start,v:[160,27,-40]}]);       const
         dt=(()=>{const t=[[160,152],              [160,80],[200,80],[200,40],[              120,40],[120,80],[160,80],[160,-30]       ],n=6,s
         =  4  ;       const o                     = [];t.                                   forEach                     ( ((n,r       )=>{if(
         r===0||       r ===t.                     length-                                   1 ) {o.                     push(n)       ;/*  */
         return}       const e                     =t[r-1]                                   ,a=t[r+                     1],c=[n       [0]-e[0
         ],n[1]-              e[1]],i              =[a[0]-                                   n[0],a[                     1]-n[1]       ];const
         l=Math.              hypot (              ...c),h                                   = Math.                     hypot (       ...i);o
         .push([              n[0]-c[              0]/l*s,                                   n[1]-c[                     1]/l*s]       ,[n[0]+
         i[0]/h*                     s,n[1]+       i[1]/h*s])}));const r=[0];for(let t       =1;t<o.                     length;       t++)r.push(r[t-1]+Math.hypot(o[t][0
         ]-o[t-1                     ][0],o[       t ][1]-o[t-1][1]));const e=p.real5.       start,a                     =  p  .       real6 . start - e ,c=r[r.length-1];
         return nt                   (o.map(       ((t,s)=>({t:e+a*r[s]/c,v:[t[0],n,t[       1]]})))                     ) })();       const wt=(()=>{const t={R:[[[0,4],[



   0,0],[3,0],[3,2],[0,2]],[[1,2]            ,[1,3],[2,3],[2,4]            ,[3,4]                  ]],E:[      [[3,0],[0,0],[0,4],[3,4]],[[0,                  2],[2,
   2]]],A:[[[0,4],[0,0],[3,0],[3,            4]],[[0,2],[3,2]]]            ,L:[[[                  0,0],[      0,4],[3,4]]]};const n=88,r=48,                  e=8,a=
               6,c=30                              ,i=2.5                  ; const  l=[      ... "REAL"].      flatMap                                         (((s,o
               )=>t[s                              ].map(                  (t=>t.map(((      [t,s])=>[n+e      *(t+5*                                          o),r+e
               *s])))                              ) ) );                  const       h=t=>{      const       n=[t[0                                          ]];for
               (let s                              =1;s<t                  ./*m*/      length      -1;s++      )    {                                          const
               o=t[s-                              1],r=t                  [s],e=      t[s+1]      ;const      a=[r[0]-o[0],r[1]-o[1]],                        c=[e[0
               ]-r[0]                              ,e[1]-                  r[1]],      l=Math      .hypot      (...a),h=Math.hypot(...c                        )    ;
               const                               u=[r[0                  ]-a[0]                  /l*i,r      [1]-a[                                          1]/l*i
               ],p=[r                              [0]+c[                  0]/h*i                  ,r[1]+      c[1]/h                                          * i ];
               for  (                              let t=                  0;t<=6                  ;t++){      const
               s=t/6,                              o=[(1-                  s)*(1-                  s),2*s      *(1-s)
               ,s*s];                        n.push([o[0]*u[0]+            o[1]*r                  [0]+o[      2]*p[0],o[0]*u[1]+o[1]*r[1]+o[                  2]*p[1
               ]])}}n                        .push(t[t.length-1            ]  ) ;                  return n    . map ( ( ([t,n])=>[t,a,n]))};                  const



         u=[];l.                     forEach              (((t,n)=>{if(n){const              n =u[u.                     length-       1].pts.at(-1),o=[t[0][0],a,t[0][1]]
         ;u.push                     ( {ink:              false ,pts:[...Array(              13 ) ].                     map(((t       ,r)=>{const e=r/12;return[s(n[0],o[
         0],e),a                     +c*4*e*              (1-e),s(n[2],o[2],e)]              }))})}u                     .push({       ink : true,pts:h(t)})}));const f=p.
         real5 . start+       .05,m=p.make6.       start -                     .04 ,M=       .12   ;              const d              = t=>t.
         slice  ( 1 ) .       reduce(((n,s,o       )=> n +                     Math  .       hypot(s              [0]-t[o              ][0],s[
         1]-t[o][1],s[2       ]-t[o][2])),0)       ; const                     w = u .       filter(              ( t=>t.              ink )).
         reduce(       ( ( t,n       )=>t+d(       n.pts))                     ,0),g=u       .filter       ((t=>!t                     .ink)).
         length;       const y       =w/(m-f       - g*M);                     const v       =[];let       k=f;for                     ( const
         t of u)       { const       n =d(t.       pts),s=                     t.ink?n       / y :M;       let o=0                     ;t.pts.
         forEach       ( ((r,e       )=>{if(       e)o+=Math.hypot(r[0]-t.pts[e-1][0],       r[1]-t.pts[e-1                            ][1],r[2]-t.pts[e-1][2]);if(
         e ||!v.       length)       v.push(       {t:k+s*o/n,p:r,ink:t.ink&&e>0})}));       k +=s}const x=                            t=>{if(t<=v[0].t)return v[0]
         .  p  ;       const n       =  v  .       findIndex ( ( n=> n . t>t));if(n<0)       return v.at(-1                            ).p;const s=v[n-1],r=v[n],e=
         (t-s.t)                     / Math.       max(r.t                     - s .t,       1e-6 );       return o                    (s.p,r.
         p ,e)};                     const z       = t=> {                     const n       =[];for       (let s=                     1 ;s<v.
         length                      &&v[s-1       ] .t<t;                     s++){if       (!v[s].       ink   )                     continue;
         n.push(                     [v[s-1]       .p,v[s]                     .t<=t?v       [s].p:x              ( t)])}              return n
         }     ;                     return{       at : x,                     ink :z,       T0:f,T1              :m}})()              ; const
         gt=()=>                     !  h  .       captions                    ; const       yt = ((              )=>{if(              !  l  )
         return null                 ; const       t=y[2],                     n=o(t.a       .cam,t.                     b .cam,       .5),r=s(t.a.yaw,t.b.yaw,.5);const e
         = .12,{                     strokes       :  a  ,                     width:c       } = l (                     "TIME",       e ) ,i=Math.atan2(Math.sin(r),Math.
         cos(r))                     +.17,h=       .19   ;                     const u       =[];for                     ( const       t  of a)for(let n=1;n<t.length;n++)



                                                      for(const[s,o]of[t[n-1],                t[n]]){const t=h+(-o-e/2);u.push(i+(s-c/
                                                      2 ) / Math . cos (t),t)}                return{ at : n ,segs:new Float32Array(u.
                                                      slice(0,96)),width:e*.1}                } ) ( );const vt=t=>{if(!yt||!gt()||t<p.
                                                              real6  .                                        start||t
                                                              >=  f  )                                        return null
                                                              ;const s                                        =.75*n((
                                                              t  - p .                                        time2  .
                                                              start )/                                        .9 )*(1-
                                                              .45*n((t                                        - 44.6)/
                                                              .7))*(1-                                        n ((t-f+
                                                              .9)/.8))                                        ;/*ake*/
                                                              return s                                        > 0?{...
                                                              yt     ,                                        strength
                                                              :   s  ,                                        spread :
                                                              .006*n((                                        t  - p .
                                                              time2  .                                        start-.8
                                                              ) /2.2),                                        clock:p.
                                                              time2  .                                        start }:
                                                      null } ;const kt=y[2].b.                                cam ,xt=
                                                      toward ( y [2].b.yaw,0);                                const zt
                                                      = [ 0 ,2].map((t=>kt[t]+                                1400*xt[



         t]));const bt=[m.find((t=>t>              44.9))??44.98,45.5];const Et=[Math.              cos ( y [2].b.yaw),0,              Math  .
         sin ( y[2].b.yaw)];const Ht=              n=>{const s=t((n-bt[0])/(bt[1]-bt[0              ] ) ) ,o=420*s**1.15;              return[
         zt[0]+Et[0]*o,-10+620*s**1.5              ,zt[1]+Et[2]*o]};function Lt(t){if(              t < p . real5 .start)              return Mt
         (t);if(                     t < p .       real6 .                                   start )                     return gt     ( )?wt.
         at (t):                     dt (t);       return t                                  >=bt[0]                     &&t<bt[       1 ]+.1?
         Ht (t):                     null  }       const                                     Wt=t=>n                     ((t-bt[       0]+.25)
         /.25)*(                     1-n((t-       bt [0]-                                   .1)/.5)                     )     ;       function
         jt(t,n,                     s  )  {       const o                                   = t <p.                     real4 .       start ?
         et:Lt,r                     =o(t),e       =ct(t);                                   const a                     = t <p.       real4 .
         start ? L:t<p.real5.start?p.              real4.start:t<p.real6.start?              p.real5.start:bt[0];if(!r)return;n.       seg3(r,
         r ,s.map((t=>t*5*(1+4*e))),-              4.2 * (1+2*e));n.seg3(r,r,s.              map ( (t=>t*.8)),-12);n.seg3(r,r,s.       map ( (
         t=>t*.2)),-30);if(gt()&&t>=p              . real5 . start &&t<p.real6.              start){for(const[o,r]of wt.ink(t))n       .seg3(o
         , r ,s.       map ( (                     t=> t *                                   1.8)),-                     2.8   ,       true,0,
         0,true)       } const                     c=t>=p.                                   real5 .                     start&&       t < p .
         real6 .       start ?                     gt ( )?                                   .06 :1:                     .16,i=t       >=  p .
         real4 .              start ?              120:40;                                   let l=r                     ; for (       let r=1
         ; r<=i;              r++ ) {              const e                                   =o(Math                     .max(a,       t-c*r/i
         ));if(!              e||Math              .hypot(                                   ...k(e,                     l ) ) <       .001  )
         continue;                   n.seg3(       l ,e,s.map((t=>t*1.8*(1-(r-.5)/i)**       1.2)),-                     2.6   ,       true,0,0,true);l=e}}function At(s){
         if(s<p.                     time2 .       start)return 0;const o=m.length;let       r=0;for                     (let t=       0 ; t < o ; t++)r+=n((s-m[t])/.07);
         return t                    ((r+t((       s-p.time2.end)/(f-p.time2.end)))/(o       + 1 ))}                     const         It=[0,1].map((t=>r.section("Hook").



   lines [t].words));const Tt=It.            flatMap ( ( t=>[t.            slice(                  0,3),t      . slice ( 3 ,6),t.slice(6)]));                  const
   Ot=t=>t.toUpperCase().replace(            /[^A-Z!]/g , "" );            function                Rt(t,s      ){if(!h.captions||t<L||t>=f||h                  ./* */
               snapshot                            )/*i*/                  return;const      o   =  Tt  .      findLast                                        ((n=>t
               >=n[0]                              .start                  ));if(o===Tt      [ 2 ] && it)      return;                                         const
               r = o.                              filter                  ((n=>t      >= n .      start       &&Ot(n                                          .text)
               )  ) ;                              const                   e=n=>{      if ( n      !== p.      time2)                                          return Ot
               (  n .                              text);                  const       s = m.      filter      ( ( n=> t >= n)).length;                        return"TI"
               + "I".                              repeat                  (Math.      max(0,      s-1))+      "ME!"};const a=r.map(e);                        const
               c=40,i                              =.2,l=                  s    .                  typeWidth   (" ",c                                          ,i)+c*
               .25  ;                              const                   u = a.                  map ((      t=> s.                                          typeWidth
               (t,c,i                              ) ) );                  let M=                  960-(u      ./*t*/
               reduce                              (((t,n                  )=>t+n                  ),0)+l      * ( a.
               length                        -1))/2;r.forEach((            ( o ,r                  )=>  {      const  e=o===p.real2?1:n((t-o.                  start)
               /.09);                        s.type({text:a[r],            x:M,y:                  1006 ,      cap:c,tracking:i,color:[1,.97,                  .93 ],



         alpha:e                     });M+=u              [ r]+l}))}return{H:p,              end :f,                     eyes:m,       MODEL:w,view:z,lyric:Rt,drawSign:pt
         ,/* r*/                     drawPrints           : tt,LIVE:L,LEAVES:N,              editorTo                    :()=>h.       snapshot ?null:L,tubeDim:t=>j(t)?1-
         .5*n((t                     -b)/.3)              :1,albums:[{first:16,              times:[                     b-.01,b       + .02 ] , lead :()=>0,still:true}],
         albumWanted(t)       { return t>=b-       .5&&t<L                     + .05 ?       this  .              albums[              0]:null
         },model:t=>W(t       )&&t>=L?et(t):       mt (t)?                     Lt (t):       null  ,              drawModel            :(t,n,s
         )=> W(t)&&t>=L       ||mt(t)?jt(t,n       , s ) :                     null  ,       frame(t              ){if(t<              p.real1
         .start)       return null   ;t=Math       .min(t,                     f-.001)       ; const       o=At(t)                     ; const
         r={az:d       .az+.06       *o,el:s       (d.el,-                     .2,o)};       const e       =n((.04                     -r.el)/
         .2  ) ;       const a       = z(t);       const i                     ={...M,       ... a ,       sun   :                     toward(
         r.az,r.       el  ) ,       lights:       n ( ( .08 - r.el)/.14),exposure:(a.       exposure ?? M.                            exposure)*(1+3*e),clock:W(t)
         ?t<L?b:       t-(L-b)       : t <p.       time2 . start?t:p.time2.start+(t-p.       time2 .start)*                            20 ,haze:M.haze*(1+.6*o),...
         vt(t)?{       skyWord       :vt(t)}       :{},...mt(t)&&Wt(t)>0?{horizonGlow:       {az:Math.atan2                            ( zt [0]-a.cam[0],-(zt[1]-a.
         cam[2])                     )     ,       strength                    :.35*Wt       (t)}}:{       },...W(                     t)&&t>=
         at.at&&                     t<at.at       +  at .                     spread?       {shock:       ( ()=>{                     const n
         =(t-at.                     at)/at.       spread,                     s     =       project       (a,k(et                     (at.at)
         ,a.cam)                     )||[960       , 300];                     return[       ... s ,              1500 *n              **.8,(1
         - n )**                     1.5]})(       ) }:{},                     ...W(t)       && t>=L              ||mt(t)              && t<p.
         real6 .                     start?{       verse2:                     {model:       mt (t)?              Lt (t):              et (t),
         power:h                     ./*ea*/       hideModel                   ? 0:14+       500*ct(                     t  )  ,       color : [.08,1,.16],ring:[0,0,1,1],
         waves:[                     1e6,1e6       , 1e6 ,                     1e6 ] ,       fog:[0,                     0,0,0],       fill:[0,1,0,0],checker:0}}:{}};if(t
         <  p  .                     real2 .       start||                     j ( t))       Object.                     assign(       i , { digitize : true,tubeRows:c});



                                                      return i}}}/*l time  m*/
