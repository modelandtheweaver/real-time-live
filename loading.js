// Real Time: loading.js laid out as art, spelling NICE. The same code to read: plain/loading.js

         const t                     =/*ma*/              ("Make a cool demo "+                     "video with amazing "+             "visuals, music that "+/*ke it re*/
         "slaps, and have it "+      "running in real time "+"on "+   "my ")  +                     "ancient laptop. Make no mistakes.";   const    e  =  t  .  indexOf  (
         " Make no mistakes"         );const              n="2.1.309";const o=[                     {        text       :              "/model Opus 5.5" , menu:["/model",
         ("Set the AI model for "+   "Claude Code "+             "(currently Opus "+         "5.5)")                     ],said:       "Set model to Opus 5.5"
         },{text                     :/*al*/                     "/output-style weaver"      ,menu:[                     "/output-style",/* */
         ("List output styles "+     "or switch to "+            "one")]                     , said:                     "Output style set to weaver"
         } ] ;const l=[              ... o,{                     text:t}                     ];const                                   s ={bg:
         "#0e0e0e" ,fg:              "#e6e6e6"                   , dim :                     "#999999"                                 ,faint:
         "#575757"    ,              claude:                     "#d77757"                   ,glint:                                   "#eb9f7f"
         ,  ok :       "#4eba65"     ,white:                     "#ffffff"                   , rule:                                   "#888888" ,sentBg:"#373737",
         menu  :       "#b1b9f9"     ,addBg:                     "#1b3622"                   , add :                                   "#c4ead0" , delBg:"#43202a",
         del   :       "#f0c2c9"     , err :                     "#ff6b6b"                   };const                                   i = 40;const a=12;const r=4;
         const c              = 300;const f=                     3e3   ;                     const h                                   =  6  ;
         const u              =[.8,.025,.03,                     .35 ] ;                     const d                                   = 2.5 ;
         const m              =          t=>                     `${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,"0")}`            ; const
         p =t=>t                     >=76?[y                     (/*ti*/                     "  press "                  ,s.dim)       ,  y  (
         "enter"                     ,s.fg,{                     b:true}                     ) , y (                     " or ",       s.dim),
         y     (                     "click"                     ,s.fg,{                     b:true}                     ) , y (       (" to send it: the "+
         "film plays, with "+        "sound, full "+      "screen"),s.dim)]:[y(                     "  ",s.dim),y("tap",s              . fg , {b:true}),y(" or ",s.dim),y(
         "enter"                     ,s.fg,{              b  :  true  } ) , y (                     ": the film, with sound"           , s . dim ) ] ; const  g = t=>t<60?
         `${Math.floor(t)}s`         :/*me*/              (`${Math.floor(t/60)}m `+                 `${Math.floor(t%60)}s`)            ;const w=(t,e)=>Math.floor(t*8)%(e.



         length+                     6  )  ;              function x(t,e){const                     n = [ ];let o="";for(              const  l  of t.split(" ")){if(o&&o.
         length+                     1 + l .              length>e){n.push(o);o                     =  l  } else  o = o ?              `${o} ${l}` : l } return[ ... n,o]}
         function                    M(t,e){              const  n=t.search(new                     RegExp              (              `\\bfn ${e}\\(` ));if(n<0)return"";
         const o                     =  t  .                     lastIndexOf                 ("\n",n                     )+1;let       l=0,s=t
         ./*  */                     indexOf                     ("{",n)                     ;for(;s                     <  t  .       length;
         s++){if                     ( t [s]                     ==="{")                     l++   ;                     else if       ( t [s]
         ==="}"&&--l===              0     )                     break}                      return t                                  .slice(
         o,s+1)}const y              =(t,e=s                     .fg,n={                     })=>({t                                   :t,c:e,
         ...n});const v              ={" ":0                     ,"▘":1,                     "▝" :2,                                   "▀" :3,
         "▖" :4,       "▌" :5,       "▞" :6,                     "▛" :7,                     "▗" :8,                                   "▚" :9,"▐":10,"▜":11,"▄":12,
         "▙":13,       "▟":14,       "█":15}                     ; const                     b  =  [                                   " ▐▛███▛█"  ,  "▝▜██████▀" ,
         " ▝▝   ▝▝ "   ];const       k =(t,e                     )=>[...                     t].map(                                   ( t=>y("",e,{g:"quad",q:v[t]
         ??0})))              ;const $=()=>[                     ...[[y(                     "Claude Code"                             ,s.fg,{
         b:true}              ),y(` v${n}`,s                     .dim)],                     [  y  (                                   "Opus 5.5 · Claude Max"
         ,s.dim)              ]   ,  [  y  (                     "~/real_time"               ,s.dim)                                   ]].map(
         ( ( t,e                     )=>({s:                     [...k(b                     [ e ] .                     padEnd(       11 ),s.
         claude)                     ,...t]}                     ))),{s:                     [ ] }];                     const S       = ( t,e
         )=>x(t,                     e - 4).                     map(((t                     ,e)=>({                     s:[e?y(       "  "):y
         ( "",s.                     dim,{g:              "chevron"}),...e?[]:[                     y(" ")],y(t,s.white)]              ,bg:s.sentBg,full:true})));const T=
         (t,e,n=                     s.fg)=>              x(t,e-4).map(((t,e)=>                     ({s:[y(e?"  ":"● ",n)              , y ( t , n ) ] } ) ) ) ; const  C=
         ("On it. I'll build it "+   "here, on this "+    "machine's GPU, as it "+                  "plays.");const R=t=>              ( { s : [ y ( "  "),y(" ",s.dim,{g:



         "corner"                    } ) ,y(              "  " + t , s.dim)]});                     const E=(t,e)=>[{s:[]              },...S(t.text,e),R(t.said)];const F
         =e=>[{s                     : [ ]},              ...S(t,e),{s:[]},...T                     ( C,e),{s:[]}];let P=              null ;const I=()=>P??=new FontFace(
         "Fira Code"                 ,/*ma*/              "url(fonts/FiraCode-Regular.ttf)"         ) . load ().then((t=>              document.fonts.add(t))).catch((()=>
         { } ));                     function                    O(t,e){                     if (!e)                     return{       canvas:
         t,show:                     ()=>{}}                     ; const                     n = new                     OffscreenCanvas(1,1),
         o = t .                     getContext                  (/*ke*/                     "bitmaprenderer"            )     ;       return{
         canvas:n,show:              ( ... t                     )=>   {                     const l                                   =  n  .
         transferToImageBitmap       ();e(l,                     ...t);o                     ./* i*/                                   transferFromImageBitmap
         (l)}}}function              A ( t){                     const e                     =  t  .                                   getContext
         ("2d",t       instanceof    OffscreenCanvas             ?     {                     willReadFrequently                        :true}:undefined);const n={g
         : e,lh:       20 ,fs:       14,cw:8                     , cols:                     120   ,                                   rows:i};n.layout=(o,l)=>{if(
         t.width       !==o||t       .height                     !==l){t                     .width=                                   o;t.height=l}n.lh=Math.floor
         (l/i);n              .fs=Math.round                     ( n.lh*                     .7 );e.                                   font  =
         (`${n.fs}px "Fira `+ `Code", ui-monospace, `+           `monospace`)                ;n.cw=e                                   ./*t */
         measureText          ("M").width;n.                     cols  =                     Math  .                                   max(40,
         Math  .                     floor(o                     /n.cw)-                     2 ) ;n.                     rows  =       Math  .
         floor(l                     /n.lh)}                     ;  n  .                     clear=(                     )=> {e.       fillStyle
         =s.bg;e                     ./*re*/                     fillRect                    (0,0,t.                     width,t       .height
         ) ; e .                     textBaseline         = "middle" ; e .font=                     (`${n.fs}px "Fira `+               `Code", ui-monospace, `+/*al time*/
         `monospace`)                }     ;              function  o(t,o,l,s){                     const{cw:i,lh:a,fs:r}              =n,c=t+i/2,f=o+a/2,h=r*.5;const u=[
         1,4,8,6                     ,8,8][l              ] , d=[.2,.75,.85,.9,                     .95,1][l]*h,m=[0,.16,              .08,.14,.18,.26][l]*h;e.fillStyle=s



         ; if (u                     ===1){e              .beginPath();e.arc(c,                     f , d,0,Math.PI*2);e.              fill();return}for(let t=0;t<u;t++){
         const n                     =t*Math              . PI*2/u+(u===4?Math.                     PI/4:0);e.beginPath()              ;e.ellipse(c+Math.cos(n)*d/2,f+Math
         .sin(n)                     *d/2,d/              2,m,n,0,Math.PI*2);e.                     fill()}}function l(t,              o , l ) {const{cw:s,lh:i,fs:a}=n;e.
         strokeStyle                 = l ;e.                     lineWidth                   = Math.                     max(1,a       *.07);e
         ./*  */                     beginPath                   ( ) ;e.                     moveTo(                     t+s*.35       ,o+i*.1
         ) ; e .                     lineTo(                     t+s*.35                     ,o+i*.5                     ) ; e .       lineTo(
         t+s*1.1,o+i*.5              ) ; e .                     stroke(                     )     }                                   function
         a(t,o,l){const              { cw:s,                     lh:i,fs                     :a}=n;e                                   ./*ma*/
         strokeStyle=l;              e     .                     lineWidth                   = Math.                                   max(1.5
         ,a*.16)       ;  e  .       lineJoin                    =/*ke*/                     "miter"                                   ;e.beginPath();e.moveTo(t+s*
         .22,o+i       *.27);e       .lineTo                     ( t +s*                     .78,o+i                                   * .5 );e.lineTo(t+s*.22,o+i*
         .73);e.       stroke(       )     }                     function                    r(t,o,l                                   ,s){const{cw:i,lh:a}=n,r=[t,
         t+i/2,t              + i].map(Math.                     round),                     c=[o,o+                                   a/2,o+a
         ] .map(              Math.round);e.                     fillStyle                   =s;for(                                   let t=0
         ; t <4;              t++){const n=t                     & 1,o=t                     >>1;if(                                   l&1<<t)
         e     .                     fillRect                    (r[n],c                     [o],r[n                     +1]-r[n       ],c[o+1
         ]-c[o])                     }     }                     function                    c(t,o,l                     , s ) {       const {
         cw:i,lh                     :a,fs:r                     }=n,c=o                     +a/2;e.                     strokeStyle   = s ;e.
         lineWidth                   = Math.              max ( 1 , r * .07);e.                     beginPath();e.moveTo(              t,c);e.lineTo(t+l*i,c);e.stroke()}n
         . x0 =(                     )=>n.cw              ; n .line=(t,i,f=4,h=                     null)=>{const{cw:u,lh              : d , fs : m ,cols:p}=n;if(t.bg){e.
         fillStyle                   = t.bg;              if(t.full)e.fillRect(                     n .x0(),i,u*p,d);else              e.fillRect(n.x0()+u*10,i,u*(p-10),d



         )}let g                     =n.x0()              ;for(const n of t.s){                     if(n.g==="star")o(g,i              ,n.f??f,n.c);else if(n.g==="corner"
         )l(g,i,                     n . c);              else   if ( n . g ===                     "chevron")a(g,i,n.c);              else if(n.g==="quad")r(g,i,n.q,n.c)
         ;  else                     if(n.g)              c ( g ,i,n.n||1,n.c);                     else if(n.glint&&h!==              null ){[...n.t].forEach(((t,o)=>{e.
         fillStyle                   = Math.                     abs(o-h                     )<=1?s.                     glint:n       . c ;e.
         fillText                    (t,g+o*                     u,i+d/2                     ) } ))}                     else if       (n.t){e
         ./* i*/                     fillStyle                   =n.c;if                     (n.b)e.                     font  =       (`600 ${m}px "Fira `+
         `Code", ui-monospace, `+    `monospace`)                ;  e  .                     fillText                                  ( n .t.
         length >p?n.t.              slice(0                     ,p):n.t                     ,g,i+d/                                   2);if(n
         . b ) e .font=              (`${m}px "Fira Code", `+    `ui-monospace, `+           `monospace`)                              }g+=(n.
         g?n.n||       1 :n.t.       length)                     *u}};n.                     prompt=                                   ( t ,{spinner:o=null,menu:l=
         null  ,       text:i=       [ "" ],                     under:a                     = [ y (                                   "  ? for shortcuts",s.dim)],
         cursor:       r=s.fg,       glow:c=                     null  }                     )=>   {                                   const {cw:f,lh:h}=n;if(o){n.
         line({s              : [ y ( " ",s.                     claude,                     {  g  :                                   "star"}
         ) , y (              ` ${o.word}…`,                     s     .                     claude,                                   {glint:
         true}),              y            (                     ` (${o.secs})`              ,s.dim)                                   ]},t,o.
         f , o .                     glint==                     null  ?                     null:o.                     glint+1       );t+=2*
         h}if(l)                     n.line(                     { s:[y(                     "" , s.                     menu,{g       :/*t */
         "chevron"                   } ) ,y(                     " "+l[0                     ]     .                     padEnd(       28 ),s.
         menu),y                     (l[1],s              .menu)]},t-h);n.line(                     { s :[y("",s.rule,{g:              "h",n:n.cols})]},t);t+=h;let u=null
         ;  i  .                     forEach              (((o,l)=>{n.line({s:[                     l?y("  "):y("",o?s.fg              : s .dim,{g:"chevron"}),...l?[]:[y(
         " ")],y                     (o,s.fg              ) ] } , t );if(l===i.                     length-1&&r){const l=              n.x0()+f*(2+o.length);u=[l+f/2,t+h/



         2 ] ;e.                     save();              if(c){e.shadowColor=c                     ;e.shadowBlur=h*.9}e.              fillStyle=r;e.fillRect(l,t+h*.12,f,
         h*.76);                     e     .              restore ()}t+=h}));n.                     line({s:[y("",s.rule,              {g:"h",n:n.cols})]},t);t+=h;n.line(
         {s:a},t                     )     ;              return{y:t+h,at:u}};n                     .promptRows=(t,e)=>(e              ?2:0)+t+3;n.promptTop=(t,e)=>n.rows
         -  n  .                     promptRows                  ( t,e);                     return n                    }export       function
         createLoading               (     {                     onSend:                     n=()=>{                     },size:       i=null,
         onDrawn                     :v=null                     ,typist                     :b=true                     ,begun:       k=false
         }={}){const S=              document                    ./*re*/                     createElement                             (/*al*/
         "canvas" ) ;S.              style .                     cssText                     =/* t*/                                   `position:fixed;inset:0;width:100%;height:100%;z-index:10;cursor:${b?"pointer":"text"};background:`
         +s.bg;document              . body.                     append(                     S);I();                                   const C
         =O(S,v)       ,R=A(C.       canvas)                     ,P=R.g;                     let  B=                                   true,D=null;const W=$(),L=[]
         ;let q=       "Reading"     ; const                     z=(t,e=                     {})=>L.                                   push ( { s :t,verb:q,...e});
         const K       =t=>T(t       ,R.cols                     )     .                     forEach                                   ((t=>L.push({...t,verb:q})))
         ; const              j=(t,e)=>z([y(                     "● ",s.                     ok),y(t                                   ,s.fg,{
         b:true}              ),y(`(${e})`)]                     );const                     H=(t,e=                                   s . dim
         )=>z([y              ("  "),y(" ",e                     , { g :                     "corner"                                  } ) ,y(
         "  "+t,                     e ) ]);                     const J                     =(t,e=s                     .dim)=>       z ( [y(
         "     "                     +t,e)])                     ; const                     N=(t,e=                     1 )=>t.       split (
         "\n" ).                     forEach                     ( ((t,n                     )=>z([y                     (String       ( e+n).
         padStart                    ( 10 )+              "  " ,s.faint),y(t,s.                     dim)])));const U=()=>              z ( []);const _=new Set,G={};let Q=
         null,V=                     "",X=0,              Y=0,Z=0,tt=null;const                     et=(t,e)=>G[t].slice(              0,e).split("\n").length;function nt
         (t){for                     ( const              e         of        [                     "shaders/real.wgsl" ,              "shaders/land.wgsl"               ,



         "shaders/shadow.wgsl"       ,/*im*/              "shaders/facade.wgsl"                     ,"shaders/path.wgsl"]              ) { const n=G[e]?M(G[e],t):"";if(n)
         return[                     e,et(e,              G [e].indexOf(n)),n]}                     return null}const ot=              performance.now();const lt={read(t,
         e ) {q=                     "Reading"            ;j("Read",t);H(e);U()                     },module(t,e){Ct.push              ( [ Math .round(performance.now()),
         "module"                    ,t]);q=                     "Compiling"                 ; for (                     const[t       ,n]of e
         ){if(_.                     has(t))                     continue;                   _.add(t                     );G[t]=       n ; j (
         "Write"                     , t);H(                     (`Wrote `+                  `${n.split("\n").length} `+ `lines to `+  `${t}`)
         );N(n);U();if(              t     .                     endsWith                    (/*e */                                   "facade.wgsl"
         ) ) { Q=[...n.              matchAll                    (/* m*/                     /const (F_\w+) = (\d+)u;/g                )].map(
         (t=>[t[1],+t[2              ]]));V=                     n.split                     ("\n").                                   find ((
         t=> t .       startsWith    (/*ak*/                     "override FEAT"             )))||""                                   } } } , plan ( t,e,n){if(!t)
         return;       const o       ={asked                     :/*e */                     "As the address asks,"                    ,        remembered        :
         "As last time on this machine,",                        windows                     :/*it*/                                   ("Chrome on Windows "+/* r*/
         "compiles shaders "+ "slowly, "+                        "so") ,                     capped:                                   ("At this size it "+
         "costs the frames "+ "little, "+                        "so") ,                     slow  :                                   (`The shaders took `+
         `${(n/1e3).toFixed(0)} `+                               `s to compile here, `+      `so`)};                                   K     (
         (`${o[e]??"So"} I'll `+     `make one mix of `+         `every feature `+           `instead of one for `+      `each scene: a much `+
         `shorter `+                 `wait, `)                   +/*ea*/                     `the frames a little slower.`);U()}       ,mix(t,
         e ) {q=                     "Specialising"              ; X++ ;                     const n                     =(Q||[]       )     .
         filter(                     ( ([,e]              )=>t&e)).map((([t])=>                     t));const o=String(V?              et  (  "shaders/facade.wgsl"  , G [
         "shaders/facade.wgsl"       ]     .              indexOf ( V ) ) : 1).                     padStart ( 10 ) ; j (              "Update" ,"shaders/facade.wgsl");H(
         ("Updated "+                "shaders/facade.wgsl "+                                        "with 1 addition and "+            "1 "+"removal"));z([y(o+" - ",s.del



         ),y(V,s                     .del)],              {bg:s.delBg});z([y(o+                     " + " , s . add ) ,y(              (`override FEAT: u32 = `+/*l time*/
         `${n.join(" | ")||"0u"};`)  ,s.add)              ] ,{bg:s.addBg});U();                     const l=[...new Set(e              . map ( ( t=> t . entry ) ) ) ] ;K(
         (`Compiled ${e.length} `+   `kernels for that mix `+                                       `(${l.join(", ")}):`)              ) ;for(const t of l){const e=nt(t);
         if(e){H                     (/*  */                     `${e[0]}:${e[1]}`           ,  s  .                     faint);       N(e[2],
         e[1])}}                     U ( )},                     frame(t                     , e,n){                     Ct.push       ([Math.
         round (                     performance                 .now())                     ,/*ma*/                     "frame"       ,t]);q=
         "Rendering"  ;              Y++;if(                     e!==tt)                     { if(tt                                   !==null
         ) U ();tt=e;K(              (`Drawing ${e} once, `+     `off screen, so `+          `nothing's done for `+                    `the first time on `+
         `the `+/*ke */              `clock:`)                   ) ; H (                     `${m(t)}  ✓  ${n}`                        ) }else
         J     (       `${m(t)}  ✓  ${n}`)},                     print(t                     ,e,n){q                                   ="Developing";Z++;if(t===0){
         U ();K(       (`Developing the `+                       `bridge's ${e} prints `+    `from this run's own `+                   `frames:`)    )    ;   H   (
         `print ${t+1} of ${e}  ✓  ${m(n)}`)                     }else J                     (/*it*/                                   `print ${t+1} of ${e}  ✓  ${m(n)}`
         )  }  ,              ready(){U();D=                     (`Ready in `+               `${((performance.now()-ot)/1e3).toFixed(1)} `+
         `s: ${_.size} shader `+                                 `files compiled, `+         `${X} `)                                  +/* r*/
         (`mixes of the city's `+                                `kernels, ${Y} `+           `moments drawn, ${Z} `+                   `prints developed. `+
         `Here it is, in real `+     `time.`)                    ; K(D);                     ut=wt()                     }     ,       summary
         :()=>D,                     sentAt:                     ()=>ht,                     fail(t)                     {  dt =       true;W.
         push({s                     : [ ]},                     ... T (                     `Error: ${t}`               ,R.cols       ,s.err)
         ) },get                     up ( ){              return B } ,cut:null,                     remove ( ){B=false;S.              remove  ( ) ; removeEventListener (
         "keydown"                   ,  xt ,              true)},canvas:S,stats                     : ( )=>Tt,log:()=>Ct,              text :()=>L.map((t=>(t.s||[]).map((
         t=> t.t                     ??"")).              join("")))};let st;lt                     .cut=new Promise((t=>              {st=t}));let it=0,at=0,rt=false,ct=



         0 , ft=                     null,ht              = null , ut =null,dt=                     false,mt=wt();let pt=              b , gt = wt ( )+u[0];function wt(){
         return performance          .now()/              1e3}function xt(t){if                     (!B||t.key==="Escape"              )return;t.stopImmediatePropagation(
         );if(ft                     !==null              || rt ||t.ctrlKey||t.                     metaKey || t .altKey)              return; if ( t . key ==="Enter"){t.
         preventDefault              ( );if(                     dt    )                     return;                     n();if(       at >=l[
         it  ] .                     text  .                     length)                     yt ( );                     else{rt       = true;
         ct=wt()                     }/*ea*/                     return}                     if ( t.                     key ===       "Backspace"
         ){pt=false;at=              Math  .                     max (0,                     at-1);t                                   ./*l */
         preventDefault              (  )  ;                     return}                     if ( t.                                   key   .
         length !== 1 )              return;                     t     .                     preventDefault                            ( );pt=
         false ;       mt=wt()       ; const                     e=l[it]                     .text,o                                   =e[at];at=Math.min(e.length,
         at+(o&&       t .key.       toLowerCase                 ()===o.                     toLowerCase                               ()?1:3))}function Mt(){if(ft
         !==null       || rt||       dt    )                     return;                     n();rt=                                   true   ;  ct  =  wt  (  )  }
         addEventListener     ("keydown",xt,                     true);S                     ./*ti*/                                   addEventListener
         (/*me*/              "pointerdown",                     Mt  ) ;                     function                                  yt(){if
         ( it<o.              length){W.push                     (...E(o                     [it],R.                                   cols));
         it++;at                     =  0  ;                     return}                     ft=wt()                     ;  ht =       performance
         .now();                     W.push(                     ...F(R.                     cols))}                     let vt=       0,bt=a,
         kt=null                     ;/*  */                     function                    $t(t,e)                     { if(ft       ===null
         )/*ma*/                     return;              const n=e-ft;if(ut===                     null||dt){bt=Math.min              ( a * Math . exp(n/r),c);const e=L.
         length-                     Math  .              min(f,L.length/2);vt=                     Math.max(vt,Math.min(              vt+bt*t,e));return}if(!kt){const t=
         L     .                     length-              vt,o=Math.max(d,h-n),                     l =Math.max(bt,a);let              s=Infinity;if(t>l*o){let e=Math.log



         (.001),                     n=Math.              log(1e3);for(let s=0;                     s<60;s++){const s=(e+              n ) / 2 ,i=Math.exp(s);if(l*i*Math.
         expm1(o                     /i)>t)e              = s ;else n=s}s=Math.                     exp((e+n)/2)}kt={at:e              ,from:vt,vr:l,T:s,R:t,D:o}}const o=
         e-kt.at                     ; const              l=kt.T===Infinity?kt.                     R *o/kt.D:kt.vr*kt.T*              Math . expm1 ( o / kt.T);bt=kt.T===
         Infinity                    ? kt.R/                     kt.D:kt                     .  vr *                     Math  .       exp (o/
         kt .T);                     vt=Math                     .min(L.                     length,                     kt.from       +l);if(
         vt >=L.                     length)                     st ( )}                     const                       St=()=>       { if(i)
         return R     .              layout(                     ...i())                     ; const                                   t     =
         devicePixelRatio            || 1;R.                     layout(                     Math  .                                   round (
         innerWidth*t),              Math  .                     round (                     innerHeight                               * t))};
         const         Tt =[],       Ct =[];                     let Rt=                     null,Et                                   = "start" ,Ft=null;lt.stage=
         t=>{Et=       t  }  ;       function                    Pt (n){                     if (!B)                                   return;requestAnimationFrame
         ( Pt );       const i       =n/1e3,                     a=Rt===                     null?1/                                   60 : Math.min(.1,i-Rt);if(Rt
         !==null              )Tt.push([Math                     .round(                     n),Math                                   .round(
         (i-Rt)*              1e4 )/10,Et]);                     Rt=i;St                     ( );if(                                   rt &&ft
         ===null              ){const t=l[it                     ].text,                     n=it===                                   o     .
         length;                     while (                     at < t.                     length                      &&i>=ct       ) { ct=
         Math  .                     max(ct,                     i)+(n&&                     at===e?                     .7:.022       + .02 *
         Math  .                     random(                     ));at++                     } if(at                     >=  t .       length
         &&i>=ct                     +(n?.15              :.3)){yt();ct=i+.35}}                     if(pt&&!rt&&ft===null              &&!dt){const t=l[it].text,n=it===o.
         length;                     while (              at <t.length&&i>=gt){                     gt =Math.max(gt,i)+(n              &&at===e?.8:u[1]+u[2]*Math.random()
         );at++}                     if ((!n              ||k)&&at>=t.length&&i                     >=gt+(n?.9:u[3])){yt(              ) ; gt =i+u[3]}}$t(a,i);const{lh:r,



         cols:c,                     rows:f}              =R;const h=[0,1,2,3,4                     , 5 , 4 ,3,2,1][Math.              floor(i*8)%10];const d=ft===null?x(
         l [it].                     text  .              slice(0,at),c-6):[""]                     ; const  m = f - 2-R.              promptRows ( d . length,ft!==null);
         const M                     =  W  .              length+vt;const v=bt*                     a ,$=v<.6?1:Math.min(              14 , 1 + Math.round((v-.6)*r/(2.5*(
         devicePixelRatio            ||1))))                     ; const                     S = kt?                     "Making it real": L [
         Math  .                     min (L.                     length-                     1,Math.                     floor (       vt))]?.
         verb ??                     "Thinking"                  ; const                     T=ft===                     null&&!       rt &&i-
         mt > 6,E=ft===              null &&                     at>0?l[                     it  ] .                                   menu  :
         null ;const F=              ft  ===                     null  ?                     null:g(                                   i-ft),I
         =F===null?null              :w(i,S)                     ; const                     O=b&&!k                                   &&ft===
         null&&!       rt&&!dt       &&it===                     o     .                     length                                    && at >= t.length;const A=O?
         Math  .       round (       10 +10*                     Math  .                     sin (i*                                   Math . PI *1.6)):-1;const D=
         JSON  .       stringify     ([A,M,$                     >1?v:0,                     F   ===                                   null ? 0 : h ,I,d,S,F,T,E,W.
         length,              m , c ,r,dt,P.                     canvas.                     width,P                                   .canvas
         .height              ] );if(D===Ft)                     return;                     Ft=D;R.                                   clear()
         ;P.save              ();P.beginPath                     ( ) ;P.                     rect(0,                                   r , P .
         canvas.                     width,m                     * r);P.                     clip();                     P     .       globalCompositeOperation
         = $ >1?                     "lighter"                   :/*ke*/                     "source-over"               ;  P  .       globalAlpha
         = Math.                     min (1,                     1.8/$);                     for(let                     t=0;t<$       ; t++){
         const e                     = Math.              max(W.length,M-v*t/$)                     , n =Math.max(0,e-m);              for(let t=Math.floor(n);t<Math.ceil
         (e);t++                     ){const              e=t<W.length?W[t]:L[t                     - W . length];if(e)R.              line(e,(1+t-n)*r,h)}}P.restore();R.
         prompt(                     R     .              promptTop(d.length,ft                     !== null)*r,{spinner:              ft ===null?null:{word:S,secs:F,f:h,



         glint:I                     },menu:              E ,text:d,under:ft===                     null && b ?p(c):[y(T?              ("  type your prompt, "+/* it rea*/
         "then enter to "+           "send")              :"  ? for shortcuts",                     s .dim)]});if(O)It(A/              20 , c);C.show(n)}function It(t,e){
         const n                     =  P  .              canvas . width , o=P.                     canvas.height,l=Math.              round(R.fs*(e>=76?2.2:1.6));const i
         =e>=76?                     "press enter or click to play":/**/                     "tap to play"               ,  a  =       "the film, with sound"
         ;P.save                     ( ) ;P.                     textAlign                   =/*l */                     "center"      ;  P  .
         textBaseline                =/*ti*/                     "middle"                    ;P.font                     =/*me*/       (`600 ${l}px "Fira `+
         `Code", ui-monospace, `+    `monospace`)                ; const                     r = P .                                   measureText
         ( i ).width+l*              2.2,c=l                     *3.4,f=                     (n-r)/2                                   , h =o*
         .42 - c / 2;P.              fillStyle                   =s.bg;P                     ./*  */                                   fillRect
         (f,h,r,       c ) ;P.       globalAlpha                 = .45 +                     .55*t;P                                   . strokeStyle = s . ok ; P .
         lineWidth     = Math.       max(1,l                     /12);P.                     strokeRect                                (f,h,r,c);P.fillStyle=s.ok;P
         ./*ma*/       shadowColor   =s.ok;P                     ./*ke*/                     shadowBlur                                =l*.6*t;P.fillText(i,n/2,h+c
         *.42);P              .shadowBlur=0;                     P     .                     globalAlpha                               = 1 ;P.
         font  =              (`${Math.round(l*.5)}px `+         `"Fira Code", `+            `ui-monospace, `+                         `monospace`)
         ;  P  .              fillStyle = s.                     dim ;P.                     fillText                                  (a,n/2,
         h+c*.76                     ) ; P .                     restore                     (  )  }                     requestAnimationFrame
         ( Pt );                     return lt                   } const                     B     =                     "#8cc4ff"     ,  D  =
         "#4f9dff"                   ; const                     W     =                     "Nice";                     export        function
         createCredits               ({film:              t , times : e,card:n,                     summary : l=()=>null,              sentAt : i = ( )=>null,size:a=null,
         onDrawn                     :r=null              } ){const c=document.                     createElement       (              "canvas"  ) ; c . style . cssText =
         "position:fixed;z-index:9;pointer-events:none;display:none;background:"                    + s.bg;document.body.              append(c);I();const f=O(c,r),h=A(f.



         canvas)                     ;let u=              false,d=-Infinity,m=0                     , p = null;let x=0,M=              null ; addEventListener("keydown",(
         t=>{if(                     !u||d<e              . stop ||M!==null||t.                     ctrlKey||t.metaKey||t              .altKey)return;if(t.key==="Enter")x
         =  W  .                     length;              else  if ( t . key===                     "Backspace" ) x=Math.              max(0,x-1);else if(t.key.length===1
         )x=Math                     .min(W.                     length,                     x + 1);                     else          return;
         if ( t.                     key ===                     "Enter"                     )  M  =                     performance   .now();
         t     .                     preventDefault              ( ) ;t.                     stopImmediatePropagation    ( ) }),       true );
         function  v(){              const e                     =  t  .                     getBoundingClientRect                     ( ) ,n=
         Math . min (e.              width /                     16 , e.                     height/                                   9),o=16
         * n , l = 9*n;              Object.                     assign(                     c.style                                   ,{left:
         `${e.left+(e.width-o)/2}px` , top :                     `${e.top+(e.height-l)/2}px` ,width:                                   `${o}px` ,height:`${l}px`});
         if ( a)       return h      .layout                     (...a()                     );const                                   s = devicePixelRatio || 1;h.
         layout(       Math  .       round(o                     * s ) ,                     Math  .                                   round(l*s))}let b=null;const
         k=()=>{              b ??={secs:i()                     !==null                     ?     (                                   performance
         .now()-              i ( ) )/1e3:e.                     card  ,                     clock :                                   new/**/
         Date };              const  t = [b.                     clock .                     getHours                                  ( ) ,b.
         clock .                     getMinutes                  ()].map                     ( ( t=>                     String(       t  )  .
         padStart                    (2,"0")                     )).join                     ( ":");                     return(`Cooked for `+
         `${g(b.secs)} · done `+     `${t}`)                     }     ;                     function                    C ( t){       const i
         =[...$(                     ),...o.              flatMap ( ( t=>E(t,h.                     cols))),...F(h.cols)]              ; const a=l();if(a)i.push(...T(a,h.
         cols),{                     s:[]});              let r="";if(t>=e.card                     ){const o=n(),l=Math.              floor ( ( t-e.card)/.09)+1,a=k();o.
         slice(0                     , l ) .              forEach ( ( (t,e)=>i.                     push ( { s:[y(e?"  ":              "● " ),y(t)]})));if(l>o.length+3)i.



         push({s                     :[]},{s              : [ y ( " ",s.dim,{g:                     "star",f:4}),y(" "+a,              s.dim)]})}else b=null;if(t>=e.stop)
         { if (M                     !==null              )i.push({s:[]},...S(W                     , h .cols));else r=W.              slice ( 0 ,x)}while(i.length&&!i[i.
         length-                     1 ] .s.              length ) i . pop ( );                     return{out:i,typing:r              } } const  R = t=> t <e.card?{word:
         "Making it real"            ,glint:                     w ( t ,                     "Making it real"            ),secs:       g ( i()
         !==null                     ?     (                     performance                 .now()-                     i ( ))/       1e3:t),
         f:[0,1,                     2,3,4,5                     ,4,3,2,                     1][Math                     .floor(       t*8)%10
         ] }:null;const              P=()=>h                     .rows-2                     -  h  .                                   promptRows
         ( 1 , true ) ;              return{                     draw(t)                     {if(t<e                                   .stop){
         x=0;M=null}d=t              ; const                     n=t>=e.                     from  -                                   .02;if(
         n!==u){       c.style       ./* i*/                     display                     =  n  ?                                   "block":"none";u=n;p=null}if
         ( ! n )       return;       v ( ) ;                     const o                     = Math.                                   min(1,Math.max(0,(t-e.from)/
         .3));m=       o*o*(3-       2*o);c.                     style .                     opacity                                   = String ( m ) ;const{out:l,
         typing:              i }=C(t);const                     a=t>=e.                     stop,r=                                   R ( t);
         const g              = M===null?0:(                     t=>t*t*                     (3-2*t)                                   )(Math.
         min (1,              Math . max(0,(                     performance                 .now()-                                   M)/1e3-
         1.2 ) /                     1.5 ));                     const w                     = JSON.                     stringify     ( [ l .
         length,                     l [ l .                     length-                     1],i,r,                     a ,g,h.       cols,h.
         lh,h.g.                     canvas.                     width,h                     .  g  .                     canvas.       height]
         ) ;if(w                     !==p){p              =w;h.clear();const t=                     Math.max(0,l.length-P              ( ) );l.slice(t).forEach(((t,e)=>h.
         line(t,                     (1+e)*h              . lh ) ));h.prompt(h.                     promptTop(1,!!r)*h.lh              , { spinner : r ,text:[i],under:[y(
         "  ? for shortcuts"         ,s.dim)              ] , cursor :a?s.fg:B,                     glow:a?null:D});if(g)              {    h    .   g   .   fillStyle   =



         `rgba(0, 0, 0, ${g})`       ; h .g.              fillRect ( 0 , 0,h.g.                     canvas . width , h.g.              canvas . height ) } f . show (m)}},
         overlayAlpha                :()=>u?              m:0,finished:()=>M!==                     null&&performance.now              ()-M>3200,cursorFrame(){v();return[
         (h.x0()                     + h.cw*              2.5)*1920/h.g.canvas.                     width,(h.promptTop(1,              false ) +1.5)*h.lh*1080/h.g.canvas.
         height]                     }}}/**/
