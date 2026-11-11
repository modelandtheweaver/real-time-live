// Real Time: main.js laid out as art, spelling PLAY PAUSE REW 60 FPS. The same code to read: plain/main.js

         import  { Sync  as  e } from              "./sync.js"                                      ; import{createGfx as              t,APART                     as  n }
         from  "./gfx.js"  ; import {              createType                                       as  a , breathe as s}              from                        "./type.js"
         ; import { createScene as r}              from                                             "./scenes/opening.js"              ;import                     {/*ma*/
         createReview                as  o }       from                                      "./review.js"               ;import       {/*ke*/                     createLoading
         as  i ,                     createCredits as  c }                                   from                        "./loading.js";import                     {  work
         as  l }                     from          "./jobs.js"                               ; const                     u = new       URLSearchParams             (/* i*/
         location                    .search       );const                                   f =2e4;                     const m              =/*t */       "realTime.plan"
         ; const                     d=u.get       (/*re*/                                   "later"                     )!=="0"              ; const       h = {};
         const p                     =e=>{h[       e]=Math                                   .round(                     performance          .now())       ;  j ?.
         stage (e)};const g=document.              getElementById                            (  "c"  )  ;  const  w = document .                     getElementById
         ( "hud" ) ;const y=document.              getElementById                            ( "start");const b=u.get("audio")||                     "audio/"
         +    encodeURIComponent    (              "Real_Time (Remastered).mp3"              ) ;const x=u.has("still")?Number(u.                     get   (
         "still"                                   )):null                                   ; const                     k=u.get                     ("loop"
         )    ?.                                   split (                                   "-" ) .                     map   (                     Number)
         ; const                                   A = new                                   AudioContext                (     {                     latencyHint
         :/*al*/                                   "playback"                                }  )  ;                     function                    v(){if(
         document                                  ./* t*/                                   fullscreenElement           ||/*i*/                     innerWidth
         >=/*m*/                                   screen.                                   width&&                     innerHeight                 >=/*e*/
         screen.                                   height   )   return;   document   .       documentElement             ./*  */                     requestFullscreen
         ?. ( ).                                   catch((()=>{}))}const j=!navigator.       gpu||u.                     has   (                     "capture"
         )||x!==                                   null||u.has("t")||k?null:i({onSend:       ()=>{A.                     resume(                     );v()},



   typist:!u.has("type")});                  if ( j)y.remove();            function                P (e){            const   t  =  document .      getElementById("elsewhere");if
   (!t||!t.hidden)return;t.                  querySelector    (            ".why"                  )    .            textContent=e;const n=t.      querySelector("iframe");n.src=
   n    .                  dataset     .src;j                  ?./**/      remove                  ( );y.      remove                              ( );t.
   hidden                  =false      }/*m*/                  function    T(e,t=                  e){if(      j ) j.                              fail(e
   );else                  y    .      textContent             =e;P(t      )    ;                  throw new   Error(                              e)}if(
   !/*a*/                  navigator   .gpu)T                  (/*k*/      ("This needs WebGPU "+  "(Chrome or Edge "+                             "113+, Safari 26, "+
   "Firefox 141+ on "+/*e*/            "Windows).")                 ,      "this browser doesn't offer WebGPU."      ) ; const  M=await            navigator    .   gpu   .
   requestAdapter    (    {            powerPreference              :      "high-performance"      });if(            !    M   )   T   (            "No WebGPU adapter."   ,
   ("this browser has "+               "WebGPU, but found no "+"graphics card it can "+            "use.")                             )    ;      const
   C = M.                              features                . has(      "timestamp-query"       )    ;                              const       $    =
   await                               M    .                  requestDevice(   {                  requiredFeatures                    : C ?[      "timestamp-query"
   ]:[]})                              ;  $ .                  lost .      then((                  e=> T(                              `The GPU device was lost: ${e.message}`
   ,/* */                              (`the graphics card `+  `stopped `+       `(${e.message||e.reason||"lost"}). `+                             `A reload may get `+/*it rea*/
   `further: what was `+               `compiled is `+         `kept.`)          )   )   )  ;  $  .            addEventListener       (            "uncapturederror",(e=>console.



                      error("webgpu",e.error.message))                );const E=await(async()=>{const e=M.info        || {},t=                        navigator
                      .userAgentData;const n=t?await t                .getHighEntropyValues(["fullVersionList"        ]).catch                        ((()=>({
                      } ) ) ) : { } ; const  a = ( n .                fullVersionList || t?.brands||[]).find((        e=>/*l*/                        /Chrome|Edge|Opera/
                      .test(e.                        brand)))        ;return{                                        vendor:e                        . vendor
                      ||  "" ,                        architecture    :   e  .                                        architecture                    ||  "" ,
                      threads:                        navigator       ./* ti*/                                        hardwareConcurrency             ||  0  ,
                      memory :                        navigator       ./*me */                                        deviceMemory                    ||  0  ,
                      system:t                        ?./* m*/        platform                                        ||/*ak*/                        navigator
                      ./*e i*/                        platform        ||  "" ,                                        browser:                        a      ?
                      (`${a.brand.replace("Google ","")} `+           `${a.version.split(".")[0]}`):""                } } )();        const R=        g      .
                      getContext ( "webgpu" );const S=                navigator      .      gpu      .                getPreferredCanvasFormat        ( ) ; R.
                      configure ( { device:$,format:S,                alphaMode  :  "opaque" , usage :                GPUTextureUsage ./*t r*/        RENDER_ATTACHMENT
                      });const        U=fetch(                        "feat_masks.json"                               ).then((        e=>  e .        json()))
                      .catch((        e=>    {                        console.                                        warn   (        "feat_masks.json", e ) ;
                      return null     }  ) ) ;                        const[q,                                        D,F,O,L,        N,W,I,G]        =  await
                      Promise.                all  ( [                fetch  (                                        "sync.json"     ).then((        e=>  e .
                      json()))                ,fetch(b                ).then((                                        e=>  e .        arrayBuffer     ( ) ) ).
                      then ( (                e=>  A .                decodeAudioData                                 ( e ))),        fetch  (        "audio/bass.opus"
                      ).then((                        e=>  e .        arrayBuffer  (  ) ) ) . then ( ( e=> A .                decodeAudioData ( e ))),
                      fetch  (                        "fonts/hershey_futural.json").then((e=>e.json())),fetch(                "fonts/hershey_scripts.json"
                      ).then((                        e=>  e .        json ( ))),fetch("sections.json").then((                e=>  e .        json()))



                                                              .catch((()=>[]))                        , fetch ("tokens.json").
                                                              then((e=>e.json(                        )   )   )   ,   fetch  (
                                                              "scenes/ending.js"                      ) . then((e=>e.text())).
                                                      then ( (                                e=>  e .                        replace(
                                                      /\r/g,""                                )  ) ) ,                        fetch  (
                                                      "scenes/opening.js"                     ).then((                        e=>  e .
                                              text()))                                        . then((                e=> e . replace(
                                              /\r/g,""                                        )))]);p(                "fetched");const
                                              _=u.get(                                        "res"  )                !== "full" && !(
                                              Number ( u . get ("res")?.match(                /^\d+x(\d+)$/   )?.[1]??        0)>1080)
                                              ; const B=await U;const z=(()=>{                try    {        return localStorage./**/
                                              getItem(m)}catch{return null}})(                ) ;const        H      =        /Windows/
                                              . test (                        navigator       .userAgentData?.                platform
                                              ||/*ea*/                        navigator       .  userAgent ) ;                function
                                              V ( e ){                        const t=        u . has("lean")?                "asked":
                                              u . has(                        "capture"       )?null:z                        ?/*l t*/
                                              "remembered"                    :   H  ?        "windows"                       :   _  ?
                                              "capped"                        :   e  ?        "slow" :                        null   ;
                                                      return{ why:t,lean:!!B?.                        lean&&(t==="asked"?u.get
                                                      ( "lean" ) !== "0" :t===                        "remembered"?z==="lean":
                                                      ! ! t)}}const K=()=>[...                        new Set(B.lean.pipelines



                      . map ( ( e=>n[e]??e)))];const Y=!u.has(        "lean")&&!u.has("capture")&&!z&&                        !H&&!_?null:V(false);const J=new
                      e ( q ) ; if(j){const e=D.duration,t=e=>        Object.values(e).reduce(((e,t)=>                        e + t . length ) , 0 ) ; j.read(
                      decodeURIComponent (b.split("/").pop()),        (`${Math.floor(e/60)}:${(e%60).toFixed(1).padStart(4,"0")} `+`of `+ `the `) + (`song, `+
                      `${D.numberOfChannels} `+                       `channels at `+                 `${D.sampleRate} `+`Hz`)
                      );j.read                                        (/*ime*/                        "sync.json"     ,/*  m*/
                      (`${q.beats.length} `+                          `beats, `+                      `${q.bars.length} `+
                      `bars, ${t(q.drums)} `+                         `drum `+                        `hits, `)       +/*ake*/
                      (`${q.bass.length+q.synth.length+q.vocals.length} `+                            `notes, `+      `${q.lyrics.words.length} `+
                      `sung `+                                        `words`)                        )      }        async function
                      Q ( ) { try{const e=await fetch(                "silhouette.json" ) ; if (!e.ok)                        return null ; const  t =
                      await  e . json ();const n=await                createImageBitmap ( await fetch(                        "silhouette.png").then((
                      e=> e . blob ( ) )));const a=new                OffscreenCanvas(n.width,n.height                        ) . getContext ("2d");a.
                      drawImage                                       (n,0,0);                                                                        const r=
                      a      .                                        getImageData                                                                    ( 0,0,n.
                      width,n.                                        height).                                                                        data ,o=
                      new/* */                                        Uint8Array                                                                      (n.width
                      *   n  .                                        height);                                                                        for (let
                      e=0;e<o.                                        length ;                                                                        e++){o[e
                      ]=r[e*4]                                        ; if((e&                                        1048575 ) === 1048575)await s()}
                      return{                                         ...  t ,                                        data : o ,sheetW:n.width}}catch{
                      return null                                     } }const                                        X=await Q();const Z=await t($,g,



         S ,C,{type:a($),onModule:j?.              module,                                          first : Y ?.lean&&d?{              mask:B.                     lean  .
         mask , names : K ( ) }:null,              ownModules                                       : u.get("own")!=="0",              cut :u.                     get   (
         "cut")!=="0"});p("shaders");              const                                            ee ={cam:u.get("cam")              ?.split                     ( ",").
         map   (                     Number)       ??null,                                   now :u.                     get   (       "now"),                     zone:u.
         get   (                     "zone")       ,/*it*/                                   machine                     :  E  ,       machineName                 :u.get(
         "machine"                   ),...u.       has   (                                   "tape")                     ?     {       tapeShare                   :Number
         (u.get(                     "tape")       ) }:{},                                   ... u .                     has   (              "dawn")       ?     {
         dawnShare                   :Number       (u.get(                                   "dawn")                     ) }:{},              learnSeed     :u.has(
         "seed")                     ?Number       (u.get(                                   "seed")                     ):u.has              (/* r*/       "capture"
         )?1:Math.floor(Math.random()              *(1<<24                                   ))};function te(e){Object.assign(ee                     , e ? {
         captions:true,boxNeon:false,              lensLines                                 : false } :{captions:false,boxNeon:                     undefined
         ,lensLines:undefined})}te(u.              get   (                                   "old" )==="lettering");const ne=r({                     sync:J,
         font:O,                                   script:                                   L     ,                     silhouette                  :  X  ,
         tokens:                                   W,stems                                   :{bass:                     {/*ea*/                     samples
         :  F  .                                   getChannelData                            ( 0 ) ,                     rate:F.                     sampleRate
         }  }  ,                                   sources                                   :     {                     ending:                     I     ,
         opening                                   : G } ,                                   opts:ee                     } ) ;Z.                     codeScreen
         ( G ) ;                                   const                                     ae = u.                     has   (                     "capture"
         )||x!==                                   null ? null : c ( {film:g,times:ne.       credits                     ,card:(                     )=> ne.
         cardLines                                 ( g.width,g.height),summary:()=>j?.       summary                     (  ) ??                     null  ,
         sentAt:                                   ( )=> j?.sentAt()??null});if(ae)ee.       creditsCursor               =()=>ae                     ./*l */



   cursorFrame();p("scenes"                  );let se=null,re=0            , oe =                  false,            ie=0,ce=x??Number(u.get(      "t")||k?.[0]||0);function le(e
   )    {    se   =   A   .                  createBufferSource            ();se.                  buffer            = D ; se . connect ( A .      destination ) ; const  t = A .
   currentTime             + .05;      se   .                  start(      t ,e);                  re=t-e      ;ie=e;                              oe   =
   true ;                  xe   .      from=e                  +  2 }      function                ue (){      ce=me(                              );se?.
   stop()                  ; se =      null ;                  oe   =      false}                  function    fe(e){                              const
   t =oe;                  if(oe)      ue ();                  ce   =      Math .                  max(0,      Math .                              min(D.
   duration,e));if(t)le(ce)            } function  me ( ) { if ( !oe)      return ce               ;const            e     =     A    .            getOutputTimestamp ( ) ;
   const     t    =   e   .            performanceTime  >  0  ?  e  .      contextTime             +    (            performance.now()-            e.performanceTime)/1e3:A
   ./*t*/                              currentTime             - ( A.      outputLatency           || A .                              baseLatency || 0);
   return Math                         .max(0                  ,t-re)      }const                  de =u.                              get  (      "res")
   ?./**/                              match(                  /^(\d+)x(\d+)$/) ;                  const                               he   =      1080 ;
   let pe                              =u.get                  ("res"      )  ===                  "full"                              ,ge=1;      function
   we (){                              let e,                  t ;if(            de)[e,t]=[+de[1],+            de [ 2]];else{const n=g.            clientWidth*devicePixelRatio,a
   =  g .                              clientHeight            */*i*/            devicePixelRatio;t            = Math .min(a,n*9/16);t=            Math.round(pe?t:Math.min(t,he)



                      * ge);e=Math.round(t*16/9)}if(g.                width !== e ||g.height!==t){g.width=e;g.        height=t                        } }const
                      ye = [1,5/6,2/3],be=1e3/48;const                xe = { step:0,due:false,from:0,frames:0,        late :0,                        since  :
                      null ,hung:false,cuts:[]};fetch(                "cuts.json" ).then((e=>e.json())).then((        e=> {xe.                        cuts=e})
                      ).catch(                        (()=>{})        )      ;                                        function                        ke(e,t,n
                      ,  a ) {                        const s=        xe ;if(!                                        oe||pe||                        de || s.
                      step ===                        ye     .        length-1                                        || n <s.                        from){s.
                      since  =                        null   ;        return}                                         if(s.due                        && a !==
                      null&&s.                        cuts   .        some ( (                                        e=>e>a&&                        e<=n))){
                      s.step++                        ;ge=ye[s        .step];s                                        .  due =                        false;s.
                      from = n+2;s.since=null;console.                log  ( (`the frames ran late: `+                `drawing at `+  `${ye[s.step]===1?"":Math.round(ye[s.step]*100)+"% of "}the `+
                      `size from `+`${n.toFixed(2)} `+                `s`) );return}if(s.since===null)                Object .        assign(s        ,{since:
                      e,frames:0,late:0,hung:false});s                .frames++;if(t>be)s.late++;if(t>                250 ) s.        hung   =        true;if(
                      e  - s .        since >=                        1e3){if(                                        ! s.hung        &&s.late        >   s  .
                      frames/4        ) s.due=                        true ;s.                                        since  =        null } }        let  Ae=
                      null,ve=        null   ;                        function                                        je(e,t,n        )  { Z .        begin();
                      Z      .                cityOff=                ee     .                                        cityOff         ?? 0 ;Z.        split=ee
                      .split;Z                .special                =  ee  .                                        special;        Z      .        camOverride
                      =ee.cam;                Z      .                landRaster                                      =  ee  .        landRaster      ;   Z  .
                      keepWarm                        =  ee  .        keepWarm ; Z . warmIters=ee.warmIters;Z.                glassApart      =  ee  .
                      glassApart                      ;   Z  .        groundApart =ee.groundApart;Z.dropLines=                ee     .        dropLines
                      ;   Z  .                        tapeSoft        = ee .tapeSoft;Z.dropPass=ee.dropPass;Z.                shadowEase      =  ee  .



                                                              shadowEase ; Z .                        featOr=ee.featOr;const a
                                                              =ne.frame(e,t,Z.                        draw);a.decay=Math.exp(-
                                                              t/a.persistence)                        ;a.paused=t===0;Z.render
                                                      (e,a,n||                                R      .                        getCurrentTexture
                                                      (   )  .                                createView                      (  ) ) }
                                                      function                                Pe(){if(                        ve    ?.
                                              width!==                                        g .width                ||ve?.height!==g
                                              .height)                                        {  ve ?.                destroy ();ve=$.
                                              createTexture                                   ({size:[                g.width,g.height
                                              ],format:S,usage:GPUTextureUsage                ./*me */        RENDER_ATTACHMENT}  )  }
                                              return ve .createView()}function                Te(e,t,n        = null){        const a=
                                              ne .learnGrab(e);if(a!==null&&Z.                learnGrabbed    ()!==a){        for (let
                                              e=15;e>=                        1;e--)je        (a-e/60,1/60,Pe(                ))}const
                                              s = ne .                        albumWanted     ( e);if(s){const                e  = s .
                                              times  .                        map(((e,        t)=>t)).filter((                e=> ! Z.
                                              kept((s.                        first??0        ) +e)));                        for    (
                                              const  t                        of e)Ce(        s,t);if(                        e.length
                                              )   Z  .                        clearPhosphor   ()}je(e,                        t , n )}
                                                      function*Me(e,t){const n                        = e . times [ t ] ,a=ee.
                                                      snapshot,s=e.still?je:Te                        ;Z.clearPhosphor();if(e.
                                                      still )ee.snapshot=true;                        for (let t=Math.min(n-e.



                      lead (n),ne.warmFrom?.(n)??n);t<n-1e-6;t        +=1/60){s(t,1/60,Pe());yield}s(n                        ,1/60,Pe());Z.keep((e.first??0)+
                      t ) ;ee.snapshot=a}function Ce(e,t){for(        const n of Me(e,t));}function $e                        (e,t){for(const n of ne.albums){
                      if(!n.still)n.times.forEach(((n,a)=>{if(        n>e&&n<=t)Z.keep(a)}))}}const Ee                        =()=>ne.albums.reduce(((e,t)=>e+
                      t.times.                                        filter((                        (e,n)=>!        Z.kept((
                      t .first                                        ??0)+n))                        ).length        ),0);let
                      Re=0,Se=                                        0 , Ue =                        performance     . now(),
                      qe=0,De=                                        null;let                        Fe=u.has        ("hud");
                      const Oe                                        ={frames                        :0,ms:0,        last   :
                      null};ee                                        ./* ma*/                        playedFps       =()=>Oe.
                      ms>1e3?Oe.frames*1e3/Oe.ms:null;                function Le(e){let t=me();if(k&&                        oe&&t>k[1]){fe(k[0]);t=k
                      [0]}ke(e,De===null?0:e-De,t,Ae);                De=e;we();let n=Ae===null?1/60:t                        -Ae;const a=Ae!==null&&n
                      >0&&n<=2?Ae:t-1/60;if(n<0||n>.25                ){Z.clearPhosphor();n=1/60}Ae=t;                        Te (t,n);ae?.draw(t);if(
                      oe)$e(a,                                        t );Ge?.                                                                        update (
                      false );                                        Re++;if(                                                                        oe &&Oe.
                      last !==                                        null){Oe                                                                        ./*ke */
                      frames++                                        ;Oe.ms+=                                                                        e - Oe .
                      last}Oe.                                        last=oe?                                                                        e :null;
                      if (e-Ue                                        >= 1e3){                                                                        Se = Re*
                      1e3 /(e-                                        Ue);Re=0                                        ;Ue=e}if(Fe&&e-qe>50){qe=e;const
                      n  = J .                                        barAt(t)                                        ,a=Math.floor((n-Math.floor(n))*
                      4 ) + 1;                                        const s=                                        Z  .  stats  ; w . textContent =



         (`${t.toFixed(2).padStart(6)} `+          `s   bar `+                                      `${Math.floor(n)+1}.${a}\n`)       +/*it*/                     (`${Se.toFixed(0)} fps `+
         `  gpu `+/* real time  mak*/              `${C?s.gpuMs.toFixed(2)+" ms":"n/a"} `+          `  `+/*e it real ti*/              `${g.width}x${g.height} `+  ` `+
         ` `)  +  (`${s.segs} segs `+              `${s.ops} blits `+                               `${s.faces} `+/*me */              `faces${ee.captions?"   (old lettering)":""}\n`)
         +  J  .                     lyricAt       ( t ) }                                   requestAnimationFrame       ( Le )}       async function              Ne(e,t=
         null ){                     we();Te       (e,1/60                                   , t ) ;                     await Z       ./* m*/                     settled
         ( ) ;Z.                     clearPhosphor (  )  ;                                   const n                     = Math.       min (e-                     .5 ,ne.
         warmFrom                    ?.(e)??       e);for(                                   let a=n                     ; a<e;a              +=1/60)       Te(a,1/
         60 ,t);                     for(let       n=0;n<6                                   &&  Z .                     behind(              );n++){       await $
         .queue.                     onSubmittedWorkDone()                                   ; await                     new/**/              Promise       ( ( e=>
         setTimeout(e,20)));Te(e,1/60              ,t)}Te(                                   e , 1 / 60 , t ) ; await  $ .queue.                     onSubmittedWorkDone
         ( ) ; if ( Fe)w.textContent=              `${e.toFixed(2)} s\n${J.lyricAt(e)}`      ;  window  .  demoReady  =  true  }                     async function
         We ( e ,{type:t="image/png",              width:n                                   =null}={}){we();const[a,s]=[g.width                     ,  g  .
         height]                                   ; const                                   r = $ .                     createTexture               ({size:
         [ a,s],                                   format:                                   S,usage                     :/*ak*/                     GPUTextureUsage
         ./*e */                                   RENDER_ATTACHMENT                         |/*it*/                     GPUTextureUsage             ./* r*/
         COPY_SRC                                  }  )  ;                                   const o                     = Math.                     ceil(a*
         4/256)*                                   256   ;                                   const i                     =  $  .                     createBuffer
         ({size:                                   o * s ,                                   usage :                     GPUBufferUsage              ./*ea*/
         COPY_DST                                  |GPUBufferUsage.MAP_READ});await Ne       ( e ,r.                     createView                  ( ) ) ;
         const c                                   = $ . createCommandEncoder ( ) ; c.       copyTextureToBuffer         (     {                     texture
         : r },{                                   buffer : i,bytesPerRow:o},[a,s]);$.       queue .                     submit(                     [  c  .



   finish ( ) ] ) ;await i.                  mapAsync         (            GPUMapMode              .READ)            ;const l=new Uint8Array(      i . getMappedRange ( ) ),u=new
   ImageData ( a ,s),f=S===                  "bgra8unorm" ;for(            let e=                  0;e<s;            e++)for(let t=0;t<a;t++)      {const n=e*o+t*4,s=(e*a+t)*4;u
   .data[                  s]=l[n      +(f?2:                  0)];u.      data[s                  +1]=l[      n+1];u                              .data[
   s+2]=l                  [n+(f?      0:2)];                  u.data      [s+3]=                  255}i.      unmap(                              ) ; i.
   destroy                 ( );r.      destroy                 ();let      m =new                  OffscreenCanvas(a,                              s );m.
   getContext              ("2d")      ./*l*/                  putImageData(u,0,0                  );if(n      &&n<a)                              {const
   e=new OffscreenCanvas(n,            Math . round ( s * n / a ));e.      getContext              ("2d")            .drawImage(m,0,0,e            . width , e.height);m=e}
   const   d  =  await  m .            convertToBlob({type:t,quality:      .9 });                  return await      new  Promise((e=>{            const t=new FileReader;t
   ./* */                              onload                  =()=>e      (  t .                  result                              ) ; t.      readAsDataURL
   (d)}))                              }/*t*/                  window      ./*i*/                  demoCapture                         =/*m*/      async(
   e,t)=>                              {if(t)                  Object      ./*e*/                  assign                              (ee,t)      ;/* */
   return We                           ( e)};                  async function Ie(                  e=()=>                              {}){we      (  ) ;
   const                               t=B;if                  ( ! t)            throw new  Error (            "no feat_masks.json" ) ;            const { why : n , lean:a}=V(h.
   shaders                             -  h .                  fetched           > f ) ; if(!u.has(            "capture"   )  )  try  {            localStorage . setItem ( m ,a?



                      "lean" :"mixes")}catch{}if(a)ee.                featOr = t .lean.mask;Z.splitLater=a&&d;        const s=                        a ? [ t.
                      lean.mask]:t.masks;const r=a?{[t                . lean . mask]:d?K():"all"}:t.pipelines;        const o=                        [ ... t.
                      first];for(let e=28;e<D.duration                ; e+=.5)if(!ne.albumWanted(e))o.push(e);        const i=                        ne     .
                      albums .                        flatMap(        ( e=> e.                                        times  .                        map(((t,
                      n)=>[e,n                        ] ) )));        const c=                                        s.length                        +   o  .
                      length+i                        .length;        p      (                                        "prepare"                       ) ; j ?.
                      plan(a,n                        ,   h  .        shaders-                                        h      .                        fetched)
                      ;(async(                        )=>    {        while(!l                                        (  6 ) )                        await
                      new/* */                        Promise(        (    e=>                                        setTimeout                      (e,4)));
                      p("jobs")})();await Z.prepare(s,                ((t,n,a)=>e(t,c,{mix:a,kernels:Z                ./*mak*/        kernelsOf       (r?.[a])
                      })),r);p("pipelines");const g=j?                2 : 4 , w = ()=>new Promise((e=>                setTimeout      ( e )));        for (let
                      t=0;t<o.length;t++){Te(o[t],1/60                , Pe ( ) );if(t%g===g-1)await $.                queue  .        onSubmittedWorkDone();e(
                      s.length        +t+1,c,{                        frame:o[                                        t ]})}p(        "warm");        for (let
                      t=0;t<i.        length ;                        t++){let                                        n=0;for(        const  e        of  Me (
                      ...i[t])        ) if ( j                        &&++ n%3                                        ===  0 )        await w(        ) ;await
                      $.queue.                onSubmittedWorkDone     ();const                                        [a,r]=i[        t ];e(s.        length+o
                      .length+                t +1,c,{                print:t,                                        of : i .        length,t        :a.times
                      [r]})}p(                "recap")                ;await $                                        . queue.        onSubmittedWorkDone( ) ;
                      await Z.                        settled(        ! Z . splitLater ) ;Z.clearPhosphor();Z.                forgetLearned   ( ) ;Ae=
                      null ;p(                        "ready")        }const Ge=u.has("rec")||u.has("capture")                || x !==        null   ?
                      null:o({                        sync :J,        sections:Array.isArray(N)?N:N.sections||                [   ]  ,        duration



                                                              : D . duration ,                        songTime : me , seek:fe,
                                                              isPlaying:()=>oe                        ,play:()=>le(ce),stop:ue
                                                              ,fullscreen:_e})                        ;async function _e(){if(
                                                      document                                ./*e i*/                        fullscreenElement
                                                      )/*t r*/                                return document                 ./*eal*/
                                                      exitFullscreen                          ();await                        (/* ti*/
                                              document                                        ./*me */                documentElement.
                                              requestFullscreen                               ?. ( ) .                catch((()=>{})))
                                              }/* ma*/                                        addEventListener        ("keydown",(e=>{
                                              if(Ge?.key(e))return;if(e.key===                " "){oe?        ue():le(        ce ) ;e.
                                              preventDefault ( )}else if(e.key                ===/*k*/        "ArrowRight"    )fe(me()
                                              +(e.shiftKey?1/60:5));else if(e.                key  ===        "ArrowLeft"     )fe(me()
                                              -  ( e .                        shiftKey        ? 1 /60:5));else                if(e.key
                                              ==="h"){                        Fe=!Fe;w        .textContent=""}                else if(
                                              e.key===                        "f")_e()        ; else  if(e.key                ==="r"&&
                                              !de){pe=                        ! pe;xe.        since  =                        null   ;
                                              console.                        log (pe?        "full size"                     :/*e i*/
                                              "at most 1080p"                 )}}));if        ( u.has(                        "capture"
                                                      ) ) { Z . grainSeed=0;y.                        remove  (  )  ; window .
                                                      demoReady=true}else if(x                        !== null ) { y.remove();
                                                      await  Ne(x)}else if(j){                        const  e = e=> ( Array .



                      isArray (N)?N:N.sections||[]).find((t=>e        >= t.start&&e<t.end))?.name??"";                        const  t=e=>J.sections.flatMap((
                      e=> e.lines)).find((t=>e>=t.start&&e<=t.        end+.5))?.text??"";try{await Ie(                        ((n,a,s)=>{if(s.mix!==undefined)
                      j . mix(s.mix,s.kernels);else if(s.frame        !==undefined)j.frame(s.frame,e(s                        . frame ),t(s.frame));else if(s.
                      print!==                                        undefined                       )j.print        (s.print
                      ,s.of,s.                                        t ) }))}                        catch(e)        {console
                      . warn (                                        "feat_masks.json"               , e )}j.        ready();
                      await j.                                        cut    ;                        await           Promise.
                      race([A.                                        resume()                        ,    new        Promise(
                      (    e=>                                        setTimeout                      (e,500))        ) ]);le(
                      ce ) ;requestAnimationFrame(Le);                requestAnimationFrame  ( ( ( )=>                        requestAnimationFrame(((
                      )=>j.remove()))))}else{try{await                Ie ( ( ( e , t)=>{y.textContent=                        `getting the city ready: ${e} of ${t}`
                      } ) ) } catch ( e){console.warn(                "feat_masks.json"  ,  e  ) } y .                        textContent            =
                      "click to start"                                ;   y  .                                                                        addEventListener
                      ("click"                                        ,(async(                                                                        )=> { y.
                      remove()                                        ; v ( );                                                                        await A.
                      resume()                                        ;le(ce)}                                                                        ),{once:
                      true });                                        requestAnimationFrame                                                           (Le)}
