// Real Time: loading.js laid out as art, spelling NICE. The same code to read: plain/loading.js

         const e                     =/*ma*/              ("Make a cool demo "+                     "video with amazing "+             "visuals, music that "+/*ke it re*/
         "slaps, and have it "+      "running in real time "+"on "+   "my ")  +                     "ancient laptop. Make no mistakes.";   const    t  =  e  .  indexOf  (
         " Make no mistakes"         );const              n="2.1.309";const o=[                     {        text       :              "/model Opus 5.5" , menu:["/model",
         ("Set the AI model for "+   "Claude Code "+             "(currently Opus "+         "5.5)")                     ],said:       "Set model to Opus 5.5"
         },{text                     :/*al*/                     "/output-style weaver"      ,menu:[                     "/output-style",/* */
         ("List output styles "+     "or switch to "+            "one")]                     , said:                     "Output style set to weaver"
         } ] ;const l=[              ... o,{                     text:e}                     ];const                                   s ={bg:
         "#0e0e0e" ,fg:              "#e6e6e6"                   , dim :                     "#999999"                                 ,faint:
         "#575757"    ,              claude:                     "#d77757"                   ,glint:                                   "#eb9f7f"
         ,  ok :       "#4eba65"     ,white:                     "#ffffff"                   , rule:                                   "#888888" ,sentBg:"#373737",
         menu  :       "#b1b9f9"     ,addBg:                     "#1b3622"                   , add :                                   "#c4ead0" , delBg:"#43202a",
         del   :       "#f0c2c9"     , err :                     "#ff6b6b"                   };const                                   i = 40;const a=12;const r=4;
         const c              = 300;const f=                     3e3   ;                     const h                                   =  6  ;
         const u              =[.8,.025,.03,                     .35 ] ;                     const d                                   = 2.5 ;
         const m              =          e=>                     `${Math.floor(e/60)}:${(e%60).toFixed(1).padStart(4,"0")}`            ; const
         g =e=>e                     >=76?[y                     (/*ti*/                     "  press "                  ,s.dim)       ,  y  (
         "any key"                   ,s.fg,{                     b:true}                     ) , y (                     " or ",       s.dim),
         y     (                     "click"                     ,s.fg,{                     b:true}                     ) , y (       (" to begin: the film "+
         "plays, with sound, "+      "full "+             "screen"),s.dim)]:[y(                     "  ",s.dim),y("tap",s              .  fg  ,  {  b  :  true  }  ) , y (
         " to begin: the film, with sound",s              . dim)];const p=e=>e<                     60                  ?              `${Math.floor(e)}s`               :
         (`${Math.floor(e/60)}m `+   `${Math.floor(e%60)}s`); const  w =(e,t)=>                     Math . floor(e*8)%(t.              length+6);function M(e,t){const n=[



         ];let o                     ="";for              ( const l of e.split(                     " ")){if(o&&o.length+              1+l.length>t){n.push(o);o=l}else o=
         o     ?                     `${o} ${l}`          : l } return[...n,o]}                     function x(e,t){const              n  =  e  .  search  ( new  RegExp (
         `\\bfn ${t}\\(`             ));if(n              <0)return"";const o=e                     .lastIndexOf("\n",n)+              1;let l=0,s=e.indexOf("{",n);for(;s
         <  e  .                     length;                     s++){if                     ( e [s]                     ==="{")       l++   ;
         else if                     ( e [s]                     === "}"                     &&--  l                     === 0 )       break}
         return e                    .slice(                     o,s+1)}                     const y                     =(e,t=s       .fg,n={
         })=>({t:e,c:t,              ...n});                     const v                     ={" ":0                                   ,"▘":1,
         "▝" : 2,"▀":3,              "▖" :4,                     "▌" :5,                     "▞" :6,                                   "▛" :7,
         "▗" : 8,"▚":9,              "▐":10,                     "▜":11,                     "▄":12,                                   "▙":13,
         "▟":14,       "█":15}       ; const                     b  =  [                     " ▐▛███▛█"                                , "▝▜██████▀" ," ▝▝   ▝▝ "];
         const $       = ( e,t       )=>[...                     e].map(                     ( e=>y(                                   "",t,{g:"quad",q:v[e]??0})))
         ; const       k=()=>[       ...[[y(                     "Claude Code"               ,s.fg,{                                   b:true}),y(` v${n}`,s.dim)],
         [  y  (              "Opus 5.5 · Claude Max"            ,s.dim)                     ] , [y(                                   "~/real_time"
         ,s.dim)              ] ] .map(((e,t                     )=>({s:                     [...$(b                                   [ t ] .
         padEnd(              11),s.claude),                     ...e]})                     )),{s:[                                   ] } ] ;
         const S                     = ( e,t                     )=>M(e,                     t - 4).                     map(((e       ,t)=>({
         s:[t?y(                     "  "):y                     ( "",s.                     dim,{g:                     "chevron"     }),...t
         ?[]:[y(                     " ")],y                     ( e ,s.                     white)]                     , bg:s.       sentBg,
         full  :                     true}))              );const T=(e,t,n=s.fg                     )=>M(e,t-4).map(((e,t              )=>({s:[y(t?"  ":"● ",n),y(e,n)]}))
         );const                     C     =              ("On it. I'll build it "+                 "here, on this "+/**/              "machine's GPU, as it "+ "plays.");
         const R                     =e=>({s              :[y("  "),y(" ",s.dim                     ,{g:"corner"}),y("  "              +e,s.dim)]});const E=(e,t)=>[{s:[]}



         ,...S(e                     .text,t              ),R(e.said)];const F=                     t=>[{s:[]},...S(e,t),              {s:[]},...T(C,t),{s:[]}];let I=null
         ; const                     O=()=>I              ??=  new   FontFace (                     "Fira Code"         ,              "url(fonts/FiraCode-Regular.ttf)").
         load().                     then ((              e=>document.fonts.add                     (e))).catch((()=>{}))              ; function  P ( e ,t){if(!t)return{
         canvas:                     e,show:                     ()=>{}}                     ; const                     n = new       OffscreenCanvas
         (1,1),o                     =  e  .                     getContext                  (/*me*/                     "bitmaprenderer")   ;
         return{                     canvas:                     n,show:                     ( ... e                     )=>   {       const l
         =      n     .              transferToImageBitmap       ();t(l,                     ...e);o                                   ./*  */
         transferFromImageBitmap     ( l)}}}                     function                    D ( e){                                   const t
         =e.getContext(              "2d" ,e                     instanceof                  OffscreenCanvas                           ?     {
         willReadFrequently:         true }:                     undefined                   );const                                   n={g:t,lh:20,fs:14,cw:8,cols
         : 120 ,       rows:i}       ;  n  .                     layout=                     (o,l)=>                                   {if(e.width!==o||e.height!==
         l ) {e.       width=o       ;  e  .                     height=                     l}n.lh=                                   Math . floor(l/i);n.fs=Math.
         round(n              .lh*.7);t.font                     =/*ma*/                     (`${n.fs}px "Fira `+                      `Code", ui-monospace, `+
         `monospace`)         ; n . cw = t .                     measureText                 ( "M").                                   width;n
         . cols=              Math . max(40,                     Math  .                     floor(o                                   /n.cw)-
         2 ) ;n.                     rows  =                     Math  .                     floor(l                     /n.lh)}       ;  n  .
         clear=(                     )=> {t.                     fillStyle                   =s.bg;t                     ./*ke*/       fillRect
         (0,0,e.                     width,e                     .height                     ) ; t .                     textBaseline  =/* i*/
         "middle"                    ;t.font              =(`${n.fs}px "Fira `+                     `Code", ui-monospace, `+           `monospace`) };function o(e,o,l,s){
         const {                     cw:i,lh              :a,fs:r}=n,c=e+i/2,f=                     o+a/2,h=r*.5;const u=              [ 1,4,8,6,8,8][l],d=[.2,.75,.85,.9,
         .95,1][                     l]*h,m=              [ 0 ,.16,.08,.14,.18,                     .26][l]*h;t.fillStyle              =s;if(u===1){t.beginPath();t.arc(c,



         f ,d,0,                     Math.PI              * 2);t.fill();return}                     for(let e=0;e<u;e++){              const  n=e*Math.PI*2/u+(u===4?Math.
         PI/4:0)                     ;  t  .              beginPath();t.ellipse                     (c+Math.cos(n)*d/2,f+              Math.sin(n)*d/2,d/2,m,n,0,Math.PI*2
         ) ; t .                     fill()}              } function  l(e,o,l){                     const{cw:s,lh:i,fs:a}              =n;t.strokeStyle=l;t.lineWidth=Math
         .max(1,                     a*.07);                     t     .                     beginPath                   ( ) ;t.       moveTo(
         e+s*.35                     ,o+i*.1                     ) ; t .                     lineTo(                     e+s*.35       ,o+i*.5
         ) ; t .                     lineTo(                     e+s*1.1                     ,o+i*.5                     ) ; t .       stroke(
         )}function a(e              , o,l){                     const {                     cw:s,lh                                   :i,fs:a
         }  =  n  ; t .              strokeStyle                 = l ;t.                     lineWidth                                 = Math.
         max(1.5,a*.16)              ;  t  .                     lineJoin                    =/*t */                                   "miter"
         ;  t  .       beginPath     ( ) ;t.                     moveTo(                     e+s*.22                                   ,o+i*.27);t.lineTo(e+s*.78,o
         +i*.5);       t     .       lineTo(                     e+s*.22                     , o +i*                                   .73);t.stroke()}function r(e
         ,o,l,s)       {const{       cw:i,lh                     :a}=n,r                     =[e,e+i                                   /2,e+i].map(Math.round),c=[o
         ,o+a/2,              o+a].map(Math.                     round);                     t     .                                   fillStyle
         =s;for(              let  e =0;e<4;                     e++ ) {                     const n                                   =e&1,o=
         e>>1;if              ( l & 1 <<e)t.                     fillRect                    (r[n],c                                   [o],r[n
         +1]-r[n                     ],c[o+1                     ]-c[o])                     }     }                     function      c(e,o,l
         , s ) {                     const {                     cw:i,lh                     :a,fs:r                     }=n,c=o       +a/2;t.
         strokeStyle                 = s ;t.                     lineWidth                   = Math.                     max(1,r       *.07);t
         ./*re*/                     beginPath            ( ) ;t.moveTo(e,c);t.                     lineTo ( e +l*i,c);t.              stroke()}n.x0=()=>n.cw;n.line=(e,i,
         f =4,h=                     null)=>              {const{cw:u,lh:d,fs:m                     ,cols:g}=n;if(e.bg){t              . fillStyle = e . bg ; if(e.full)t.
         fillRect                    (n.x0()              , i , u *g,d);else t.                     fillRect(n.x0()+u*10,              i , u * (g-10),d)}let p=n.x0();for(



         const n                     of e.s)              {if(n.g==="star")o(p,                     i,n.f??f,n.c);else if              (n.g==="corner")l(p,i,n.c);else if(
         n .g===                     "chevron"            )a(p,i,n.c);else if(n                     .g==="quad")r(p,i,n.q              ,n.c);else if(n.g)c(p,i,n.n||1,n.c)
         ;  else                     if ( n.              glint&&h!==null){[...                     n.t].forEach(((e,o)=>              { t . fillStyle=Math.abs(o-h)<=1?s.
         glint:n                     . c ;t.                     fillText                    (e,p+o*                     u,i+d/2       ) } ))}
         else if                     (n.t){t                     ./*al*/                     fillStyle                   =n.c;if       (n.b)t.
         font  =                     (`600 ${m}px "Fira `+       `Code", ui-monospace, `+    `monospace`)                ;  t  .       fillText
         (n.t.length>g?              n . t .                     slice(0                     ,g):n.t                                   ,p,i+d/
         2 ) ;if(n.b)t.              font  =                     (`${m}px "Fira Code", `+    `ui-monospace, `+                         `monospace`)
         }p+=(n.g?n.n||              1 :n.t.                     length)                     *u}};n.                                   prompt=
         ( e , {       spinner       :o=null                     ,menu:l                     = null,                                   text : i = [ ""],under:a=[y(
         "  ? for shortcuts",s       .dim)],                     cursor:                     r=s.fg,                                   glow :c=null})=>{const{cw:f,
         lh:h}=n       ;if(o){       n.line(                     { s:[y(                     " " ,s.                                   claude , { g : "star" } ),y(
         ` ${o.word}…`        , s . claude,{                     glint :                     true}),                                   y     (
         ` (${o.secs})`       ,s.dim)]},e,o.                     f , o .                     glint==                                   null  ?
         null:o.              glint+1);e+=2*                     h}if(l)                     n.line(                                   { s:[y(
         "" , s.                     menu,{g                     :/* t*/                     "chevron"                   } ) ,y(       " "+l[0
         ]     .                     padEnd(                     28 ),s.                     menu),y                     (l[1],s       .menu)]
         },e-h);                     n.line(                     { s:[y(                     "" , s.                     rule,{g       :"h",n:
         n.cols}                     )]},e);              e += h ;let u=null;i.                     forEach ( ((o,l)=>{n.              line ( {s:[l?y("  "):y("",o?s.fg:s.
         dim,{g:                     "chevron"            }),...l?[]:[y(" ")],y                     (o,s.fg)]},e);if(l===              i.length-1&&r){const l=n.x0()+f*(2+
         o     .                     length)              ; u =[l+f/2,e+h/2];t.                     save ( ) ; if ( c){t.              shadowColor =c;t.shadowBlur=h*.9}t.



         fillStyle                   = r ;t.              fillRect(l,e+h*.12,f,                     h *.76);t.restore()}e              += h }));n.line({s:[y("",s.rule,{g:
         "h",n:n                     .cols})              ]},e);e+=h;n.line({s:                     a},e);return{y:e+h,at              :u}};n.promptRows=(e,t)=>(t?2:0)+e+
         3 ; n .                     promptTop            = ( e , t)=>n.rows-n.                     promptRows ( e , t );              return n    }    export    function
         createLoading               (     {                     onSend:                     e=()=>{                     },size:       n=null,
         onDrawn                     :i=null                     ,typist                     :v=true                     ,begun:       b=false
         } ={}){                     const $                     =/*im*/                     document                    ./*e */       createElement
         ( "canvas");$.              style .                     cssText                     =/* m*/                                   `position:fixed;inset:0;width:100%;height:100%;z-index:10;cursor:${v?"pointer":"text"};background:`
         +s.bg;document              . body.                     append(                     $);O();                                   const S
         =P($,i),C=D(S.              canvas)                     ,R=C.g;                     let  I=                                   true,A=
         null  ;       const B       =k(),W=                     [ ];let                     L     =                                   "Reading";const q=(e,t={})=>
         W.push(       { s :e,       verb:L,                     ...t});                     const z                                   =e=>T(e,C.cols).forEach((e=>
         W.push(       { ...e,       verb:L}                     ) ) ) ;                     const K                                   =(e,t)=>q([y("● ",s.ok),y(e,
         s.fg,{b              : true } ) ,y(                     `(${t})`                    ) ] ) ;                                   const j
         =(e,t=s              . dim )=>q([y(                     "  "),y                     (" ",t,                                   {  g  :
         "corner"             }),y("  "+e,t)                     ]  )  ;                     const H                                   =(e,t=s
         .dim)=>                     q ( [y(                     "     "                     +e,t)])                     ; const       J=(e,t=
         1 )=>e.                     split (                     "\n" ).                     forEach                     ( ((e,n       )=>q([y
         (String                     ( t+n).                     padStart                    ( 10 )+                     "  ",s.       faint),
         y (e,s.                     dim)]))              ) ;const N=()=>q([]);                     const U=new Set,_={};              let G=null,Q="",V=0,X=0,Y=0,Z=null;
         const                       ee=(e,t              )=> _ [e].slice(0,t).                     split ( "\n").length;              function  te ( e ) {for(const t of[
         "shaders/real.wgsl"         ,/*ak*/              "shaders/land.wgsl" ,                     "shaders/shadow.wgsl"              ,      "shaders/facade.wgsl"      ,



         "shaders/path.wgsl"         ]  )  {              const n=_[t]?x(_[t],e                     ):"";if(n)return[t,ee              (t,_[t].indexOf(n)),n]}return null}
         const                       ne    =              performance . now ();                     const oe={read(e,t){L              = "Reading" ;K("Read",e);j(t);N()},
         module(                     e,t){Ce              . push ( [Math.round(                     performance . now()),              "module" , e ] );L="Compiling";for(
         const[e                     ,n]of t                     ){if(U.                     has(e))                     continue;     U.add(e
         );_[e]=                     n ; K (                     "Write"                     , e);j(                     (`Wrote `+    `${n.split("\n").length} `+
         `lines to `+                `${e}`)                     );J(n);                     N();if(                     e     .       endsWith
         ("facade.wgsl"              ) ){G=[                     ... n .                     matchAll                                  (/*e */
         /const (F_\w+) = (\d+)u;/g  )].map(                     (e=>[e[                     1],+e[2                                   ]]));Q=
         n.split("\n").              find ((                     e=> e .                     startsWith                                (/*it*/
         "override FEAT") ))||       "" }}},                     plan(e,                     t,n){if                                   ( ! e)return;const o={asked:
         "As the address asks,"      ,/* r*/                     remembered                  :/*ea*/                                   "As last time on this machine,"
         ,/*l */       windows       :/*ti*/                     ("Chrome on Windows "+      "compiles shaders "+                      "slowly, "+ "so") , capped :
         ("At this size it "+ "costs the frames "+               "little, "+                 "so") ,                                   slow  :
         (`The shaders took `+`${(n/1e3).toFixed(0)} `+          `s to compile here, `+      `so`)};                                   z     (
         (`${o[t]??"So"} I'll `+                                 `make one mix of `+         `every feature `+                         `instead of one for `+
         `each scene: a much `+      `shorter `+                 `wait, `)                   +/*me*/                     `the frames a little slower.`
         );N()},                     mix(e,t                     ) { L =                     "Specialising"              ; V++ ;       const n
         =(G||[]                     )     .                     filter(                     ( ([,t]                     )=>e&t)       ).map((
         ([e])=>                     e ) ) ;              const  o=String(Q?ee(                     "shaders/facade.wgsl"              ,_["shaders/facade.wgsl"].indexOf(Q
         ) ):1).                     padStart             ( 10 ) ; K ("Update",                     "shaders/facade.wgsl"              )     ;     j     (    ("Updated "+
         "shaders/facade.wgsl "+     "with 1 addition and "+"1 "+"removal"));q(                     [y(o+" - ",s.del),y(Q              ,s.del)],{bg:s.delBg});q([y(o+" + "



         ,s.add)                     ,  y  (              (`override FEAT: u32 = `+                 `${n.join(" | ")||"0u"};`)         ,s.add)],{bg:s.addBg});N();const l=
         [...new                     Set (t.              map((e=>e.entry)))];z                     (/*  make it real t*/              (`Compiled ${t.length} `+/*ime  m*/
         `kernels for that mix `+    `(${l.join(", ")}):`)) ;for(const e of l){                     const t=te(e);if(t){j              (`${t[0]}:${t[1]}`,s.faint);J(t[2],
         t[1])}}                     N ( )},                     frame(e                     , t,n){                     Ce.push       ([Math.
         round (                     performance                 .now())                     ,/*ak*/                     "frame"       ,e]);L=
         "Rendering"                 ;X++;if                     (t!==Z)                     { if (Z                     !==null       )N();Z=
         t    ;   z   (              (`Drawing ${t} once, `+     `off screen, so `+          `nothing's done for `+                    `the first time on `+
         `the `+/*e i*/              `clock:`)                   ) ; j (                     `${m(e)}  ✓  ${n}`                        ) }else
         H            (              `${m(e)}  ✓  ${n}`          )  }  ,                     print(e                                   ,t,n){L
         =/*t */       "Developing"  ;Y++;if                     (e===0)                     {N();z(                                   (`Developing the `+/*real */
         `bridge's ${t} prints `+    `from this run's own `+     `frames:`)                  ) ; j (                                   `print ${e+1} of ${t}  ✓  ${m(n)}`
         ) }else       H     (       `print ${e+1} of ${t}  ✓  ${m(n)}`)                     },ready                                   ( ) { N ( ) ;A=(`Ready in `+
         `${((performance.now()-ne)/1e3).toFixed(1)} `+          `s: ${U.size} shader `+     `files compiled, `+                       `${V} `)
         +/*ti*/              (`mixes of the city's `+           `kernels, ${X} `+           `moments drawn, ${Y} `+                   `prints developed. `+
         `Here it is, in real `+`time.`);z(A                     );he=pe                     ( ) } ,                                   summary
         :()=>A,                     sentAt:                     ()=>fe,                     fail(e)                     {  ue =       true;B.
         push({s                     : [ ]},                     ... T (                     `Error: ${e}`               ,C.cols       ,s.err)
         ) },get                     up ( ){                     return I                    } ,cut:                     null  ,       remove(
         ) { I =                     false;$              .   remove   (   )  ;                     removeEventListener (              "keydown",Me,true)},canvas:$,stats:
         ()=>Te,                     log : (              )=>Ce,text:()=>W.map(                     ( e=> (e.s||[]).map((              e=>e.t??"")).join("")))};let le;oe.
         cut=new                     Promise              ((e=>{le=e}));let se=                     0,ie=0,ae=false,re=0,              ce=null,fe=null,he=null,ue=false,de



         =pe();b                     ||= !v;              let me=v,ge=b?pe()+u[                     0 ]:Infinity;function              pe (){return performance.now()/1e3}
         function                    we(){b=              true;e();ge=pe()+u[0]                     ;de=pe()}function Me(              t){if(!I||t.key==="Escape")return;t
         ./*me*/                     stopImmediatePropagation( );if(ce!==null||                     ae || t . ctrlKey||t.              metaKey||t.altKey)return;if(!b){if(
         !ue){t.                     preventDefault              ();we()                     }/*  */                     return}       if ( t.
         key ===                     "Enter"                     ) { t .                     preventDefault              ( );if(       ue    )
         return;                     e();if(                     ie >=l[                     se  ] .                     text  .       length)
         ye ();else{ae=              true;re                     = pe()}                     return}                                   if ( t.
         key        ===              "Backspace"                 ) { me=                     false ;                                   ie=Math
         .max(0,ie-1);t              ./*ma*/                     preventDefault              (  )  ;                                   return}
         if ( t.       key   .       length                      !== 1 )                     return;                                   t.preventDefault();me=false;
         de=pe()       ; const       n=l[se]                     .text,o                     =n[ie];                                   ie=Math.min(n.length,ie+(o&&
         t .key.       toLowerCase   ()===o.                     toLowerCase                 ()?1:3)                                   )}function xe(){if(ce!==null
         || ae||              ue)return;if(!                     b){we()                     ;/*ke*/                                   return}
         e();ae=              true ;re=pe()}                     addEventListener            (/* i*/                                   "keydown"
         ,  Me ,              true  )  ; $ .                     addEventListener            (/*t */                                   "pointerdown"
         , xe );                     function                    ye(){if                     ( se<o.                     length)       {B.push
         (...E(o                     [se],C.                     cols));                     se++;ie                     =  0  ;       return}
         ce=pe()                     ;  fe =                     performance                 .now();                     B.push(       ...F(C.
         cols))}                     let ve=              0 , be = a , $e=null;                     function  ke(e,t){if(              ce===null)return;const n=t-ce;if(he
         ===null                     || ue){              be = Math.min(a*Math.                     exp(n/r),c);const t=W              . length-Math.min(f,W.length/2);ve=
         Math  .                     max(ve,              Math.min(ve+be*e,t));                     return} if(!$e){const              e =W.length-ve,o=Math.max(d,h-n),l=



         Math  .                     max(be,              a);let s=Infinity;if(                     e>l*o){let t=Math.log              (.001),n=Math.log(1e3);for(let s=0;
         s < 60;                     s++ ) {              const  s = (t+n)/2,i=                     Math . exp(s);if(l*i*              Math . expm1(o/i)>e)t=s;else n=s}s=
         Math  .                     exp((t+              n )/2)}$e={at:t,from:                     ve,vr:l,T:s,R:e,D:o}}              const  o = t -$e.at;const l=$e.T===
         Infinity                    ?$e.R*o                     / $e.D:                     $e .vr*                     $e . T*       Math  .
         expm1(o                     /$e.T);                     be=$e.T                     ===/**/                     Infinity      ? $e.R/
         $e.D:$e                     .  vr *                     Math  .                     exp (o/                     $e .T);       ve=Math
         .min(W.length,              $e.from                     +l);if(                     ve >=W.                                   length)
         le()}const Se=              ()=>{if                     (  n  )                     return C                                  .layout
         (...n());const              e     =                     devicePixelRatio            || 1;C.                                   layout(
         Math  .       round (       innerWidth                  * e ) ,                     Math  .                                   round(innerHeight*e))};const
         Te =[],       Ce =[];       let Re=                     null,Ee                     =/*re*/                                   "start",Fe=null;oe.stage=e=>
         {Ee=e};       function      Ie (e){                     if (!I)                     return;                                   requestAnimationFrame ( Ie);
         const n              =e/1e3,i=Re===                     null?1/                     60:Math                                   .min(.1
         ,n-Re);              if (Re!==null)                     Te.push                     ([Math.                                   round(e
         ),Math.              round ((n-Re)*                     1e4)/10                     , Ee]);                                   Re=n;Se
         ( );if(                     ae &&ce                     ===null                     ){const                     e=l[se]       .text,s
         =se===o                     .length                     ;while(                     ie < e.                     length        &&n>=re
         ) { re=                     Math  .                     max(re,                     n)+(s&&                     ie===t?       .7:.022
         + .02 *                     Math  .              random ());ie++}if(ie                     >=e.length&&n>=re+(s?              .15:.3)){ye();re=n+.35}}if(me&&b&&!
         ae &&ce                     ===null              &&!ue){const e=l[se].                     text,s=se===o.length;              while (ie<e.length&&n>=ge){ge=Math.
         max(ge,                     n)+(s&&              ie ===t?.8:u[1]+u[2]*                     Math .random());ie++}              if(ie>=e.length&&n>=ge+(s?.9:u[3]))



         { ye();                     ge=n+u[              3]}}ke(i,n);const{lh:                     a , cols:r,rows:c}=C;              const f=[0,1,2,3,4,5,4,3,2,1][Math.
         floor(n                     *8)%10]              ;const h=ce===null?M(                     l[se].text.slice(0,ie              ) , r - 6 ) : [ "" ];const d=c-2-C.
         promptRows                  (  h  .              length , ce !==null);                     const  m=B.length+ve;              const x=be*i,v=x<.6?1:Math.min(14,1
         + Math.                     round((                     x-.6)*a                     /(2.5*(                     devicePixelRatio||1))
         )  )  ;                     const $                     =  $e ?                     "Making it real"            :W[Math       .min(W.
         length-                     1,Math.                     floor (                     ve))]?.                     verb ??       "Thinking"
         ;const k=ce===              null&&!                     ae &&n-                     de>6,T=                                   ce  ===
         null &&ie>0?l[              se  ] .                     menu  :                     null  ;                                   const E
         = ce === null?              null:p(                     n-ce),F                     = E ===                                   null  ?
         null:w(       n , $);       const O                     = JSON.                     stringify                                 ([b,m,v>1?x:0,E===null?0:f,F
         ,h,$,E,       k ,T,B.       length,                     d ,r,a,                     ue , R.                                   canvas.width,R.canvas.height
         ]);if(O       === Fe)       return;                     Fe=O;C.                     clear()                                   ; R .save();R.beginPath();R.
         rect(0,              a , R .canvas.                     width,d                     * a);R.                                   clip();
         R     .              globalCompositeOperation           = v >1?                     "lighter"                                 :/*al*/
         "source-over"        ;R.globalAlpha                     = Math.                     min (1,                                   1.8/v);
         for(let                     e=0;e<v                     ; e++){                     const t                     = Math.       max (B.
         length,                     m-x*e/v                     ) , n =                     Math  .                     max(0,t       -d);for
         (let e=                     Math  .                     floor(n                     ) ; e <                     Math  .       ceil(t)
         ; e++){                     const t              =e<B.length?B[e]:W[e-                     B.length];if(t)C.line              ( t , ( 1+e-n)*a,f)}}R.restore();C.
         prompt(                     C     .              promptTop(h.length,ce                     !== null)*a,{spinner:              ce ===null?null:{word:$,secs:E,f:f,
         glint:F                     },menu:              T,text:h,under:!b?g(r                     )   :   [  y  (  k  ?              ("  type your prompt, "+/* time  */



         "then enter to "+           "send")              :"  ? for shortcuts",                     s .dim)]});S.show(e)}              requestAnimationFrame(Ie);return oe
         } const                     A     =              "#8cc4ff",B="#4f9dff"                     ; const  W = "Nice" ;              export function createCredits({film
         :  e  ,                     times:t              , card :n,summary:l=(                     )=>null,sentAt:i=()=>              null ,size:a=null,onDrawn:r=null}){
         const c                     =/*ma*/                     document                    ./*ke*/                     createElement (/* i*/
         "canvas"                    ) ; c .                     style .                     cssText                     =/*t */       "position:fixed;z-index:9;pointer-events:none;display:none;background:"
         + s.bg;                     document                    . body.                     append(                     c);O();       const f
         =P(c,r),h=D(f.              canvas)                     ;let u=                     false,d                                   =     -
         Infinity,m=0,g              = null;                     let M=0                     ,x=null                                   ;/*re*/
         addEventListener            (/*al*/                     "keydown"                   , (e=>{                                   if(!u||
         d < t .       stop||x       !==null                     ||  e .                     ctrlKey                                   || e . metaKey || e .altKey)
         return;       if ( e.       key ===                     "Enter"                     ) M =W.                                   length ; else  if ( e.key===
         "Backspace"   )M=Math       .max(0,                     M - 1);                     else if                                   (e.key.length===1)M=Math.min
         (  W  .              length , M+1);                     else                        return;                                   if ( e.
         key ===              "Enter"  ) x =                     performance                 .now();                                   e     .
         preventDefault       (   )  ;  e  .                     stopImmediatePropagation    ( ) }),                                   true );
         function                    v ( ) {                     const t                     =  e  .                     getBoundingClientRect
         ( ) ,n=                     Math  .                     min (t.                     width /                     16 , t.       height/
         9),o=16                     *n,l=9*                     n     ;                     Object.                     assign(       c.style
         ,{left:                     `${t.left+(t.width-o)/2}px`,     top     :                     `${t.top+(t.height-l)/2}px`        , width:`${o}px`,height:`${l}px`});
         if ( a)                     return h             .layout(...a());const                     s=devicePixelRatio||1              ; h . layout (Math.round(o*s),Math.
         round(l                     * s ))}              let  b=null;const $=(                     )=> {b??={secs:i()!==              null?(performance.now()-i())/1e3:t.



         card  ,                     clock :              new Date};const e=[b.                     clock . getHours(),b.              clock.getMinutes()].map((e=>String(
         e  )  .                     padStart             ( 2,"0"))).join(":");                     return(`Cooked for `+              `${p(b.secs)} · done `+ `${e}`) } ;
         function                    C ( e){              const i=[...k(),...o.                     flatMap ( ( e=>E(e,h.              cols ))),...F(h.cols)];const a=l();
         if(a)i.                     push  (                     ...T(a,                     h.cols)                     ,{s:[]}       );let r
         ="";if(                     e >= t.                     card ){                     const o                     =n(),l=       Math  .
         floor((                     e - t .                     card )/                     .09)+1,                     a=$();o       .slice(
         0,l).forEach((              (e,t)=>                     i.push(                     {s:[y(t                                   ? "  ":
         "● "),y(e)]}))              );if(l>                     o     .                     length+                                   3 ) i .
         push({s:[]},{s              :[y(" "                     ,s.dim,                     {  g  :                                   "star",
         f:4}),y       (" "+a,       s.dim)]                     })}else                     b=null;                                   if(e>=t.stop){if(x!==null)i.
         push({s       : [ ]},       ...S(W,                     h.cols)                     ) ;else                                   r = W . slice (0,M)}while(i.
         length        &&!i[i.       length-                     1 ] .s.                     length)                                   i.pop();return{out:i,typing:
         r  }  }              const R=e=>e<t                     .card?{                     word  :                                   "Making it real"
         ,glint:              w    (   e   ,                     "Making it real"            ),secs:                                   p ( i()
         !==null              ?(performance.                     now()-i                     ())/1e3                                   :e),f:[
         0,1,2,3                     ,4,5,4,                     3,2,1][                     Math  .                     floor(e       *8)%10]
         }:null;                     const I                     =()=>h.                     rows-2-                     h     .       promptRows
         (1,true                     )     ;                     return{                     draw(e)                     {if(e<t       .stop){
         M =0;x=                     null}d=              e ;const n=e>=t.from-                     .02;if(n!==u){c.style              . display = n?"block":"none";u=n;g=
         null}if                     ( ! n )              return; v ();const o=                     Math.min(1,Math.max(0              , ( e-t.from)/.3));m=o*o*(3-2*o);c.
         style .                     opacity              =String(m);const{out:                     l , typing : i}=C(e);              const  a=e>=t.stop,r=R(e);const p=x



         ===null                     ?0:(e=>              e*e*(3-2*e))(Math.min                     ( 1 , Math . max (0,(              performance.now()-x)/1e3-1.2)/1.5))
         ; const                     w=JSON.              stringify([l.length,l                     [l.length-1],i,r,a,p,              h . cols,h.lh,h.g.canvas.width,h.g.
         canvas.                     height]              ) ; if (w!==g){g=w;h.                     clear();const e=Math.              max ( 0 , l.length-I());l.slice(e).
         forEach                     ( ((e,t                     )=> h .                     line(e,                     (1+t)*h       .lh)));
         h     .                     prompt(                     h     .                     promptTop                   (1,!!r)       *h.lh,{
         spinner                     :r,text                     : [ i],                     under:[                     y     (       "  ? for shortcuts"
         , s . dim ) ],              cursor:                     a?s.fg:                     A,glow:                                   a?null:
         B});if(p){h.g.              fillStyle                   =/* t*/                     `rgba(0, 0, 0, ${p})`                     ; h .g.
         fillRect(0,0,h              .  g  .                     canvas.                     width,h                                   .  g  .
         canvas.       height)       }f.show                     ( m)}},                     overlayAlpha                              :()=>u?m:0,finished:()=>x!==
         null &&       performance   .now()-                     x>3200,                     cursorFrame                               ( ){v();return[(h.x0()+h.cw*
         2.5 ) *       1920/h.       g     .                     canvas.                     width,(                                   h.promptTop(1,false)+1.5)*h.
         lh*1080              / h .g.canvas.                     height]                     }}}/**/
