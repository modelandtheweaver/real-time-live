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
         "enter"                     ,s.fg,{                     b:true}                     ) , y (                     " or ",       s.dim),
         y     (                     "click"                     ,s.fg,{                     b:true}                     ) , y (       (" to send it: the "+
         "film plays, with "+        "sound, full "+      "screen"),s.dim)]:[y(                     "  ",s.dim),y("tap",s              . fg , {b:true}),y(" or ",s.dim),y(
         "enter"                     ,s.fg,{              b  :  true  } ) , y (                     ": the film, with sound"           , s . dim ) ] ; const  p = e=>e<60?
         `${Math.floor(e)}s`         :/*me*/              (`${Math.floor(e/60)}m `+                 `${Math.floor(e%60)}s`)            ;const w=(e,t)=>Math.floor(e*8)%(t.



         length+                     6  )  ;              function M(e,t){const                     n = [ ];let o="";for(              const  l  of e.split(" ")){if(o&&o.
         length+                     1 + l .              length>t){n.push(o);o                     =  l  } else  o = o ?              `${o} ${l}` : l } return[ ... n,o]}
         function                    x(e,t){              const  n=e.search(new                     RegExp              (              `\\bfn ${t}\\(` ));if(n<0)return"";
         const o                     =  e  .                     lastIndexOf                 ("\n",n                     )+1;let       l=0,s=e
         ./*  */                     indexOf                     ("{",n)                     ;for(;s                     <  e  .       length;
         s++){if                     ( e [s]                     ==="{")                     l++   ;                     else if       ( e [s]
         ==="}"&&--l===              0     )                     break}                      return e                                  .slice(
         o,s+1)}const y              =(e,t=s                     .fg,n={                     })=>({t                                   :e,c:t,
         ...n});const v              ={" ":0                     ,"▘":1,                     "▝" :2,                                   "▀" :3,
         "▖" :4,       "▌" :5,       "▞" :6,                     "▛" :7,                     "▗" :8,                                   "▚" :9,"▐":10,"▜":11,"▄":12,
         "▙":13,       "▟":14,       "█":15}                     ; const                     $  =  [                                   " ▐▛███▛█"  ,  "▝▜██████▀" ,
         " ▝▝   ▝▝ "   ];const       b =(e,t                     )=>[...                     e].map(                                   ( e=>y("",t,{g:"quad",q:v[e]
         ??0})))              ;const k=()=>[                     ...[[y(                     "Claude Code"                             ,s.fg,{
         b:true}              ),y(` v${n}`,s                     .dim)],                     [  y  (                                   "Opus 5.5 · Claude Max"
         ,s.dim)              ]   ,  [  y  (                     "~/real_time"               ,s.dim)                                   ]].map(
         ( ( e,t                     )=>({s:                     [...b($                     [ t ] .                     padEnd(       11 ),s.
         claude)                     ,...e]}                     ))),{s:                     [ ] }];                     const S       = ( e,t
         )=>M(e,                     t - 4).                     map(((e                     ,t)=>({                     s:[t?y(       "  "):y
         ( "",s.                     dim,{g:              "chevron"}),...t?[]:[                     y(" ")],y(e,s.white)]              ,bg:s.sentBg,full:true})));const T=
         (e,t,n=                     s.fg)=>              M(e,t-4).map(((e,t)=>                     ({s:[y(t?"  ":"● ",n)              , y ( e , n ) ] } ) ) ) ; const  C=
         ("On it. I'll build it "+   "here, on this "+    "machine's GPU, as it "+                  "plays.");const R=e=>              ( { s : [ y ( "  "),y(" ",s.dim,{g:



         "corner"                    } ) ,y(              "  " + e , s.dim)]});                     const E=(e,t)=>[{s:[]              },...S(e.text,t),R(e.said)];const F
         =t=>[{s                     : [ ]},              ...S(e,t),{s:[]},...T                     ( C,t),{s:[]}];let O=              null ;const P=()=>O??=new FontFace(
         "Fira Code"                 ,/*ma*/              "url(fonts/FiraCode-Regular.ttf)"         ) . load ().then((e=>              document.fonts.add(e))).catch((()=>
         { } ));                     function                    I(e,t){                     if (!t)                     return{       canvas:
         e,show:                     ()=>{}}                     ; const                     n = new                     OffscreenCanvas(1,1),
         o = e .                     getContext                  (/*ke*/                     "bitmaprenderer"            )     ;       return{
         canvas:n,show:              ( ... e                     )=>   {                     const l                                   =  n  .
         transferToImageBitmap       ();t(l,                     ...e);o                     ./* i*/                                   transferFromImageBitmap
         (l)}}}function              A ( e){                     const t                     =  e  .                                   getContext
         ("2d",e       instanceof    OffscreenCanvas             ?     {                     willReadFrequently                        :true}:undefined);const n={g
         : t,lh:       20 ,fs:       14,cw:8                     , cols:                     120   ,                                   rows:i};n.layout=(o,l)=>{if(
         e.width       !==o||e       .height                     !==l){e                     .width=                                   o;e.height=l}n.lh=Math.floor
         (l/i);n              .fs=Math.round                     ( n.lh*                     .7 );t.                                   font  =
         (`${n.fs}px "Fira `+ `Code", ui-monospace, `+           `monospace`)                ;n.cw=t                                   ./*t */
         measureText          ("M").width;n.                     cols  =                     Math  .                                   max(40,
         Math  .                     floor(o                     /n.cw)-                     2 ) ;n.                     rows  =       Math  .
         floor(l                     /n.lh)}                     ;  n  .                     clear=(                     )=> {t.       fillStyle
         =s.bg;t                     ./*re*/                     fillRect                    (0,0,e.                     width,e       .height
         ) ; t .                     textBaseline         = "middle" ; t .font=                     (`${n.fs}px "Fira `+               `Code", ui-monospace, `+/*al time*/
         `monospace`)                }     ;              function  o(e,o,l,s){                     const{cw:i,lh:a,fs:r}              =n,c=e+i/2,f=o+a/2,h=r*.5;const u=[
         1,4,8,6                     ,8,8][l              ] , d=[.2,.75,.85,.9,                     .95,1][l]*h,m=[0,.16,              .08,.14,.18,.26][l]*h;t.fillStyle=s



         ; if (u                     ===1){t              .beginPath();t.arc(c,                     f , d,0,Math.PI*2);t.              fill();return}for(let e=0;e<u;e++){
         const n                     =e*Math              . PI*2/u+(u===4?Math.                     PI/4:0);t.beginPath()              ;t.ellipse(c+Math.cos(n)*d/2,f+Math
         .sin(n)                     *d/2,d/              2,m,n,0,Math.PI*2);t.                     fill()}}function l(e,              o , l ) {const{cw:s,lh:i,fs:a}=n;t.
         strokeStyle                 = l ;t.                     lineWidth                   = Math.                     max(1,a       *.07);t
         ./*  */                     beginPath                   ( ) ;t.                     moveTo(                     e+s*.35       ,o+i*.1
         ) ; t .                     lineTo(                     e+s*.35                     ,o+i*.5                     ) ; t .       lineTo(
         e+s*1.1,o+i*.5              ) ; t .                     stroke(                     )     }                                   function
         a(e,o,l){const              { cw:s,                     lh:i,fs                     :a}=n;t                                   ./*ma*/
         strokeStyle=l;              t     .                     lineWidth                   = Math.                                   max(1.5
         ,a*.16)       ;  t  .       lineJoin                    =/*ke*/                     "miter"                                   ;t.beginPath();t.moveTo(e+s*
         .22,o+i       *.27);t       .lineTo                     ( e +s*                     .78,o+i                                   * .5 );t.lineTo(e+s*.22,o+i*
         .73);t.       stroke(       )     }                     function                    r(e,o,l                                   ,s){const{cw:i,lh:a}=n,r=[e,
         e+i/2,e              + i].map(Math.                     round),                     c=[o,o+                                   a/2,o+a
         ] .map(              Math.round);t.                     fillStyle                   =s;for(                                   let e=0
         ; e <4;              e++){const n=e                     & 1,o=e                     >>1;if(                                   l&1<<e)
         t     .                     fillRect                    (r[n],c                     [o],r[n                     +1]-r[n       ],c[o+1
         ]-c[o])                     }     }                     function                    c(e,o,l                     , s ) {       const {
         cw:i,lh                     :a,fs:r                     }=n,c=o                     +a/2;t.                     strokeStyle   = s ;t.
         lineWidth                   = Math.              max ( 1 , r * .07);t.                     beginPath();t.moveTo(              e,c);t.lineTo(e+l*i,c);t.stroke()}n
         . x0 =(                     )=>n.cw              ; n .line=(e,i,f=4,h=                     null)=>{const{cw:u,lh              : d , fs : m ,cols:g}=n;if(e.bg){t.
         fillStyle                   = e.bg;              if(e.full)t.fillRect(                     n .x0(),i,u*g,d);else              t.fillRect(n.x0()+u*10,i,u*(g-10),d



         )}let p                     =n.x0()              ;for(const n of e.s){                     if(n.g==="star")o(p,i              ,n.f??f,n.c);else if(n.g==="corner"
         )l(p,i,                     n . c);              else   if ( n . g ===                     "chevron")a(p,i,n.c);              else if(n.g==="quad")r(p,i,n.q,n.c)
         ;  else                     if(n.g)              c ( p ,i,n.n||1,n.c);                     else if(n.glint&&h!==              null ){[...n.t].forEach(((e,o)=>{t.
         fillStyle                   = Math.                     abs(o-h                     )<=1?s.                     glint:n       . c ;t.
         fillText                    (e,p+o*                     u,i+d/2                     ) } ))}                     else if       (n.t){t
         ./* i*/                     fillStyle                   =n.c;if                     (n.b)t.                     font  =       (`600 ${m}px "Fira `+
         `Code", ui-monospace, `+    `monospace`)                ;  t  .                     fillText                                  ( n .t.
         length >g?n.t.              slice(0                     ,g):n.t                     ,p,i+d/                                   2);if(n
         . b ) t .font=              (`${m}px "Fira Code", `+    `ui-monospace, `+           `monospace`)                              }p+=(n.
         g?n.n||       1 :n.t.       length)                     *u}};n.                     prompt=                                   ( e ,{spinner:o=null,menu:l=
         null  ,       text:i=       [ "" ],                     under:a                     = [ y (                                   "  ? for shortcuts",s.dim)],
         cursor:       r=s.fg,       glow:c=                     null  }                     )=>   {                                   const {cw:f,lh:h}=n;if(o){n.
         line({s              : [ y ( " ",s.                     claude,                     {  g  :                                   "star"}
         ) , y (              ` ${o.word}…`,                     s     .                     claude,                                   {glint:
         true}),              y            (                     ` (${o.secs})`              ,s.dim)                                   ]},e,o.
         f , o .                     glint==                     null  ?                     null:o.                     glint+1       );e+=2*
         h}if(l)                     n.line(                     { s:[y(                     "" , s.                     menu,{g       :/*t */
         "chevron"                   } ) ,y(                     " "+l[0                     ]     .                     padEnd(       28 ),s.
         menu),y                     (l[1],s              .menu)]},e-h);n.line(                     { s :[y("",s.rule,{g:              "h",n:n.cols})]},e);e+=h;let u=null
         ;  i  .                     forEach              (((o,l)=>{n.line({s:[                     l?y("  "):y("",o?s.fg              : s .dim,{g:"chevron"}),...l?[]:[y(
         " ")],y                     (o,s.fg              ) ] } , e );if(l===i.                     length-1&&r){const l=              n.x0()+f*(2+o.length);u=[l+f/2,e+h/



         2 ] ;t.                     save();              if(c){t.shadowColor=c                     ;t.shadowBlur=h*.9}t.              fillStyle=r;t.fillRect(l,e+h*.12,f,
         h*.76);                     t     .              restore ()}e+=h}));n.                     line({s:[y("",s.rule,              {g:"h",n:n.cols})]},e);e+=h;n.line(
         {s:a},e                     )     ;              return{y:e+h,at:u}};n                     .promptRows=(e,t)=>(t              ?2:0)+e+3;n.promptTop=(e,t)=>n.rows
         -  n  .                     promptRows                  ( e,t);                     return n                    }export       function
         createLoading               (     {                     onSend:                     e=()=>{                     },size:       n=null,
         onDrawn                     :i=null                     ,typist                     :v=true                     } ={}){       const $
         =  document  .              createElement               (/*re*/                     "canvas"                                  ) ; $ .
         style.cssText=              `position:fixed;inset:0;width:100%;height:100%;z-index:10;cursor:${v?"pointer":"text"};background:`+s.bg;
         document.body.              append(                     $);P();                     const b                                   =I($,i)
         ,S=A(b.       canvas)       ,C=S.g;                     let  R=                     true,O=                                   null;const B=k(),D=[];let W=
         "Reading"     ; const       L=(e,t=                     {})=>D.                     push({s                                   :e,verb:W,...t});const q=e=>
         T (e,S.       cols ).       forEach                     ((e=>D.                     push ({                                   ...e,verb:W})));const z=(e,t
         )=>L([y              ("● ",s.ok),y(                     e,s.fg,                     {b:true                                   } ) ,y(
         `(${t})`             )]);const K=(e                     , t =s.                     dim)=>L                                   ( [ y (
         "  "),y              ( " " , t ,{g:                     "corner"                    } ) ,y(                                   "  "+e,
         t ) ]);                     const j                     =(e,t=s                     .dim)=>                     L ( [y(       "     "
         +e,t)])                     ; const                     H=(e,t=                     1 )=>e.                     split (       "\n" ).
         forEach                     ( ((e,n                     )=>L([y                     (String                     ( t+n).       padStart
         ( 10 )+                     "  ",s.              faint),y(e,s.dim)])))                     ; const  J=()=>L([]);              const  N=new Set,U={};let _=null,G=
         "",Q=0,                     V=0,X=0              , Y=null;const Z=(e,t                     )=> U [e].slice(0,t).              split ("\n").length;function ee(e){
         for   (                     const t              of                  [                     "shaders/real.wgsl" ,              "shaders/land.wgsl"               ,



         "shaders/shadow.wgsl"       ,/*al*/              "shaders/facade.wgsl"                     ,"shaders/path.wgsl"]              ) { const n=U[t]?x(U[t],e):"";if(n)
         return[                     t,Z(t,U              [ t ].indexOf(n)),n]}                     return null}const te=              performance.now();const ne={read(e,
         t ) {W=                     "Reading"            ;z("Read",e);K(t);J()                     },module(e,t){Se.push              ( [ Math .round(performance.now()),
         "module"                    ,e]);W=                     "Compiling"                 ; for (                     const[e       ,n]of t
         ){if(N.                     has(e))                     continue;                   N.add(e                     );U[e]=       n ; z (
         "Write"                     , e);K(                     (`Wrote `+                  `${n.split("\n").length} `+ `lines to `+  `${e}`)
         );H(n);J();if(              e     .                     endsWith                    (/* t*/                                   "facade.wgsl"
         ) ) { _=[...n.              matchAll                    (/*im*/                     /const (F_\w+) = (\d+)u;/g                )].map(
         (e=>[e[1],+e[2              ]]));G=                     n.split                     ("\n").                                   find ((
         e=> e .       startsWith    (/*e */                     "override FEAT"             )))||""                                   } } } , plan ( e,t,n){if(!e)
         return;       const o       ={asked                     :/* m*/                     "As the address asks,"                    ,        remembered        :
         "As last time on this machine,",                        windows                     :/*ak*/                                   ("Chrome on Windows "+/*e */
         "compiles shaders "+ "slowly, "+                        "so") ,                     capped:                                   ("At this size it "+
         "costs the frames "+ "little, "+                        "so") ,                     slow  :                                   (`The shaders took `+
         `${(n/1e3).toFixed(0)} `+                               `s to compile here, `+      `so`)};                                   q     (
         (`${o[t]??"So"} I'll `+     `make one mix of `+         `every feature `+           `instead of one for `+      `each scene: a much `+
         `shorter `+                 `wait, `)                   +/*it*/                     `the frames a little slower.`);J()}       ,mix(e,
         t ) {W=                     "Specialising"              ; Q++ ;                     const n                     =(_||[]       )     .
         filter(                     ( ([,t]              )=>e&t)).map((([e])=>                     e));const o=String(G?              Z  (  "shaders/facade.wgsl"  ,  U [
         "shaders/facade.wgsl"       ]     .              indexOf ( G ) ) : 1).                     padStart ( 10 ) ; z (              "Update" ,"shaders/facade.wgsl");K(
         ("Updated "+                "shaders/facade.wgsl "+                                        "with 1 addition and "+            "1 "+"removal"));L([y(o+" - ",s.del



         ),y(G,s                     .del)],              {bg:s.delBg});L([y(o+                     " + " , s . add ) ,y(              (`override FEAT: u32 = `+/* real */
         `${n.join(" | ")||"0u"};`)  ,s.add)              ] ,{bg:s.addBg});J();                     const l=[...new Set(t              . map ( ( e=> e . entry ) ) ) ] ;q(
         (`Compiled ${t.length} `+   `kernels for that mix `+                                       `(${l.join(", ")}):`)              ) ;for(const e of l){const t=ee(e);
         if(t){K                     (/*ti*/                     `${t[0]}:${t[1]}`           ,  s  .                     faint);       H(t[2],
         t[1])}}                     J ( )},                     frame(e                     , t,n){                     Se.push       ([Math.
         round (                     performance                 .now())                     ,/*me*/                     "frame"       ,e]);W=
         "Rendering"  ;              V++;if(                     t!==Y){                     if(Y!==                                   null)J(
         ) ; Y = t ; q(              (`Drawing ${t} once, `+     `off screen, so `+          `nothing's done for `+                    `the first time on `+
         `the `+/*  m*/              `clock:`)                   ) ; K (                     `${m(e)}  ✓  ${n}`                        ) }else
         j     (       `${m(e)}  ✓  ${n}`)},                     print(e                     ,t,n){W                                   ="Developing";X++;if(e===0){
         J ();q(       (`Developing the `+                       `bridge's ${t} prints `+    `from this run's own `+                   `frames:`)    )    ;   K   (
         `print ${e+1} of ${t}  ✓  ${m(n)}`)                     }else j                     (/*ak*/                                   `print ${e+1} of ${t}  ✓  ${m(n)}`
         )  }  ,              ready(){J();O=                     (`Ready in `+               `${((performance.now()-te)/1e3).toFixed(1)} `+
         `s: ${N.size} shader `+                                 `files compiled, `+         `${Q} `)                                  +/*e */
         (`mixes of the city's `+                                `kernels, ${V} `+           `moments drawn, ${X} `+                   `prints developed. `+
         `Here it is, in real `+     `time.`)                    ; q(O);                     fe=ge()                     }     ,       summary
         :()=>O,                     sentAt:                     ()=>ce,                     fail(e)                     {  he =       true;B.
         push({s                     : [ ]},                     ... T (                     `Error: ${e}`               ,S.cols       ,s.err)
         ) },get                     up ( ){              return R } ,cut:null,                     remove ( ){R=false;$.              remove  ( ) ; removeEventListener (
         "keydown"                   ,  pe ,              true)},canvas:$,stats                     : ( )=>ke,log:()=>Se,              text :()=>D.map((e=>(e.s||[]).map((
         e=> e.t                     ??"")).              join("")))};let oe;ne                     .cut=new Promise((e=>              {oe=e}));let le=0,se=0,ie=false,ae=



         0 , re=                     null,ce              = null , fe =null,he=                     false,ue=ge();let de=              v , me = ge ( )+u[0];function ge(){
         return performance          .now()/              1e3}function pe(t){if                     (!R||t.key==="Escape"              )return;t.stopImmediatePropagation(
         );if(re                     !==null              || ie ||t.ctrlKey||t.                     metaKey || t .altKey)              return; if ( t . key ==="Enter"){t.
         preventDefault              ( );if(                     he    )                     return;                     e();if(       se >=l[
         le  ] .                     text  .                     length)                     Me ( );                     else{ie       = true;
         ae=ge()                     }/*it*/                     return}                     if ( t.                     key ===       "Backspace"
         ){de=false;se=              Math  .                     max (0,                     se-1);t                                   ./* r*/
         preventDefault              (  )  ;                     return}                     if ( t.                                   key   .
         length !== 1 )              return;                     t     .                     preventDefault                            ( );de=
         false ;       ue=ge()       ; const                     n=l[le]                     .text,o                                   =n[se];se=Math.min(n.length,
         se+(o&&       t .key.       toLowerCase                 ()===o.                     toLowerCase                               ()?1:3))}function we(){if(re
         !==null       || ie||       he    )                     return;                     e();ie=                                   true   ;  ae  =  ge  (  )  }
         addEventListener     ("keydown",pe,                     true);$                     ./*ea*/                                   addEventListener
         (/*l */              "pointerdown",                     we  ) ;                     function                                  Me(){if
         ( le<o.              length){B.push                     (...E(o                     [le],S.                                   cols));
         le++;se                     =  0  ;                     return}                     re=ge()                     ;  ce =       performance
         .now();                     B.push(                     ...F(S.                     cols))}                     let xe=       0,ye=a,
         ve=null                     ;/*ti*/                     function                    $e(e,t)                     { if(re       ===null
         )/*me*/                     return;              const n=t-re;if(fe===                     null||he){ye=Math.min              ( a * Math . exp(n/r),c);const t=D.
         length-                     Math  .              min(f,D.length/2);xe=                     Math.max(xe,Math.min(              xe+ye*e,t));return}if(!ve){const e=
         D     .                     length-              xe,o=Math.max(d,h-n),                     l =Math.max(ye,a);let              s=Infinity;if(e>l*o){let t=Math.log



         (.001),                     n=Math.              log(1e3);for(let s=0;                     s<60;s++){const s=(t+              n ) / 2 ,i=Math.exp(s);if(l*i*Math.
         expm1(o                     /i)>e)t              = s ;else n=s}s=Math.                     exp((t+n)/2)}ve={at:t              ,from:xe,vr:l,T:s,R:e,D:o}}const o=
         t-ve.at                     ; const              l=ve.T===Infinity?ve.                     R *o/ve.D:ve.vr*ve.T*              Math . expm1 ( o / ve.T);ye=ve.T===
         Infinity                    ? ve.R/                     ve.D:ve                     .  vr *                     Math  .       exp (o/
         ve .T);                     xe=Math                     .min(D.                     length,                     ve.from       +l);if(
         xe >=D.                     length)                     oe ( )}                     const                       be=()=>       { if(n)
         return S     .              layout(                     ...n())                     ; const                                   e     =
         devicePixelRatio            || 1;S.                     layout(                     Math  .                                   round (
         innerWidth*e),              Math  .                     round (                     innerHeight                               * e))};
         const         ke =[],       Se =[];                     let Te=                     null,Ce                                   = "start" ,Re=null;ne.stage=
         e=>{Ce=       e  }  ;       function                    Ee (e){                     if (!R)                                   return;requestAnimationFrame
         ( Ee );       const n       =e/1e3,                     i=Te===                     null?1/                                   60 : Math.min(.1,n-Te);if(Te
         !==null              )ke.push([Math                     .round(                     e),Math                                   .round(
         (n-Te)*              1e4 )/10,Ce]);                     Te=n;be                     ( );if(                                   ie &&re
         ===null              ){const e=l[le                     ].text,                     s=le===                                   o     .
         length;                     while (                     se < e.                     length                      &&n>=ae       ) { ae=
         Math  .                     max(ae,                     n)+(s&&                     se===t?                     .7:.022       + .02 *
         Math  .                     random(                     ));se++                     } if(se                     >=  e .       length
         &&n>=ae                     +(s?.15              :.3)){Me();ae=n+.35}}                     if(de&&!ie&&re===null              &&!he){const e=l[le].text,s=le===o.
         length;                     while (              se <e.length&&n>=me){                     me =Math.max(me,n)+(s              &&se===t?.8:u[1]+u[2]*Math.random()
         );se++}                     if(!s&&              se>=e.length&&n>=me+u                     [3]){Me();me=n+u[3]}}              $e(i,n);const{lh:a,cols:r,rows:c}=S



         ; const                     f=[0,1,              2,3,4,5,4,3,2,1][Math                     .floor(n*8)%10];const              h=re===null?M(l[le].text.slice(0,se
         ),r-6):                     [ "" ];              const  d = c - 2 - S.                     promptRows (h.length,              re !== null ) ;const m=B.length+xe;
         const x                     =ye*i,$              =x<.6?1:Math.min(14,1                     +Math.round((x-.6)*a/              (2.5*(devicePixelRatio||1))));const
         k = ve?                     "Making it real"            :D[Math                     .min(D.                     length-       1,Math.
         floor (                     xe))]?.                     verb ??                     "Thinking"                  ; const       T=re===
         null&&!                     ie &&n-                     ue>6,E=                     re  ===                     null &&       se>0?l[
         le].menu:null;              const F                     = re===                     null  ?                                   null:p(
         n - re),O=F===              null  ?                     null:w(                     n , k);                                   const P
         =    JSON    .              stringify                   ([m,$>1                     ? x:0,F                                   ===null
         ?0:f,O,       h,k,F,T       , E ,B.                     length,                     d ,r,a,                                   he ,C.canvas.width,C.canvas.
         height]       ) ;if(P       === Re)                     return;                     Re=P;S.                                   clear();C.save();C.beginPath
         ( ) ;C.       rect(0,       a , C .                     canvas.                     width,d                                   *  a  ) ; C . clip ( ) ; C .
         globalCompositeOperation=  $  > 1 ?                     "lighter"                   :/*  */                                   "source-over"
         ;  C  .              globalAlpha  =                     Math  .                     min (1,                                   1.8/$);
         for(let              e =0;e<$;e++){                     const t                     = Math.                                   max (B.
         length,                     m-x*e/$                     ) , n =                     Math  .                     max(0,t       -d);for
         (let e=                     Math  .                     floor(n                     ) ; e <                     Math  .       ceil(t)
         ; e++){                     const t                     = e <B.                     length?                     B[e]:D[       e - B .
         length]                     ;if(t)S              .line(t,(1+e-n)*a,f)}                     }C.restore();S.prompt              (S.promptTop(h.length,re!==null)*a,
         {/*ma*/                     spinner              :re===null?null:{word                     :k,secs:F,f:f,glint:O              },menu:E,text:h,under:re===null&&v?
         g(r):[y                     (  T  ?              ("  type your prompt, "+                  "then enter to "+/**/              "send"):"  ? for shortcuts",s.dim)]



         } ) ;b.                     show(e)              }/*ke it real time */                     requestAnimationFrame              (Ee);return ne}const B="#8cc4ff",D=
         "#4f9dff"                   ; const              W  =  "Nice" ; export                     function/* make it */              createCredits({film:e,times:t,card:
         n     ,                     summary              :l=()=>null,sentAt:i=                     ()=>null,size:a=null,              onDrawn :r=null}){const c=document.
         createElement               (/*re*/                     "canvas"                    ) ; c .                     style .       cssText
         =/*al*/                     "position:fixed;z-index:9;pointer-events:none;display:none;background:"             + s.bg;       document
         . body.                     append(                     c);P();                     const f                     =I(c,r)       ,h=A(f.
         canvas);let u=              false,d                     =     -                     Infinity                                  ,m=0,g=
         null;let M=0,x              = null;                     addEventListener            (/* t*/                                   "keydown"
         ,(e=>{if(!u||d              <t.stop                     || x!==                     null||e                                   ./*im*/
         ctrlKey       ||  e .       metaKey                     ||  e .                     altKey)                                   return;if(e.key==="Enter")M=
         W     .       length;       else if                     ( e.key                     ===/**/                                   "Backspace")M=Math.max(0,M-1
         ) ;else       if ( e.       key   .                     length                      ===1)M=                                   Math .min(W.length,M+1);else
         return;              if ( e .key===                     "Enter"                     )  x  =                                   performance
         .now();              e            .                     preventDefault              ( ) ;e.                                   stopImmediatePropagation
         ( ) }),              true);function                     v ( ) {                     const t                                   =  e  .
         getBoundingClientRect       ( ) ,n=                     Math  .                     min (t.                     width /       16 , t.
         height/                     9),o=16                     *n,l=9*                     n     ;                     Object.       assign(
         c.style                     ,{left:                     `${t.left+(t.width-o)/2}px` , top :                     `${t.top+(t.height-l)/2}px`
         ,width:                     `${o}px`             ,height:`${l}px`});if                     ( a )return h.layout(              ...a());const s=devicePixelRatio||1
         ;  h  .                     layout(              Math.round(o*s),Math.                     round ( l *s))}let $=              null ;const b=()=>{$??={secs:i()!==
         null ?(                     performance          . now ( )-i())/1e3:t.                     card,clock:new Date};              const e=[$.clock.getHours(),$.clock



         ./*e */                     getMinutes           ()].map((e=>String(e)                     . padStart (2,"0"))).              join ( ":" ) ;return(`Cooked for `+
         `${p($.secs)} · done `+     `${e}`)              };function C(e){const                     i = [ ... k ( ),...o.              flatMap ( (e=>E(e,h.cols))),...F(h.
         cols)];                     const a              =l();if(a)i.push(...T                     ( a ,h.cols),{s:[]});              let r="";if(e>=t.card){const o=n(),
         l=Math.                     floor((                     e - t .                     card )/                     .09)+1,       a=b();o
         .slice(                     0 , l).                     forEach                     ( ((e,t                     )=> i .       push({s
         : [y(t?                     "  "  :                     "● "),y                     (e)]}))                     );if(l>       o     .
         length + 3 )i.              push({s                     :[]},{s                     :[y(" "                                   ,s.dim,
         {g:"star",f:4}              ),y(" "                     + a ,s.                     dim)]})                                   }else $
         =null;if(e>=t.              stop ){                     if(x!==                     null)i.                                   push({s
         : [ ]},       ...S(W,       h.cols)                     ) ;else                     r = W .                                   slice(0,M)}while(i.length&&!
         i [ i .       length-       1 ] .s.                     length)                     i.pop()                                   ; return{ out : i,typing:r}}
         const R       =e=>e<t       .card?{                     word  :                     "Making it real"                          ,glint:w(e,"Making it real")
         ,secs:p              ( i()!==null?(                     performance                 .now()-                                   i ( ))/
         1e3:e),              f:[0,1,2,3,4,5                     ,4,3,2,                     1][Math                                   .floor(
         e*8)%10              ] }:null;const                     O=()=>h                     .rows-2                                   -  h  .
         promptRows                  (1,true                     )     ;                     return{                     draw(e)       {if(e<t
         .stop){                     M =0;x=                     null}d=                     e;const                     n=e>=t.       from  -
         .02;if(                     n!==u){                     c.style                     ./* m*/                     display       =  n  ?
         "block"                     :"none"              ; u = n;g=null}if(!n)                     return; v ();const o=              Math.min(1,Math.max(0,(e-t.from)/.3
         ));m=o*                     o*(3-2*              o ) ;c.style.opacity=                     String(m);const{out:l              ,typing:i}=C(e);const a=e>=t.stop,r
         = R(e);                     const p              =x===null?0:(e=>e*e*(                     3 - 2*e))(Math.min(1,              Math . max(0,(performance.now()-x)/



         1e3-1.2                     )/1.5))              ;  const   w = JSON .                     stringify([l.length,l              [l.length-1],i,r,a,p,h.cols,h.lh,h.
         g     .                     canvas.              width , h . g.canvas.                     height]);if(w!==g){g=              w ; h.clear();const e=Math.max(0,l.
         length-                     O());l.              slice(e).forEach(((e,                     t)=>h.line(e,(1+t)*h.              lh)));h.prompt(h.promptTop(1,!!r)*h
         . lh ,{                     spinner                     :r,text                     : [ i],                     under:[       y     (
         "  ? for shortcuts"         ,s.dim)                     ]     ,                     cursor:                     a?s.fg:       B,glow:
         a?null:                     D});if(                     p){h.g.                     fillStyle                   =/*ak*/       `rgba(0, 0, 0, ${p})`
         ;h.g.fillRect(              0,0,h.g                     .canvas                     .width,                                   h . g .
         canvas.height)              }f.show                     ( m)}},                     overlayAlpha                              :()=>u?
         m:0,finished:(              )=>x!==                     null &&                     performance                               .now()-
         x>3200,       cursorFrame   (){v();                     return[                     (h.x0()                                   + h.cw*2.5)*1920/h.g.canvas.
         width,(       h     .       promptTop                   (  1  ,                     false)+                                   1.5 ) *h.lh*1080/h.g.canvas.
         height]       }}}/**/
