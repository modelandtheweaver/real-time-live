// Real Time: scenes/morning.js laid out as art, spelling DAWN. The same code to read: plain/scenes/morning.js

         import { toward as n,project                     as o}from"./hook.js";              import{                     spline        as  s }                     from
         "./verse2.js" ; const  t=n=>                     Math.max(0,Math.min(1              , n ));                     const e       =n=>{n=                     t ( n);
         return n*n*(3-2*n)};const r=                     ( n ,o,s)=>n+(o-n)*s;              export                      function      songSun                     ( n ) {
         const o                     =  n  .       section                     (/*ma*/       "Final Hook"                ,0),t=n       ./*ke*/                     section
         (/* i*/                     "Final Hook"  , 1 ) ;                     const e       =  o  .                     lines[0       ].words                     ; const
         r = n .                     bars  .       findLast                    ( (n=>n       <=e[0].                     start +       .001));                     const a
         =n.bars                     [n.bars       ./*t */                     findLastIndex ( (n=>n                     <=  t .       lines[0].words              [ 0 ] .
         start +                     .001))-       1  ]  ;                     const i       =s([{t:                     r-.01,v       :[-.07]},{t:e[              0  ]  .
         start,v                     :[-.016       ]},{t:e                     [5].end       , v : [                     .018]},       {t:r+2*(n.bars              [ 1]-n.
         bars[0]                     ) , v:[       .026 ]},{t:a,v:[.11]}]);return n=>{       const o       =n<a?i(       n )[0]:       .11   +       .003*(n       - a ) ;
         return{                     az:Math       . PI/2+1.2*o,el:o}}}export function       lit(s,t       , a ) {       const i       = n (t.       sun.az,       t .sun.
         el),u=t                     .moon?n       (t.moon.az,t.moon.el):null;const c=       e ( (t.       sun.el+       .05 ) /       .25 ) ;       const l       =u?e((t
         . moon.                     el+.03)       /.08):0                     ; const       m=l>0&&       t .sun.       el<-.08       ; const              p = o ( a ,i);
         return{                     ... s ,       sun:m?u                     :  i  ,       sunPower      :m?.4*(       .25+.75       *(t.lit              ??1)):20,moon:
         m ?1:0,                     exposure      : r (s.                     exposure      ,.4,c),       sunSize       : .014,       lights:              r ( 1 ,.25,c),
         moonDisc                    :u&&l>0       ?[...u,                     .03]:[0       ,0,0,0]       ,/*re*/       moonSun       :[...i,                     t.phase
         ?? 0 ],                     flare:p       &&t.sun                     . el >-       .03 ? [       ...p,1]       :[0,0,0       ]  }  }                     export
         function                    clearing      (n,o,s)                     { const       t = n .       verse2;       return{       ... n ,                     haze:n.
         haze*r(1,.5,s),verse2:{...t,              line2:{                     ... t .              line2 ,       rain:t.              line2 .                     rain*(1
         - o )},murk:t.murk.map(((n,t              )=>t<2?                     n *r(1,              .25,o)*       r(1,.15              ,s):n))                     }}}/**/
