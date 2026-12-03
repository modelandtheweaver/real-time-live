// Real Time: main.js laid out as art, spelling PLAY PAUSE REW 60 FPS. The same code to read: plain/main.js

         import  { Sync  as  e } from              "./sync.js"                                      ; import{createGfx as              t,APART                     as  n }
         from  "./gfx.js"  ; import {              createType                                       as  a , breathe as s}              from                        "./type.js"
         ; import { createScene as r}              from                                             "./scenes/opening.js"              ;import                     {/*ma*/
         createReview                as  o }       from                                      "./review.js"               ;import       {/*ke*/                     createLoading
         as  i ,                     createCredits as  c }                                   from                        "./loading.js";import                     {  work
         as  l }                     from          "./jobs.js"                               ; const                     u = new       URLSearchParams             (/* i*/
         location                    .search       );const                                   f =2e4;                     const d              =/*t */       "realTime.plan"
         ; const                     m=u.get       (/*re*/                                   "later"                     )!=="0"              ; const       h = {};
         const g                     =e=>{h[       e]=Math                                   .round(                     performance          .now())       ;  j ?.
         stage (e)};const p=document.              getElementById                            (  "c"  )  ;  const  w = document .                     getElementById
         ( "hud" ) ;const y=document.              getElementById                            ( "start");const b=u.get("audio")||                     "audio/"
         +    encodeURIComponent    (              "Real_Time (Remastered).mp3"              ) ;const v=u.has("still")?Number(u.                     get   (
         "still"                                   )):null                                   ; const                     x=u.get                     ("loop"
         )    ?.                                   split (                                   "-" ) .                     map   (                     Number)
         ; const                                   k = new                                   AudioContext                (     {                     latencyHint
         :/*al*/                                   "playback"                                } );let                     A=false                     ;/* t*/
         function                                  P(){if(                                   document                    ./*im*/                     fullscreenElement
         ||/*e*/                                   innerWidth                                >=/* */                     screen.                     width&&
         innerHeight                               >= screen . height)return;document.       documentElement             ./* m*/                     requestFullscreen
         ?. ( ).                                   catch ((()=>{}))}const E=navigator.       userAgentData               ?./*a*/                     mobile
         ??    (                                   /Android|iPhone|iPad|iPod|Mobi/i  .       test  (                     navigator                   ./*ke*/



   userAgent ) ||navigator.                  maxTouchPoints>1&&            /Mac/.                  test (            navigator . platform ));      const T=navigator.gpu&&!u.has(
   "capture")&&v===null&&!u                  . has ( "t" )&&!x;            const                   M=T&&E            && ! u.has("live")?await      new  Promise ( ( e=> {const t=
   document                ./* */      getElementById          (/*i*/      "choice"                ) ; y.      hidden                              =true;
   t    .                  hidden      =false                  ;  t .      querySelector           (/*t*/      ".live"                             )    .
   addEventListener        (/* */      "click"                 ,(()=>      {  k .                  resume      ();P()                              ;  t .
   remove                  ( );y.      hidden                  =false      ;  e (                  "live"      )}));t                              ./*r*/
   querySelector (".film").            addEventListener("click",(()=>      {  t .                  remove            ();e("recording")}            ))})):null;const j=!T||M
   === "recording"?null:i({            onSend : ()=>{k.resume();P()},      begun:                  M  ===            "live" ,typist:!u.            has ( "type" )});if(M===
   "recording"                         ) { C(                  null ,      true);                  await                               new         Promise
   ((()=>                              { }))}                  if(j)y      ./*e*/                  remove                              (  ) ;      function
   C(e,t=                              false)                  {const      n    =                  document                            ./*a*/      getElementById
   (/*l*/                              "elsewhere"             );if(!      n||!n.                  hidden                              )/* */      return;
   A=true                              ;  k .                  close(            ).catch((()=>{}));            if    (    document    .            fullscreenElement ) document .
   exitFullscreen                      (  ) .                  catch(            ( ()=>{}));if(t)n.            classList.add("chosen");            else  n.querySelector(".why").



                      textContent = e ; const  a = n .                querySelector("iframe");a.src=a.dataset.        src ;j?.                        remove()
                      ;  y  .  remove ( ) ; document .                getElementById ( "slow" ) ?. remove();n.        hidden =                        false  }
                      function $(e,t=e){if(j)j.fail(e)                ; else  y . textContent=e;C(t);throw new        Error(e)                        } if ( !
                      navigator                       . gpu)$(        ("This needs WebGPU "+                          "(Chrome or Edge "+             "113+, Safari 26, "+
                      "Firefox 141+ on "+             "Windows).")    ,/*tim*/                                        "this browser doesn't offer WebGPU.")  ;
                      const S=                        await           navigator                                       .  gpu .                        requestAdapter
                      (      {                        powerPreference :/*e  */                                        "high-performance"              });if(!S
                      )   $  (                        "No WebGPU adapter.",                                           ("this browser has "+           "WebGPU, but found no "+
                      "graphics card it can "+        "use."))        ;const q                                        =   S  .                        features
                      .has("timestamp-query");const R=                await   S  .  requestDevice  ( {                requiredFeatures:  q ? [        "timestamp-query"
                      ] : [ ] } ) ; R.lost.then((e=>$(                `The GPU device was lost: ${e.message}`         ,/*mak*/        (`the graphics card `+
                      `stopped `+/*e it real time  m*/                `(${e.message||e.reason||"lost"}). `+           `A reload may get `+            `further: what was `+
                      `compiled is `+ `kept.`)                        ) ) );R.                                        addEventListener(/*ake*/        "uncapturederror"
                      ,  ( e=>        console.                        error  (                                        "webgpu"        ,e.error        .message
                      )  ) ) ;        const U=                        await  (                                        async(          )=>    {        const e=
                      S.info||                { } , t=                navigator                                       ./* it*/        userAgentData   ;const n
                      =t?await                t      .                getHighEntropyValues                            (      [        "fullVersionList"]  )  .
                      catch(((                )=>({}))                ) : { };                                        const a=        (   n  .        fullVersionList
                      ||  t ?.                        brands||        []).find((e=>/Chrome|Edge|Opera/.test(e.                brand)))        ;return{
                      vendor:e                        . vendor        || "" , architecture:e.architecture||"",                threads:        navigator
                      ./* re*/                        hardwareConcurrency||0,memory:navigator.deviceMemory||0,                system:t        ?./*al*/



                                                              platform      ||                        navigator .platform||"",
                                                              browser  :  a  ?                        (`${a.brand.replace("Google ","")} `+
                                                              `${a.version.split(".")[0]}`)           : "" } } ) ();const D=p.
                                                      getContext                              (/* ti*/                        "webgpu"
                                                      ) ;const                                F      =                        navigator
                                                      .  gpu .                                getPreferredCanvasFormat        ( ) ; D.
                                              configure                                       ({device                : R , format :F,
                                              alphaMode                                       :/*me */                "opaque" ,usage:
                                              GPUTextureUsage                                 ./* ma*/                RENDER_ATTACHMENT
                                              }   )  ;  const   L  =  fetch  (                "feat_masks.json").then(        ( e=> e.
                                              json())).catch((e=>{console.warn                (/*ke */        "feat_masks.json", e ) ;
                                              return null}));const[I,O,N,W,B,G                ,_,z,H]=        await           Promise.
                                              all  ( [                        fetch  (        "sync.json"  ) .                then ( (
                                              e=>  e .                        json()))        ,fetch(b).then((                e=>  e .
                                              arrayBuffer                     ( ) ) ).        then ( ( e=> k .                decodeAudioData
                                              ( e ))),                        fetch  (        "audio/bass.opus"               ).then((
                                              e=>  e .                        arrayBuffer     ( ) ) ).                        then ( (
                                              e=>  k .                        decodeAudioData ( e ))),                        fetch  (
                                                      "fonts/hershey_futural.json"                    ) . then((e=>e.json())),
                                                      fetch                  (                        "fonts/hershey_scripts.json"
                                                      ) . then((e=>e.json())),                        fetch ("sections.json").



                      then ( ( e=> e.json())).catch((()=>[])),        fetch("tokens.json").then((e=>e.                        json   (   )   )  )  ,  fetch  (
                      "scenes/ending.js").then((e=>e.text())).        then ((e=>e.replace(/\r/g,""))),                        fetch("scenes/opening.js").then(
                      (e=>e.text())).then((e=>e.replace(/\r/g,        "" )))]);g("fetched");const V=u.                        get("res")!=="full"&&!(Number(u.
                      get    (                                        "res")?.                        match  (        /^\d+x(\d+)$/
                      )?.[1]??                                        0)>1080)                        ;const K        =await L
                      ;const Y                                        = (()=>{                        try    {        return localStorage
                      .getItem                                        (  d ) }                        catch  {        return null
                      } } )();                                        const J=                        /Windows/       . test (
                      navigator                                       ./*it */                        userAgentData   ?./*re*/
                      platform ||navigator.userAgent);                function  Q ( e ){const t=u.has(                        "lean" ) ?"asked":u.has(
                      "capture")?null:Y?"remembered":J                ? "windows":V?"capped":e?"slow":                        null;return{why:t,lean:!
                      ! K ?. lean&&(t==="asked"?u.get(                "lean")!=="0":t==="remembered"?Y                        ==="lean":!!t)}}const X=
                      ()=>[...                                        new Set(                                                                        K .lean.
                      pipelines                                       . map ((                                                                        e=> n[e]
                      ??e)))];                                        const Z=                                                                        ! u.has(
                      "lean" )                                        &&!u.has                                                                        (/*al */
                      "capture"                                       )&&!Y&&!                                                                        J && !V?
                      null :Q(                                        false );                                                                        const ee
                      =new e(I                                        );if(j){                                        const  e=O.duration,t=e=>Object.
                      values(e                                        ).reduce                                        ( ((e,t)=>e+t.length),0);j.read(
                      decodeURIComponent                              (b.split                                        (   "/"   )   .  pop  (  )  )  ,



         (`${Math.floor(e/60)}:${(e%60).toFixed(1).padStart(4,"0")} `+                              `of `+    `the `)   +              (`song, `+                  `${O.numberOfChannels} `+
         `channels at `+/*time  mak*/              `${O.sampleRate} `+                              `Hz`)  ) ; j . read (              "sync.json"                 ,/*e */
         (`${I.beats.length} `+/*it*/              `beats, `+                                       `${I.bars.length} `+               `bars, ${t(I.drums)} `+     `drum `+
         `hits, `)                   +/* r*/       (`${I.bass.length+I.synth.length+I.vocals.length} `+                  `notes, `+    `${I.lyrics.words.length} `+`sung `+
         `words`)                    )     }       async function                            te ( ){                     try   {       const e                     = await
         fetch (                     "silhouette.json");if                                   (!e.ok)                     return null   ; const                     t=await
         e.json(                     );const       n=await                                   createImageBitmap           ( await              fetch (       "silhouette.png"
         ).then(                     ( e=>e.       blob())                                   )  )  ;                     const a              =   new       OffscreenCanvas
         (  n  .                     width,n       .height                                   )     .                     getContext           ("2d");       a     .
         drawImage (n,0,0);const r=a.              getImageData                              ( 0 ,0,n.width,n.height).data,o=new                     Uint8Array
         (n.width*n.height);for(let e              =0;e<o.                                   length ; e++ ) { o[e]=r[e*4];if((e&                     1048575
         ) === 1048575 ) await  s ()}              return{                                   ... t,data:o,sheetW:n.width}}catch{                     return null
         }}const                                   ne    =                                   await                       te ( );                     const
         ae    =                                   await t                                   (R,p,F,                     q,{type                     : a(R),
         onModule                                  :  j ?.                                   module,                     first:Z                     ?. lean
         && m ?{                                   mask:K.                                   lean  .                     mask  ,                     names:X
         ( ) } :                                   null  ,                                   ownModules                  :u.get(                     "own" )
         !=="0",                                   cut :u.                                   get   (                     "cut" )                     !=="0"}
         ) ; g (                                   "shaders" ) ; const  se={cam:u.get(       "cam" )                     ?.split                     ( ",").
         map   (                                   Number)??null,now:u.get("now"),zone       :u.get(                     "zone")                     ,/*ea*/
         machine                                   :U,machineName:u.get("machine"),...       u .has(                     "tape")                     ?     {



   tapeShare :Number(u.get(                  "tape"))}:{},...u.            has  (                  "dawn"            ) ? {dawnShare:Number(u.      get ("dawn"))}:{},learnSeed:u.
   has("seed")?Number(u.get                  ( "seed" )):u.has(            "capture"               ) ? 1:            Math.floor(Math.random()      * ( 1 << 24))};function re(e){
   Object                  ./*l*/      assign                  (se,e?      {/* */                  captions    :true,                              boxNeon
   :false                  ,/*t*/      lensLines               :false      }  : {                  captions    :false                              ,/*i*/
   boxNeon                 :/*m*/      undefined               ,/*e*/      lensLines               :/* */      undefined                           })}re(
   u.get(                  "old")      ===                     "lettering" )    ;                  const       oe=r({                              sync :
   ee , font : W ,script:B,            silhouette:ne,tokens:_,stems:{      bass:{                  samples           :N.getChannelData(            0 ),rate:N.sampleRate}},
   sources : { ending : z ,            opening : H } , opts :se});ae.      codeScreen              ( H );            const  ie = u.has(            "capture" ) || v!==null?
   null:c                              ({film                  :  p ,      times:                  oe   .                              credits     ,card:
   ()=>oe                              ./* */                  cardLines   (  p .                  width,                              p    .      height
   )    ,                              summary                 :()=>j      ?./**/                  summary                             ( ) ??      null ,
   sentAt                              :()=>j                  ?./**/      sentAt                  ( ) ??                              null})      ;if(ie
   ) se .                              creditsCursor           = ()=>            ie.cursorFrame();g            ( "scenes");let ce=null,            le = 0 , ue =false,fe=0,de=v??
   Number                              (u.get                  ( "t")            || x ?. [ 0 ]||0);            function  me ( e ){ce=k.            createBufferSource();ce.buffer



                      = O ; ce.connect(k.destination);                const t=k.currentTime+.05;ce.start(t,e);        le =t-e;                        fe=e;ue=
                      true ;je.from=e+2}function he(){                de = pe ( );ce?.stop();ce=null;ue=false}        function                        ge ( e){
                      const  t =ue;if(ue)he();de=Math.                max(0,Math.min(O.duration,e));if(t)me(de        )      }                        function
                      pe(){if(                        !  ue  )        return de                                       ;const e                        =   k  .
                      getOutputTimestamp              ();const        t  = e .                                        performanceTime                 > 0 ? e.
                      contextTime                     +      (        performance                                     .now()-e                        ./*mak*/
                      performanceTime                 )/1e3:k.        currentTime                                     -  ( k .                        outputLatency
                      ||  k  .                        baseLatency     || 0 ) ;                                        return Math                     .max(0,t
                      - le ) }                        const we        = u.get(                                        "res")?.                        match  (
                      /^(\d+)x(\d+)$/ );const ye=1080;                let be=u.get("res")==="full",ve=                1      ;        function        xe(){let
                      e,t;if(we)[e,t]=[+we[1],+we[2]];                else { const  n = p.clientWidth*                devicePixelRatio, a = p.        clientHeight
                      *devicePixelRatio;t=Math.min(a,n                * 9 /16);t=Math.round(be?t:Math.                min(t,ye        )*ve);e=        Math   .
                      round(t*        16/9)}if                        (p.width                                        !==e||p.        height          !==t){p.
                      width=e;        p.height                        =  t } }                                        const ke        =[1,5/6,        2/3],Ae=
                      1e3 /48,        Pe=24,Ee                        =4;const                                        Te  =  {        seconds:        0      ,
                      offered:                false };                function                                        Me ( e){        const t=        document
                      ./*e i*/                getElementById          ("slow")                                        ;if(!t||        Te     .        offered)
                      return;                 Te     .                offered=                                        true ;t.        querySelector   (".what"
                      )      .                        textContent     =                    (`This device is `+                `drawing it at about `+
                      `${Math.round(e)} `+            `frames a `+    `second.`) ; t . querySelector ( ".go").                addEventListener("click"
                      ,(()=>C(                        null   ,        true ) ) ) ; t . querySelector ( ".no").                addEventListener("click"



                                                              ,(()=>t.remove()                        ) ) ; t . hidden =false;
                                                              setTimeout((()=>                        t . remove()),2e4)}const
                                                              je ={step:0,due:                        false , from:0,frames:0,
                                                      late :0,                                since  :                        null   ,
                                                      hung   :                                false  ,                        cuts:[]}
                                                      ; fetch(                                "cuts.json"                     ).then((
                                              e=>  e .                                        json()))                . then ((e=>{je.
                                              cuts=e})                                        ).catch(                ( ( )=> { } ) );
                                              function                                        Ce(e,t,n                , a){const s=je;
                                              const r=s.step===ke.length-1;if(                ! ue||be        || we||r        &&  Te .
                                              offered||n<s.from){s.since=null;                return}         if(s.due        && a !==
                                              null&&s.cuts.some((e=>e>a&&e<=n)                ) ) { s.        step++ ;        ve=ke[s.
                                              step];s.                        due    =        false;s.from=n+2                ;s.since
                                              = null ;                        console.        log            (                (`the frames ran late: `+
                                              `drawing at `+                  `${ke[s.step]===1?"":Math.round(ke[s.step]*100)+"% of "}the `+
                                              `size from `+                   `${n.toFixed(2)} `+`s`))                        ;return}
                                              if ( s .                        since===        null   )                        Object .
                                              assign(s                        ,{since:        e,frames                        :0,late:
                                                      0 , hung : false } ) ;s.                        frames++ ; if ( t >Ae)s.
                                                      late++ ;if(t>250)s.hung=                        true;if(e-s.since>=1e3){
                                                      const t=s.frames*1e3/(e-                        s . since);if(!r){if(!s.



                      hung &&s.late>s.frames/4)s.due=true}else        if ( ! s . hung &&t<Pe){if(++Te.                        seconds >= Ee ) Me ( t)}else Te.
                      seconds =0;s.since=null}}let $e=null,Se=        null;function qe(e,t,n){ae.begin                        ( );ae.cityOff=se.cityOff??0;ae.
                      split=se.split;ae.special=se.special;ae.        camOverride=se.cam;ae.landRaster                        = se .landRaster;ae.keepWarm=se.
                      keepWarm                                        ;  ae  .                        warmIters       =  se  .
                      warmIters                                       ;  ae  .                        glassApart      =  se  .
                      glassApart                                      ;  ae  .                        groundApart     =  se  .
                      groundApart                                     ;  ae  .                        dropLines       =  se  .
                      dropLines                                       ;  ae  .                        tapeSoft        =  se  .
                      tapeSoft                                        ;  ae  .                        dropPass        =  se  .
                      dropPass ; ae . shadowEase = se.                shadowEase ;ae.featOr=se.featOr;                        const a=oe.frame(e,t,ae.
                      draw ) ; a .decay=Math.exp(-t/a.                persistence );a.paused=t===0;ae.                        render ( e , a , n || D.
                      getCurrentTexture().createView()                )}function Re(){if(Se?.width!==p                        . width||Se?.height!==p.
                      height){                                        Se    ?.                                                                        destroy(
                      ) ;Se=R.                                        createTexture                                                                   ({size:[
                      p.width,                                        p.height                                                                        ],format
                      :F,usage                                        :/*t r*/                                                                        GPUTextureUsage
                      ./*eal*/                                        RENDER_ATTACHMENT                                                               }   )  }
                      return Se                                       ./* ti*/                                                                        createView
                      (   )  }                                        function                                        Ue ( e , t , n=null){const a=oe.
                      learnGrab                                       (e);if(a                                        !==null&&ae.learnGrabbed()!==a){
                      for (let                                        e=15;e>=                                        1;e--)qe(a-e/60,1/60,Re())}const



         s = oe.albumWanted(e);if(s){              const e                                          =s.times.map(((e,t)=>              t ) ) .                     filter(
         (e=>!ae.kept((s.first??0)+e)              ));for(                                          const t of e)Fe(s,t);              if ( e.                     length)
         ae.clearPhosphor()}qe(e,t,n)              }/*me*/                                          function * De ( e,t){              const n                     =  e  .
         times[t                     ],a=se.       snapshot                                  , s =e.                     still ?       qe :Ue;                     ae    .
         clearPhosphor               ();if(e       .still)                                   se    .                     snapshot      = true;                     for(let
         t=Math.                     min(n-e       .lead(n                                   ) , oe.                     warmFrom      ?.(n)??                     n);t<n-
         1e-6 ;t                     +=1/60)       {s(t,1/                                   60,Re()                     )     ;              yield}s       (n,1/60
         ,Re());                     ae.keep       ( ( e .                                   first??                     0 )+t);              se    .       snapshot
         =  a  }                     function      Fe(e,t)                                   { for (                     const n              of De(e       , t));}
         function Le(e,t){for(const n              of  oe.                                   albums){if(!n.still)n.times.forEach                     ( ((n,a
         )=>{if(n>e&&n<=t)ae.keep(a)}              ) ) } }                                   const Ie=()=>oe.albums.reduce(((e,t                     )=>e+t.
         times . filter (((e,n)=>!ae.              kept((t                                   .first??0)+n))).length),0);let Oe=0                     , Ne=0,
         We    =                                   performance                               .now(),                     Be=0,Ge                     = null;
         let _e=                                   u .has(                                   "hud");                     const                       ze  = {
         frames:                                   0,ms:0,                                   last  :                     null };                     se    .
         playedFps                                 =()=>ze                                   .ms>1e3                     ?  ze .                     frames*
         1e3/ze.                                   ms:null                                   ;/*  */                     function                    He (e){
         if ( A)                                   return;                                   let  t=                     pe();if                     ( x&&ue
         &&t>x[1                                   ]){ge(x[0]);t=x[0]}Ce(e,Ge===null?0       :e-Ge,t                     ,$e);Ge                     =e;xe()
         ;let n=                                   $e === null?1/60:t-$e;const a=$e!==       null&&n                     >0&&n<=                     2?$e:t-
         1/60;if                                   (n<0||n>.25){ae.clearPhosphor();n=1       /60}$e=                     t;Ue(t,                     n);ie?.



   draw(t);if(ue)Le(a,t);Je                  ?. update (false);            Oe++ ;                  if (ue            && ze . last!==null){ze.      frames++ ;ze.ms+=e-ze.last}ze.
   last=ue?e:null;if(e-We>=                  1e3){Ne=Oe*1e3/(e-            We);Oe                  =0;We=            e }if(_e&&e-Be>50){Be=e;      const  n = ee.barAt(t),a=Math.
   floor(                  (  n -      Math .                  floor(      n))*4)                  +  1 ;      const                               s =ae.
   stats;                  w    .      textContent             =/*m*/      (`${t.toFixed(2).padStart(6)} `+    `s   bar `+                         `${Math.floor(n)+1}.${a}\n`)
   +/*a*/                  (`${Ne.toFixed(0)} fps `+           `  gpu `+   `${q?s.gpuMs.toFixed(2)+" ms":"n/a"} `+                                 `  `+
   `${p.width}x${p.height} `+` `+      ` `) +                  (`${s.segs} segs `+                 `${s.ops} blits `+                              `${s.faces} `+
   `faces${se.captions?"   (old lettering)":""}\n`)+ ee . lyricAt(t)}      requestAnimationFrame   ( He)}            async function Ve(            e,t=null){xe();Ue(e,1/60
   , t);await ae.settled();            ae . clearPhosphor ();const n=      Math .                  min(e-            .5,oe.warmFrom?.(e            ) ??e);for(let a=n;a<e;a
   +=1/60                              )Ue(a,                  1/60,t      );for(                  let n=                              0 ;n<6      && ae.
   behind                              ();n++                  )    {      await                   R    .                              queue.      onSubmittedWorkDone
   (  ) ;                              await                   new         Promise                 ( (e=>                              setTimeout  (e,20)
   ));Ue(                              e,1/60                  ,t)}Ue      ( e,1/                  60,t);                              await       R    .
   queue.                              onSubmittedWorkDone     ();if(            _e )w.textContent=            `${e.toFixed(2)} s\n${ee.lyricAt(e)}`; window . demoReady = true }
   async function                      Ke(e,{                  type:t            ="image/png",width            :n=null}={}){xe();const[            a ,s]=[p.width,p.height];const



                      r = R.createTexture({size:[a,s],                format  :  F , usage : GPUTextureUsage .        RENDER_ATTACHMENT               |/*ke */
                      GPUTextureUsage.COPY_SRC});const                o = Math . ceil (a*4/256)*256;const i=R.        createBuffer                    ({size:o
                      *s,usage:GPUBufferUsage.COPY_DST                |GPUBufferUsage.MAP_READ});await Ve(e,r.        createView                      (  ) ) ;
                      const c=                        R      .        createCommandEncoder                            ( ) ; c.                        copyTextureToBuffer
                      (      {                        texture:        r  } , {                                        buffer:i                        ,/*it */
                      bytesPerRow                     :o},[a,s        ] ) ; R.                                        queue  .                        submit([
                      c.finish                        ( ) ] );        await i.                                        mapAsync                        (/*rea*/
                      GPUMapMode                      . READ);        const l=                                        new/*l*/                        Uint8Array
                      (   i  .                        getMappedRange  ( ) ),u=                                        new/* */                        ImageData
                      (a,s),f=F==="bgra8unorm";for(let                e=0;e<s;e++)for(let t=0;t<a;t++)                {const n        =e*o+t*4        ,s=(e*a+
                      t ) *4;u.data[s]=l[n+(f?2:0)];u.                data[s+1]=l[n+1];u.data[s+2]=l[n                +(f?0:2)        ];u.data        [ s +3]=
                      255 } i . unmap();i.destroy();r.                destroy  (  )  ;  let   d  = new                OffscreenCanvas (a,s);d.        getContext
                      ( "2d").        putImageData                    (u,0,0);                                        if(n&&n<        a){const        e  = new
                      OffscreenCanvas (n,Math.                        round(s*                                        n/a));e.        getContext      ( "2d").
                      drawImage       (d,0,0,e                        .width,e                                        .height)        ; d = e}        const m=
                      await d.                convertToBlob           ({type:t                                        ,quality        : .9 });        return await
                      new/*t*/                Promise(                (  e=> {                                        const t=        new/*i*/        FileReader
                      ;   t  .                onload=(                )=> e(t.                                        result);        t      .        readAsDataURL
                      ( m)}))}                        window .        demoCapture = async( e,t)=>{if(t)Object.                assign (        se , t);
                      return Ke                       ( e ) };        async function Ye(e=()=>{}){xe();const t                =K;if(!t        )/*me */
                      throw new                       Error  (        "no feat_masks.json");const{why:n,lean:a                } = Q(h.        shaders-



                                                              h.fetched>f);if(                        ! u .has("capture"))try{
                                                              localStorage   .                        setItem ( d , a ?"lean":
                                                              "mixes")}catch{}                        if ( a)se.featOr=t.lean.
                                                      mask;ae.                                splitLater                      = a &&m;
                                                      const s=                                a ? [ t.                        lean   .
                                                      mask]:t.                                masks  ;                        const r=
                                              a ? {[t.                                        lean   .                mask ] : m ?X():
                                              "all"}:t                                        ./* ma*/                pipelines ;const
                                              o=[...t.                                        first ];                for(let e=28;e<O
                                              . duration ; e += .5 ) if ( !oe.                albumWanted     ( e ))o.        push(e);
                                              const i=oe.albums.flatMap((e=>e.                times  .        map(((t,        n)=>[e,n
                                              ]))));const c=s.length+o.length+                i.length        ;   g  (        "prepare"
                                              ) ; j ?.                        plan(a,n        , h . shaders-h.                fetched)
                                              ;(async(                        )=>    {        while ( ! l (6))                await
                                              new/*k*/                        Promise(        (e=>setTimeout(e                ,4)));g(
                                              "jobs")}                        )  ( ) ;        await ae                        .prepare
                                              (s,((t,n                        ,a)=>e(t        ,c,{mix:                        a      ,
                                              kernels:                        ae     .        kernelsOf                       (r?.[a])
                                                      } ) ),r);g("pipelines");                        const  p=j?2:4,w=()=>new
                                                      Promise((e=>setTimeout(e                        ) ) ) ; for(let t=0;t<o.
                                                      length;t++){Ue(o[t],1/60                        , Re ( ) );if(t%p===p-1)



                      await R.queue.onSubmittedWorkDone();e(s.        length + t +1,c,{frame:o[t]})}g(                        "warm" );for(let t=0;t<i.length;
                      t++){let n=0;for(const e of De(...i[t]))        if (j&&++n%3===0)await w();await                        R . queue.onSubmittedWorkDone();
                      const[a,r]=i[t];e(s.length+o.length+t+1,        c,{print:t,of:i.length,t:a.times                        [ r]})}g("recap");await R.queue.
                      onSubmittedWorkDone                             ();await                        ae     .        settled(
                      !  ae  .                                        splitLater                      ) ; ae .        clearPhosphor
                      ( ) ;ae.                                        forgetLearned                   ( ) ;$e=        null ;g(
                      "ready")                                        }  const                        Je=u.has        ( "rec")
                      ||u.has(                                        "capture"                       ) ||v!==        null   ?
                      null:o({                                        sync:ee,                        sections        : Array.
                      isArray ( G ) ?G:G.sections||[],                duration:O.duration,songTime:pe,                        seek:ge,isPlaying:()=>ue
                      , play : ( )=> me ( de),stop:he,                fullscreen : Qe});async function                        Qe ( ) { if ( document .
                      fullscreenElement              )                return document.exitFullscreen()                        ;  await  (  document  .
                      documentElement                                 ./*e i*/                                                                        requestFullscreen
                      ?. ( ) .                                        catch(((                                                                        )=>{})))
                      }/*t r*/                                        addEventListener                                                                (/*eal*/
                      "keydown"                                       ,(e=>{if                                                                        (Je?.key
                      (  e ) )                                        return;                                                                         if(e.key
                      ===" "){                                        ue?he():                                                                        me(de);e
                      ./* ti*/                                        preventDefault                                  ()}else if(e.key==="ArrowRight")
                      ge(pe()+                                        (   e  .                                        shiftKey ?1/60:5));else if(e.key
                      ===/*m*/                                        "ArrowLeft"                                     ) ge (pe()-(e.shiftKey?1/60:5));



         else if(e.key==="h"){_e=!_e;              w     .                                          textContent = ""}else              if ( e.                     key ===
         "f")Qe();else if(e.key==="r"              &&!we){                                          be=!be;je.since=null;              console                     .log(be
         ?"full size":"at most 1080p"              ) }}));                                          if(u.has("capture")){              ae    .                     grainSeed
         = 0 ;y.                     remove(       )     ;                                   window.                     demoReady     = true}                     else if
         ( v !==                     null){y       .remove                                   (  )  ;                     await         Ve (v)}                     else if
         ( j ) {                     const e       = e=> (                                   Array .                     isArray       (G)?G:G                     ./*e */
         sections                    || []).       find ((                                   t=>e>=t                     . start              && e<t.       end))?.
         name ??                     ""    ;       const t                                   =e=>ee.                     sections             ./* m*/       flatMap
         ((e=>e.                     lines))       .find((                                   t=>e>=t                     . start              &&e<=t.       end+.5)
         )?.text??"";try{await Ye(((n              ,a,s)=>                                   {if(s.mix!==undefined)j.mix(s.mix,s                     ./*ak*/
         kernels );else if(s.frame!==              undefined                                 ) j . frame(s.frame,e(s.frame),t(s.                     frame))
         ;else if(s.print!==undefined              )  j  .                                   print(s.print,s.of,s.t)}))}catch(e)                     {/*e */
         console                                   . warn(                                   "feat_masks.json"           , e)}j.                     ready()
         ; await                                   j .cut;                                   await                       Promise                     .race([
         k     .                                   resume(                                   ) , new                     Promise                     ( ( e=>
         setTimeout                                (e,500)                                   ))]);me                     ( de );                     requestAnimationFrame
         ( He );                                   requestAnimationFrame                     ( (()=>                     requestAnimationFrame       ((()=>j
         .remove                                   ()))))}                                   else  {                     try   {                     await
         Ye(((e,                                   t   )=>   {   y   .  textContent  =       `getting the city ready: ${e} of ${t}`                  } ) ) }
         catch(e                                   ){console.warn("feat_masks.json",e)       }  y  .                     textContent                 =/*it*/
         "click to start"                          ;y.addEventListener("click",(async(       )=> {y.                     remove(                     ) ;P();



   await k.resume();me(de)}                  ) , { once:true});            requestAnimationFrame   (He)}
