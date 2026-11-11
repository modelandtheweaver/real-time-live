// Real Time: type.js laid out as art, spelling TYPE. The same code to read: plain/type.js

         const               e             =       "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?'’-:;&/()…× "    ; const  t=[...Array(95)].map(((e,t
         )=>String.fromCharCode(32+t))).join       ( "" )+                     "…×·→°−’↑↓"   ; const  a = [ {name:"sans",              family    :    "Lato"   ,   url   :
         "fonts/Lato-Regular.ttf",chars:e,em       : 128 ,                     pad:26,       blur:9},{name:"mono",family:              "Fira Code"       ,      url      :
                       "fonts/FiraCode-Regular.ttf",chars:                     t,em:96       ,pad:18                     ,blur:6       }  ]  ;
                       export                      function                    breathe       (  )  {                     const e       =   new
                       MessageChannel              ;/*ma*/                     return new    Promise                     ((t=>{e       .port1.
                       onmessage                          =()=>t(       ) ; e .              port2 .                     postMessage   (0)}))}
                       export                             async function                     createType                  ( e ) {       await
                       Promise                            .all(a.       map ( (              async e=>                   { const       t = new
                       FontFace                                  (  e  .                     family , `url(${e.url})` , {              weight:"400"});await t.load(
                       )     ;                                   document                    . fonts .add(t)})));const t=              2048,n=new OffscreenCanvas(8
                       , 8 ) .                                   getContext                  ("2d");let o=0,s=0,l=0;const              r=(e,a)=>{if(o+e>t){o=0;s+=l
                       ; l =0}                                   const n                     ={x:o,y                                   :s};o+=
                       e ; l =                                   Math  .                     max(l,a                                   )     ;
                       return n                                  } ;for(                     const e                                   of a){e
                       . font=                                   `400 ${e.em}px "${e.family}"`;  n .                                   font=e.
                       font;e.                                   cap =n.                     measureText                               ( "H").
                       actualBoundingBoxAscent                   ;  e  .                     ascent=                                   Math  .
                       ceil(e.                                   em*1);e                     ./*ke*/                                   descent=Math.ceil(e.em*.3);e.cellH=
                       e     .                                   ascent+                     e     .                                   descent + 2 *e.pad;e.glyphs={};for(
                       const t                                   of  e .                     chars){                                   const  a =n.measureText(t).width,o=



         Math .ceil(a)+2*e.pad;e.glyphs[t]={       ...r(o,                     e.cellH       ) ,w:o,adv:a}}o=t}const c=r(              16 , 16 ),f=r(128,128);const i=s+l;
         const  u =new OffscreenCanvas(t,i);       const p                     =  u  .       getContext("2d");p.fillStyle              = "#000" ; p . fillRect(0,0,t,i);p.
         textBaseline  =  "alphabetic" ; p .       globalCompositeOperation    =/* i*/       "lighter" ;let x=0;for(const              e of a){p.font=e.font;for(const[t,a
                       ]    of                     Object.                     entries       (  e  .                     glyphs)       ){if(++
                       x%2===0                     ) { p .                     getImageData  (0,0,1,                     1  )  ;       await
                       breathe                     (  )  }                     const n       =a.x+e.                     pad,o=a       . y +e.
                       pad +e.                            ascent;       p     .              filter=                     `blur(${e.blur}px)`;p
                       ./*t */                            fillStyle     =/*re*/              "#00ff00"                   ;  p  .       fillText
                       (t,n,o+                            3 ) ;p.       filter=              "none";                     p     .       fillStyle
                       =/*al*/                                   "#ff0000"                   ;p.fillText(t,n,o)}}p.filter              =  "none"  ; p . fillStyle =
                       "#ff0000"                                 ;  p  .                     fillRect ( c . x,c.y,16,16);              const      y     =    p    .
                       createRadialGradient                      (f.x+64                     ,f.y+64,0,f.x+64,f.y+64,63);              [ [0,1],[.08,.75],[.2,.32],[
                       .45,.09                                   ],[.75,                     .02],[1                                   , 0 ]].
                       forEach                                   ((([e,t                     ] )=>y.                                   addColorStop
                       (  e  ,                                   `rgba(255,0,0,${t})`        ) ));p.                                   fillStyle
                       = y ;p.                                   fillRect                    (f.x,f.                                   y ,128,
                       128 ) ;                                   const d                     =  e  .                                   createTexture
                       ({size:                                   [ t,i],                     format:                                   "rgba8unorm"
                       ,usage:                                   GPUTextureUsage             ./* t*/                                   TEXTURE_BINDING | GPUTextureUsage .
                       COPY_DST                                  |/*im*/                     GPUTextureUsage                           . RENDER_ATTACHMENT } ) ; e .queue.
                       copyExternalImageToTexture                (     {                     source:                                   u } , { texture :d},[t,i]);const m=



         Object . fromEntries (a.map((e=>[e.       name,e]                     ) ) ) ;       function g(e,a,n=0,o="sans")              {const s=m[o],l=a/s.cap,r=[];let c=
         0 ; for ( const  a of e){const e=s.       glyphs[                     a ]||s.       glyphs["?"];r.push({ch:a,x0:              c-s.pad*l,top:-(s.pad+s.ascent)*l,w
         :e.w*l,h:s.cellH*l,uv:[e.x/t,e.y/i,       (e.x+e.                     w)/t,(e       .y+s.cellH)/i]});c+=(e.adv+n              *s.em)*l}const f=c-n*s.em*l;return{
                       quads:r                     ,width:                     f  }  }       const h                     ={solid       :[(c.x+
                       4)/t,(c                     .y+4)/i                     , (c.x+       12)/t,(                     c.y+12)       / i ] ,
                       glow:[f                     .x/t,f.                     y/i,(f.       x+128)/                     t,(f.y+       128)/i]
                       };const                            T =e=>{       const t              = m[e];                     return t      .glyphs
                       [ "M"].                            adv /t.       cap } ;              return{                     texture       :  d  ,
                       layout:                            g,cell:       h     ,              advance                     :T}}
