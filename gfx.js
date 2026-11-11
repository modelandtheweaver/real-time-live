// Real Time: gfx.js laid out as art, spelling POINTS LINES TRIANGLES BLITS EX-OR MASK IT FLIP THE BIT SINE WAVE SCAN LINE CYCLE SYNC PIXELS VOXELS CURVE AND LINK. The same code to read: plain/gfx.js

  import { createLearn               as e,LEARN as t               ,BENCH_FLOPS as          a   }               from      "./learn.js"  ;  import {          parseModule  as  r ,
  specialise as s}from               "./wgsl.js"   ;               const   o  =  [          "common"            ,/**/     "world","beam","blitter",          "voxel","sky","city"
  ,/**/               "real"    ,/**/               "facade"            ,/**/               "shadow"            ,/**/               "path"              ,/**/
  "land"              ,/**/     "digitize"          ,/**/               "compose"           ,/**/               "bloom"             ,/**/               "final"
  ,/**/               "type"    ,/**/               "warm"              ,/**/               "album" ];          const               i   =               "rgba16float"
  ;/**/               const     l =6;               export              const               RASTER={w:          320,h               :180}               ;/**/
  const n={segs:1<<16,          ops :               256 ,               faces               : 1<<     15  ,     text:               1<<13                    , glyphs :8192,
  segs3:16384,pictures          :64};               const               u =8;               const     c =2;     export              const                    APART    =    {
  realShadeTop                  :/**/               "realShadeRest"     ,/**/               realTileGround :/*make */               "realShadeRest"                         ,/**/
  realShadeWallsRest            :/**/               "realShadeWalls"    ,/**/               realShadeGlass :/*it re*/               "realShadeWalls"                        }   ;
  export                        const               ALBUM               = {n:               18,w:               1920,               h   :                                   1080,
  levels                        :11};               const               f=64*               64*72               +8192               +256*                                   6 *2;
  const                              p = 80;const d=               600 * 500 * 2 ;          export              const               MINTERM             = { copy:204,cookie:
  202 ,                              xor:102,invert:               85 ,keepInside:          160 ,               clear               : 0};               export  const MASK={



   all:0,                                    sprite:1,triangle:            2    ,                  circle      : 3 , above : 4,dark:5};export            const  SOURCE={object:0,
   text:1                                    ,xor:2,flat:3,bar:            4  } ;                  export      async function createGfx(h,g,m            , b ,{type:y,onModule:w,
   first:                                          T=null                  ,/*a*/                  ownModules  :  P =                              true ,
   cut:G=                                          true}=                  { } ){                  const       x=[],S                              = [ ];
   let U=                                          0,B=0;                  const R=([e,            t,a],r      )=>  {                              U++;if
   (r)B++                                          ; e().                  then ( t,a).            finally     ((()=>                              { U--;
   if (r)                                          B--;M(                  )}))};      const       M=()=>      {while(U<u&&x.length)R(x                  . shift (),false);
   while(                                          U<u&&B                  <c&&S.      length      ) R(S.      shift(),true)};const E=(                  e , t =false)=>new
   Promise                                         (((a,r                  )=>{(t            ?S:x).push([      e,a,r]                                                      );M()}
   )  ) ;                                          const                   A=(e,t            =false)=>E((      async(                                                      )=> h.
   createComputePipelineAsync                      (await                  q(e)))                  , t );      const                                                       L=e=>E
   (    (                                          async(                  )=> h.                  createRenderPipelineAsync                                               (await
   q ( e ) ) ));const v=async e=>            Object.fromEntries            (await                  Promise     . all (Object.entries(e).map((      async([e,t])=>[e,await t
   ] ) ) ) ) ; const  V = Object.            fromEntries (await            Promise                 .all(o      .map((async e=>[e,await fetch(      `shaders/${e}.wgsl`  ) .



         then ((e=>e.text()))]))));const I=[       "sky"  ,  "city"  , "real" ,                     "digitize" ];const O=
         e=> V.common+"\n"+(I.includes(e)?V.       world +"\n":"");const k=e=>e                     === "real"?[V.real,V.
         facade,V.shadow,V.path,V.land].join       ( "\n" ):V[e];const N=e=>E((                     async()=>{const t=O(e
                       ),a=k(e                     ) ;if(e                     ===/**/                     "real"
                       && P){w                     ?. (e,[                     "common"                    ,/*l */
                       "world"                     ,"real"                     ,/*ti*/                     "facade"
                       ,/*me*/                     "shadow"                    ,"path"                     ,"land"
                       ].map((                     e=>   [                     `shaders/${e}.wgsl`         ,V[e]])
                       )  )  ;                     return null                 } const                     r = h .
                       createShaderModule          ({label:e,code:t+a});const s                            = await                     r .getCompilationInfo();for(const a
                       of  s .                     messages){const r=a.lineNum-                            t.split                     ( "\n" ).length+1;console[a.type===
                       "error"                     ?   "error"  :  "warn"  ]  (                            (`${e}.wgsl `+              `${r}:${a.linePos} `+/*  make it */
                       `${a.message}`)             )}const       o  =  [                                   "common"
                       , ...I.                     includes      ( e )?[                                   "world"
                       ] : [],                     ...e===       "real"?                                   ["real"
                       ,/*re*/                     "facade"             ,/*al*/                            "shadow"
                       ,"path"                     ,"land"              ]:[e]];                            w?.(e,o
                       . map((                     e=>   [              `shaders/${e}.wgsl`                ,V[e]])
                       )  )  ;                     return r                    } ) ) ;              const W={};const D=P?
                       r ( O (                     "real")                     +  k  (              "real")):null;const F
                       =   new                     Map;let                     C     =              Promise . resolve ();



       const _=e=>{if(          ! e .               module         ) { e.module=h.          createShaderModule            ( {label:`real ${e.key}`,          code:e.code});e.read
       =  e . module .          getCompilationInfo  ( ) .          then ((t=>{for(          const                         a of t.messages)if(a.type          === "error")console.
  error               (/**/     (`real ${e.key} `+  `${a.lineNum}:${a.linePos} `+ `${a.message}: `+                       `${e.code.split("\n")[a.lineNum-1]}`)
  )})).               catch     ((t=>               console   ./**/               error     (/**/                         `real ${e.key}`               ,t)))
  }/**/               return e  . module};          const     z=(e,                         t)=>{                         const                         a =e.
  join(               "+")+     JSON     .          stringify ( t);                         let r                         = F .                         get(a
  );if(!r){const{code:o}=s(     D,e,t     ,{cut     :G&&t     ./**/     PIXELS !== 10 ,     open:                         ["FEAT"]});F.set(a,r               ={key:a,code:o,
  feat:/\boverride FEAT\b/.     test(     o ) ,     module    :null     } );r.made=C=C.     then(                         ( async( )=> { _(r);               await  r .read;
  await               new       Promise        (   (  e=>     setTimeout          (e,16     )))})                         )   }                                             return r
  }   ;               const     X=(e,          t)=>{const     a = [               "compute" ,/**/                         "vertex"                                          ,/**/
  "fragment"          ]   .     filter              ((t=>     e [t]               ?.        module                        ===W)                                             );if(
  ! a .               length    )/**/               return e  ;/**/               const     r = {                         ...e}                                             ;if(!
  D ) {               for (     const               t  of          a)r[t]={...e[t]          ,module:K};return r}const     { FEAT : s ,...o}=Object.     assign({},...a.map((
  t=>e[               t ] .     constants           ??{})          ));const i=z(a.          map((t=>e[t].entryPoint))     , o ) ; const l=()=>{for(     const t of a){r[t]={



   ...e[t],module:_(i)};if(            s  !==                                    undefined&&i.feat)            r [ t].constants={FEAT:s};else            delete  r [t].constants}
   return r } ; return t?i.            made .                                    then(l):l()};const            q=e=>X(e,true),j=e=>X(e,false)            ;const[H,Y,$,Q,J,K,Z,ee,
   te,ae,                  re,se,      oe ] =                                          await                               Promise                 .all([
   "beam"                  ,/* */      "blitter"                                       ,/*t*/                              "voxel"                 ,"sky"
   ,/*i*/                  "city"      ,/*m*/                                          "real"                              ,/*e*/                  "digitize"
   ,/* */                  "compose"   ,/* */                                          "bloom"                             ,/*m*/                  "final"
   ,"type","warm","album"].            map(N)                                          )    ;                              const                         ie=GPUShaderStage.
   VERTEX,le=GPUShaderStage            ./*a*/                                          FRAGMENT                            , ne =                        GPUShaderStage   .
   COMPUTE                 ;const      ue=e=>                                          h    .                              createBindGroupLayout                           (    {
   entries                 :e.map      (((e,t                                          )=> ({                              binding                                         :t,...
   e})))}                  )    ;      const                                           ce=e=>                              (    {                                          visibility
   :  e ,                  buffer      :{type                                          :/*k*/                              "uniform"                                       } } );
   const fe=(e="float")=>({            visibility  : le , texture : {            sampleType : e}});                        const                   pe={beam:ue([ce(ie|le)])
   , blit : ue ( [ ce(ne),{            visibility : ne ,buffer:{type:            "read-only-storage"                       } } ,{                  visibility : ne,buffer:{



   type : "read-only-storage"}},{      visibility              : ne ,                                                buffer  : { type :            "read-only-storage" }},{
   visibility:ne,storageTexture:{      access                  :/*e*/                                                "write-only"     ,            format:"r32uint"}},ce(ne
   ) ] ),                              voxel:                  ue([ce                                          (ne),{                  visibility  : ne ,                  texture
   :    {                              sampleType              :/* */                                          "uint"                  } } ,{      visibility              : ne ,
   storageTexture                            :    {      access                                                :/*i*/                  "write-only",/*t*/                  format
   :/* */                                    "r32uint"   }},ce(                                                ne)]),                  sky:ue      ( [ce(                  ne),ce
   ( ne ) , {visibility:ne,                        storageTexture          :{access:"write-only",format:i      } } ,{                  visibility  : ne , buffer : { type :
   "storage" }}]),city:ue([                        ce(ne)                  ,ce(ne),{visibility:ne,texture      :    {                  sampleType  :"uint"}},{visibility:ne
   ,/*r*/                                    storageTexture:  {                                                access                  :/*e*/      "write-only",/*a*/
   format                                    :/*l*/      "rgba32float"                                         } }]),                  ... ((      )=>  {      const
   e=(e,t                              )=> ({                  binding                                         :  e ,                  visibility  : ne ,            ...t})
   ;const                              t=[e(0                  ,    {                                          buffer                  :{type      :/* */            "uniform"
   } } ) , e ( 1 , {buffer:{type:      "uniform"               }}),e(                                                2  , { texture : {            sampleType              :/*t*/
   "unfilterable-float" }}),e(3,{      texture                 :    {                                                sampleType:"float"            }}),e(                  4  , {



         sampler                     :{type:              "filtering" }}),e(5,{                     buffer    :    {    type   :       "read-only-storage"         } } )];
         const a                     = e=>h.              createBindGroupLayout                     ( { entries : [...t,...e]});       const r                     =[e(19,
         {buffer                     :{type:              "read-only-storage"}}                     ) , e ( 21 , { buffer:{type:       "read-only-storage"         } }),e(
         30 ,{texture:{       sampleType   :       "unfilterable-float"        } }),e(       32  , {                                   texture              :     {
         sampleType   :       "unfilterable-float" } }),e(                     38  , {       buffer:                                   { type:              "read-only-storage"
         } } ) , e(40,{       buffer :{type:       "read-only-storage"         } } )];       const s                                   =[...r,              e (28,{
         texture       :     {       sampleType    :/*im*/                     "unfilterable-float"}                                   }),e(34       ,     {
         texture       :     {       sampleType    :/*e */                     "unfilterable-float"}                                   }),e(6,       {/* m*/
         storageTexture:     {       access:       "write-only"                ,format       :i}}),e                                   ( 8 , {       texture
         :     {       sampleType    :"uint"       } } ) , e (10,{texture:{sampleType:              "unfilterable-float"}              } ) , e ( 15,{
         buffer:       { type:       "read-only-storage"} } ) , e ( 16 ,{buffer:{type:              "read-only-storage"}}              ) , e ( 18 , {
         texture       :     {       sampleType    : "unfilterable-float" }})];return{              realPrimary :a([e(7,{              storageTexture
         :     {                     access:       "write-only"                ,format                                   :/*ak*/       "rg32uint"    } }),e(
         42  , {                     storageTexture:     {                     access:                                   "write-only"  ,format       :/*e */
         "r32float"                  }}),...       r ] ) ,                     realLandFill                              :a([e(7       ,     {       storageTexture
         :     {                     access:       "write-only"                ,format                                   :/*it*/       "rg32uint"           } }),e(
         41  , {                     texture       :     {                     sampleType                                :/* r*/       "unfilterable-float" }}),...
         r ] ) ,                     realMirror    :a([e(8                     ,     {                                   texture       :     {              sampleType
         :"uint"                     }}),e(9       ,     {                     storageTexture:{access:"write-only",format              : i}}),                     ...r]),
         realMassing                 : a([e(       20  , {                     buffer:       { type : "storage" } } ) ]),              realThings                  : a([e(
         22  , {                     buffer:       { type:                     "storage"     } } ) , e (43,{buffer:{type:              "storage"                   } })]),



                                                      realTall : a ( [ e (29,{                storageTexture : { access :"write-only",
                                                      format :"r32float"}})]),                realCells : a ( [ e ( 19 ,{buffer:{type:
                                                      "read-only-storage"}}),e                ( 37 , {buffer:{type:"storage"}}),e(39,{
                                                              buffer:{                                        type   :
                                                              "storage"                                       }}),e(51
                                                              ,{buffer                                        : {type:
                                                              "storage"                                       } } )]),
                                                              realLand                                        :   h  .
                                                              createBindGroupLayout                           (      {
                                                              entries:                                        [      {
                                                              binding:                                        0      ,
                                                              visibility                                      : ie|le,
                                                              buffer:{                                        type   :
                                                              "uniform"                                       }  } , {
                                                              binding:                                        1      ,
                                                              visibility                                      : ie|le,
                                                              buffer:{                                        type   :
                                                              "uniform"                                       }  } , {
                                                      binding:2,visibility:ie|                                le     ,
                                                      texture : { sampleType :                                "unfilterable-float"
                                                      }  }  , { binding : 52 ,                                visibility



         :  ie  |  le  ,  buffer  : { type :       "read-only-storage"                              }}]}),realTallGroup:a              ([e(30,{texture:{sampleType:
         "unfilterable-float" } } ) , e(31,{       storageTexture                                   :{access:"write-only"              , format : "r32float" }})]),
         realHeights : a ( [ ... r , e (23,{       storageTexture                                   :{access:"write-only"              , format : "r32float" }})]),
         realSweep                                 :a([...                                                 r,e(24,                     {/*ea*/                     texture
         :     {                                   sampleType                                              :/*l */                     "unfilterable-float"        } }),e(
         57  , {                                   texture                                                 :     {                     sampleType                  :/*ti*/
         "unfilterable-float"                      } }),e(                                                 25  , {                     storageTexture              :     {
         access:                                   "write-only"                                            ,format                     :i}}),e                     ( 56 ,{
         buffer:                                   { type:                                                 "storage"                   } })]),                     realLight
         : a ( [ ... r,e(8,{texture:{              sampleType                                              :"uint"                     } } ) , e ( 24 , { texture:{
         sampleType                 :              "unfilterable-float"                                    } }),e(                     26 , { texture :{sampleType:
         "unfilterable-float"}}),e(27              ,     {                                                 storageTexture              :{access:"write-only",format
         :i}})])                                   ,/*me*/                                                 realModelLight              :a([...
         r,e(8,{                                   texture                                                 :     {                     sampleType
         :"uint"                                   } }),e(                                                 33  , {                     storageTexture
         :     {                                   access:                                                 "write-only"                ,format
         :/*  */                                   "r32float"                                              } })]),                     realShade
         :a([...                                   s,e(54,                                                 {buffer                     :{type:
         "storage"                                 }})]),realShadeTiles:a([...s,e(55,{              buffer  :  {  type  :              "read-only-storage"
         } })]),                                   realShadeOrbs : a ( [ ... s ,e(45,{              storageTexture   :  {              access:
         "write-only"                              , format : "rgba32uint" } }),e(46,{              storageTexture   :  {              access:



                      "write-only",format:"rgba32uint"}}),e(49        ,{buffer                        : {type:        "storage"}})]),realLeaves:a([...s,e(47,{
                      texture : { sampleType :"uint"}}),e(48,{        texture:                        {/*mak*/        sampleType:"uint"}}),e(50,{buffer:{type:
                      "read-only-storage"}})]),realPath:a([...        r ,e(8,{                        texture:        {sampleType:"uint"}}),e(13,{buffer:{type
                                      :/*e i*/                        "storage"                       }}),e(15        ,{buffer
                                      : {type:                        "read-only-storage"             }}),e(17        ,{buffer
                                      : {type:                        "storage"                       } } )]),        realPhotons
                                      :a([...r                        , e(14,{                        buffer:{        type   :
                                      "storage"                       } } )]),                        realBeam        :a([...r
                                      , e(11,{                        buffer:{                        type   :        "read-only-storage"
                                      }}),e(12                        , { buffer : { type:"storage"}})])}})(),        digitize : ue ( [ce(ne),ce(ne),{
                                      visibility                      :   ne   ,  texture  :  {  sampleType  :        "unfilterable-float"  }  }  ,  {
                                      visibility                      :ne,storageTexture:{access:"write-only",        format:"r32uint"}}]),compose:ue(
                                      [ce(le),                        fe     (                        "unfilterable-float"),fe
                                      ("uint")                        ,  fe  (                        "unfilterable-float"),fe
                                      (/*t r*/                        "unfilterable-float"            ) ,fe(),        fe ( ),{
                                      visibility                      :  le  ,                        sampler:        { type :
                                      "filtering"                     } } ] ),                        bloom:ue        ([ce(le)
                                      , fe(),{                        visibility                      :  le  ,        sampler:
                                      { type :                        "filtering"                     } } ] ),        final :ue([ce(le),fe(),fe(),{visibility:
                                      le     ,                        sampler:                        { type :        "filtering"  }  }  ,  fe  (  )  ,  fe  (
                                      "unfilterable-float"            )]),type                        :ue([ce(        ie|le),fe(),{visibility:le,sampler:{type



                      : "filtering" } }]),albumDown:h.                        createBindGroupLayout ({                entries:[{binding:1,...fe()},{binding:2,
                      visibility : le , sampler:{type:                        "filtering"}}]}),album:h                . createBindGroupLayout ( { entries : [{
                      binding:0,...ce(ie|le)},{binding                        :2,visibility:le,sampler                : { type : "filtering" } } , {binding:3,
                      visibility                      :  le  ,                        texture:                                        {/*eal*/
                      sampleType                      :"float"                        ,/* ti*/                                        viewDimension
                      :/*me */                        "2d-array"                      } }]})};                                        const de
                      = e=> h.                        createPipelineLayout            (      {                                        bindGroupLayouts
                      : [e]});                        const he                        ={color:                                        {/* ma*/
                      operation                       : "add",                        srcFactor                                       : "one",
                      dstFactor  : "one" } , alpha : {                                operation                                       : "add",
                      srcFactor:"one",dstFactor:"one"}                                } ;const                                        ge  =  {
                      color:{operation:"add",srcFactor                                : "one",                                        dstFactor
                      :/*ke */                        "one-minus-src-alpha"           },alpha:                                        {/*it */
                      operation                       : "add",                        srcFactor                                       : "one",
                      dstFactor                       :/*rea*/                        "one-minus-src-alpha"                           }};const
                      me=(e,t,                        a,r,s,o=                        {})=>L({                                        layout :
                      de ( t),                        vertex:{                        module:e                                        ,/*l t*/
                      entryPoint                      : "vs" ,                        ...  o .                                        vertex},
                      fragment:{module:e,entryPoint:a,                        targets:[{format:r,...s?                                {blend:s
                      }:{}}]},primitive:o.primitive||{                        topology:"triangle-list"                                }  } ) ;
                      const be={realPrimary:["primary"                        , pe . realPrimary ,{}],                                realLandFill



                :["landFill",pe.realLandFill              , { } ] ,realMirror:[              "reflections"               ,  pe .       realMirror  , { } ] , realLight : [
                "lightPass",pe.realLight,{}]              ,  realModelLight : [              "modelLightPass"            ,  pe .       realModelLight ,{}],realShadeRest:[
                "main",pe.realShade,{PIXELS:              4 }],realShadeWalls:[              "main",                     pe    .       realShade,{PIXELS:3}],realShadeTop:
         ["main"                                                 ,  pe .                     realShade                   ,     {       PIXELS:
         8 } ] ,                                                 realShadeWallsRest          :     [                     "main",       pe    .
         realShade                                               ,     {                     PIXELS:                     9 } ] ,       realShadeGlass
         :     [                                                 "main",                     pe.realShade,{              PIXELS:       10 } ],
         realTileGround                                          :     [                     "tileMain",pe.              realShadeTiles,     {
         PIXELS:                                                 7 } ] ,                     realShadeOrbs:              ["orbs"       ,  pe .
                realShadeOrbs , { }],                            realLeafWalls               :     [       "leafShade"   ,  pe .       realLeaves , { PIXELS : 5}],
                realLeafRest    :   [                            "leafShade"                 ,  pe .       realLeaves    ,     {       PIXELS : 6 }]};const ye={...
                Object .fromEntries([                            "realPrimary"               ,/*im*/       "realLandFill",/*e */       "realMirror" , "realLight" ,
                                     "realModelLight"            ,/* m*/                     "realShadeRest"      ,/*ake it re*/       "realShadeWalls"
                                     ,/*al*/                     "realShadeOrbs"             ,/* t*/              "realLeafWalls"      ,/*im*/
                                     "realLeafRest"              ].map((                     e=> [e,              be [ e ] ]))),       realShade
                                     :     [                     "main",                     pe    .                     realShade     , { }],
                                     realShadeCity               :     [                     "main",                     pe    .       realShade
                                     ,     {                     PIXELS:                     1 } ] ,                     realShadeOrbsAll:   [
         "main",pe.realShade,{PIXELS:                     2 } ] } ;let we=null;              const                       Te=()=>       we ??= Object . fromEntries(Object.
         entries(ye).map((([e,[t,a,r]                     ]  )=>  [  e  ,  h  .              createComputePipeline       ( j ( {       layout : de ( a),compute:{module:W,
         entryPoint:t,constants:r}}))                     ] ) ) ) ; const  Pe={              dropOrbs                    :     [       "orbs" ,pe.realShadeOrbs,{DROP:1}],



         dropLeafWalls               :     [              "leafShade"  ,  pe  .              realLeaves                  ,     {       PIXELS : 5 ,DROP:1}],dropLeafRest:[
         "leafShade"                 ,  pe .              realLeaves,{PIXELS:6,              DROP:1}                     ]  }  ;       const  Ge =new Set,xe=new Set;const
         Se=(e,t                     )=>(a,r              = Object . keys(e),s=              false                       )=>{let       o=t.get(a);if(!o)t.set(a,o={pipes:{
         }     ,                     pending       :   new                     Set   ,       failed:                     false})       ; if(o.
         failed)                     return null   ;let i=                     true  ;       for   (                     const t       of  r){
         if ( o.                     pipes[t       ]     )                     continue;     i=false                     ; if(o.       pending
         .has(t)                     )/*e */       continue;                   o     .       pending                     .add(t)       ;const[
         r,l,n]=                     e [ t];       const u                     = A ( {       layout:                     de (l),       compute
         :     {                     module:       W     ,                     entryPoint    :  r  ,                     constants     :{...n,
         FEAT:a}       } },s).       then ((       e=> { o . pipes[t]=e})).catch((e=>{       console                     .error(       "specialised pipeline",a,t,e
         ) ; o .       failed=       true}))       .finally((()=>{o.pending.delete(t);       Ge    .                     delete(       u);xe.delete(u)}));Ge.add(u)
         ; if(s)       xe.add(       u  )  }       return i?o.pipes:null};const Ue=new       Map,Be=                     new Map       , Re=Se(be,Ue),Me=Se(Pe,Be);
         if (T){       Re ( T.       mask,T.       names .                     filter(       (e=>be[                     e ])));       Me ( T.
         mask,T.       names .       filter(       (e=>Pe[                     e ])))}       const                       Ee    =       await v
         ({beam:       me(H,pe       . beam,       "fs",i,                     he  , {       vertex:                     {/* m*/       buffers
         :  [  {       arrayStride   :  32 ,       stepMode                    :/*ak*/              "instance"    ,/*e */              attributes
         :  [  {       shaderLocation:  0  ,       offset:                     0     ,              format:       "float32x4"          }  ,  {
         shaderLocation:  1  ,       offset:       16    ,                     format:              "float32x4"   } ]}]},              primitive
                :     {       topology             :/*it*/                     "triangle-strip"            } } ) ,                     beamReal : me(H,pe.beam,"fs",i,he,{
                vertex:       {/* r*/              entryPoint                  :/*ea*/                     "vsReal"                    ,buffers:[{arrayStride:32,stepMode:
                "instance"    ,/*l */              attributes                  :  [  {                     shaderLocation              : 0 ,offset:0,format:"float32x4"},{



                shaderLocation :1,offset:16,              format:"float32x4"}]}                     ]  }  , primitive : {              topology                    :/*ti*/
                "triangle-strip" }}),specks:              me(H,pe.beam,"fsDark"                     , i , ge , { vertex:{              entryPoint                  :/*me*/
                "vsDark"  ,  buffers  :  [ {              arrayStride  :  32  ,                     stepMode :"instance",              attributes                  :  [  {
         shaderLocation                            :  0  ,                     offset:       0     ,                     format:       "float32x4"                 }  ,  {
         shaderLocation                            :  1  ,                     offset:       16    ,                     format:       "float32x4"                 } ]}]},
         primitive                                 :     {                     topology      :/*  */                     "triangle-strip"} }),                     blit:A(
         {layout                                   :de(pe.                                   blit ),                     compute       : { module :Y,              entryPoint
         :"main"                                   } } ) ,                                   voxel:A                     (     {       layout :de(pe.              voxel),
         compute                                   :     {                                   module:                     $     ,       entryPoint   :              "main"}
                }),skyTable:A({layout              :de(pe.                                   sky ),compute:{module:Q,entryPoint:       "table"       } } ) ,       skyLight
                :A({layout:de(pe.sky)              ,/*ma*/                                   compute : { module : Q ,entryPoint:       "light"       } } ) ,       city:A(
                { layout:de(pe.city),              compute                                   : { module :J,entryPoint:"main"}}),       realThingsDrawn: L ({       layout:
                                     "auto",       vertex:                                   {module                     :  W  ,       entryPoint           : "thingVs" },
                                     fragment      :     {                                   module:                     W     ,       entryPoint           :  "thingFs" ,
                                     targets       :  [  {                                   format:                     "rg32uint"    } ] } ,              primitive  : {
                                     topology      :/*ke*/                     "triangle-list",/* */                     cullMode      :/*it*/                     "front"
                                     }     ,       depthStencil                :     {       format:                     "depth32float",/* r*/                     depthWriteEnabled
                                     : true,       depthCompare                :"less"       }}),...                     ( ()=>{       const e                     =(e,t,a
         , r = { })=>L({layout:de(pe.                     realLand ) , vertex:{              module:                     W     ,       entryPoint                  :  e  ,
         constants : r } , fragment:{                     module:W,entryPoint:t              ,/*ea*/                     targets       :  [  {                     format:
         "rg32uint"  }  ,  { format :                     "r32float"  }  ]  } ,              primitive                   :     {       topology                    :/*l */



         "triangle-list"                                  ,  cullMode  :  a } ,              depthStencil                :     {       format     :    "depth32float"    ,
         depthWriteEnabled                                : true ,depthCompare:              "greater"                   } } ) ;       return{ landBoxes : e ("landBoxVs",
         "landBoxFs"                                      ,"back",{LAND_LIST:0}              )     ,                     landTanks     :e("landBoxVs","landTankFs","back",
         {/*ti*/                                                 LAND_LIST                   : 1 }),                     landBoxesFar  :  e  (
         "landBoxVs"                                             ,/*me*/                     "landBoxFarFs"              ,"back"       ,     {
         LAND_LIST                                               : 2 }),                     landTanksFar                :  e  (       "landBoxVs"
         ,/*  */                                                 "landTankFarFs"             ,  "back"  , {              LAND_LIST     : 3 }),
         landPortalBoxes                                         :  e  (                     "landPortalVs"              ,/*ma*/       "landPortalBoxFs"
         ,"back"                                                 ,     {                     LAND_LIST:4}),              landPortalTanks:  e (
         "landPortalVs"                                          ,/*ke*/                     "landPortalTankFs",         "back",       {   LAND_LIST  :  5  }  )  ,
         landPortalGround                                        :  e  (                     "landPortalGroundVs",       "landPortalGroundFs", "none"),landQuads:e(
         "landQuadVs"                                            ,/* i*/                     "landQuadFs"  ,"none"       )     ,       landSpire : e("landSpireVs",
         "landSpireFs"                                           ,"back"                     )     ,              landLetters:e(       "landLetterVs"
         ,/*t */                                                 "landLetterFs"              ,/*re*/              "front"   )  ,       landOrbs
         :  e  (                                                 "landOrbVs"                 ,/*al*/              "landOrbFs"  ,       "front"
         )     ,                                                 landGround                  :  e  (                     "landGroundVs",/* t*/
         "landGroundFs"                                          ,"none"                     )}})(),                     realLeafReset : A ( {
         layout:                                                 de (pe.                     realShadeOrbs               )     ,       compute
         :{module:W,entryPoint:"leafReset"}}              ) , realLeafArgs :A({              layout:                     de (pe.       realShadeOrbs ) ,compute:{module:W,
         entryPoint  :  "leafArgs"  }  } ) ,              realTileReset : A ( {              layout:                     de (pe.       realShade ) , compute : { module:W,
         entryPoint  :  "tileReset"  } } ) ,              realTileArgs  : A ( {              layout:                     de (pe.       realShade ) , compute : { module:W,



         entryPoint       :            "tileArgs"              } } ),            realBeam:A({layout            :de(pe                              . realBeam),compute:{module:W,
         entryPoint       :            "worldBeam"             } } ),            realMassing : A ({            layout                              : de(pe.realMassing),compute:{
   module                  :  W ,      entryPoint              :/*i*/      "massing"               } } ),      realThings                          : A ({
   layout                  :de(pe      ./*m*/                  realThings  )    ,                  compute     :    {                              module
   :  W ,                                    entryPoint  :/*e*/            "thingsPass"                        } } ),                              realThingsReset
   : A ({                                    layout      :de(pe            ./* */                              realThings                          )    ,
   compute                                         :    {                  module                              :  W ,                              entryPoint:"thingsReset"
   } } ),                                          realCells               : A ({                              layout                              : de ( pe . realCells ),
   compute                                         :    {                  module                              :  W ,                              entryPoint
   :/* */                                          "cellsPass"             } } ),                              realLandReset                       : A ({
   layout                  :de(pe                  ./*m*/                  realCells               )    ,      compute                             :    {
   module                  :  W ,                  entryPoint              :/*a*/                  "landReset" } } ),                              realTall
         : A({layout:de(pe.                        realTall                      ),compute:{module:            W , entryPoint :"tallPass"}}),      realTallGroup:A({layout:de(pe.
         realTallGroup  ) ,                        compute                       :  {  module : W ,            entryPoint:"tallGroupPass"}}),      realHeights : A({layout:de(pe.



                realHeights),compute:{module       :  W  ,                     entryPoint    :/*ke*/                     "heightsPass"        } } ) , realSweep:A({
                layout : de ( pe.realSweep),       compute                     :     {       module:                     W     ,              entryPoint:"sunSweep"
                }}),realSweepLocal:A({layout       :de(pe.                     realSweep     )     ,                     compute              :{module:W,entryPoint
         :/* i*/                                   "sunSweepLocal"             } } ) ,       realMatte                   : A ( {       layout:                     de (pe.
         realPath                                  )     ,                     compute       :     {                     module:       W     ,                     entryPoint
         :/*t */                                   "pathMatte"                 } } ) ,       realRays                    : A ( {       layout:                     de (pe.
         realPath                                         )     ,       compute              : { module :W,              entryPoint    :/*re*/
         "pathRays"                                       } } ) ,       realGloss            :A({layout:de(              pe    .       realPath
         )     ,                                          compute       :     {              module  :  W ,              entryPoint    :/*al*/
                "pathGloss"  }  } ) ,                            realRough                   : A ( {       layout:       de (pe.       realPath
                ) ,compute:{module:W,                            entryPoint                  :/* t*/       "pathRough"   } } ) ,       realPhotons
                : A ( { layout:de(pe.                            realPhotons                 )     ,       compute       :     {       module:
                                     W     ,                     entryPoint                  :/*im*/              "photons" }}),       digitize
                                     : A ( {                     layout:                     de (pe.              digitize  )  ,       compute
                                     :     {                     module:                     Z     ,              entryPoint   :       "main"}
                                     }),warm                     : A ( {                     layout:                     "auto",       compute                     :     {
                                     module:                     se    ,                     entryPoint                  :"main"       } } ) ,                     compose
                                     : L ( {                     layout:                     de (pe.                     compose       )     ,                     vertex:
         {module:ee,entryPoint:"vs"},                            fragment                    :     {                     module:              ee , entryPoint:"fs",
         targets:[{format:i},{format:                            i } ]},                     primitive                   :     {              topology            :
         "triangle-list" }}),down:me(                            te ,pe.                     bloom ,                     "down",              i),up:me(te,pe.bloom,



  "up",i,he),final:me(               ae , pe .final,          "fs",               m ) ,     grab : me ( ae ,pe.final,     "grab"                             ,  "rgba16float" ) ,
  thumb:me(ae,pe.final               ,   "thumb"   ,          "rgba8unorm"        )   ,     type:me(re,pe.type,"fs",m     ,   {                              color : { operation:
  "add"               ,/**/               srcFactor           :/**/               "one"     ,/**/                         dstFactor                     :/**/
  "one-minus-src-alpha"}  ,               alpha               :   {               operation :/**/                         "add"                         ,/**/
  srcFactor           :/**/               "one"                    ,/**/     dstFactor      :/**/                         "one-minus-src-alpha"         } },{
  vertex              :   {               buffers                  : [ {     arrayStride    : 48,                         stepMode                      :/**/
  "instance"         ,                    attributes                    : [ {               shaderLocation : 0 ,          offset                             :  0 , format :
  "float32x4"  }  ,  {                    shaderLocation                : 1 ,               offset : 16 ,format:          "float32x4"                        }      ,      {
  shaderLocation                          : 2 ,                    offset    : 32,          format                        :/**/                                             "float32x4"
  }]}]}                                   ,/**/                    primitive :   {          topology                      :/**/                                             "triangle-strip"
  } }),                                   albumDown           : me(               oe,pe     ./**/                         albumDown                                         ,/**/
  "down"                                  ,/**/               "rgba8unorm"        )   ,     picture                       : me(                                             oe,pe
  ./**/                              album,"picture"          , m,{               color     :  {  operation : "add" ,     srcFactor:"one",dstFactor     :/*e  make it real*/
  "one-minus-src-alpha"              }  ,  alpha : {          operation           :/**/     "add" , srcFactor :"one",     dstFactor               :     "one-minus-src-alpha"



  } },{               vertex         : { entryPoint:          "pictureVs"         ,/**/     buffers:[{arrayStride:96,     stepMode                           :    "instance"    ,
  attributes          :[0,1          ,2,3,4,5].map((          e=>({               shaderLocation:e,offset:e*16,format     :/**/                              "float32x4"})))}]}})
  } ) ;               const     Ae =(               )=> (     _t[75               ]>.5?     4:0)|                         ( _t[                         44 ]<
  1e5?8               :0)|(     _t  [               128]>     0?16:               0 )|(     _t[83                         ]>0||                         _t[87
  ] >0?               32:0)     |(_t[               123]>          .5?64     :0)|(          _t  [                         108]>                         .5  ?
  128:0               )|(_t     [145]               > 0 ?          256:0     )|(_t          [100]                         > 0 ?                         512:0
  )|(_t               [ 1]>     1300?               1024:               0 )|(               _t[24]>0||_t[66]<1e5          ?2048                              :0)|(_t[76]>0||
  _t[77               ] >0?     4096:               0 )|(               _t  [               150]&(32768|131072)?          8192:                              0 ) | (_t[150]&
  524288              ? 0 :     16384               )|(_t          [156]     > 0 ?          65536                         :0)|(                                             _t  [
  234]>               0   ?     131072              : 0);          function  Le(e,          t ) {                         const                                             a =e.
       cam,r     =[0,1          , 2].               map((     e=>t[               e]-a[     e])),                         s   =                                             Math.
       hypot     (...r          );if(               s<=t[     3 ] *               1.01)     return null                   ;/**/                                             const
            o=(e,                    t)=>e[0]*t[0]+e          [1]*t               [1]+e     [2]*t[2];const i=(e,t)=>[     e[1]*t[2]-e[2]*t[1],e[2]*     t[0]-e[0]*t[2],e[0]*
            t[1]-                    e [ 1 ] *t[0]];          const               l =e.     yaw,n=e.pitch??0;const u=     [Math.sin(l)*Math.cos(n),     Math . sin(n),-Math.



         cos(l)*Math.cos(n)            ] ,c=[                  Math .      cos ( l),0,Math.sin(l)];            const                   f=i(c,      u);const p=Math.tan(e.fov/2),d
         = p*1080/1920,h=e.            shift                   ?? 0 ;      const m=r.map((e=>e/s));            const                   b=i(m,      Math.abs(m[1])<.9?[0,1,0]:[1,0
   ,0]),y                  =Math.      hypot(                  ...b);      const                   w = b.      map ((                  e=>e/y      )),T=i
   (m,w);                  const       P=t[3]                  / s,G=      Math .                  sqrt(1      -P*P);                  let x=      Infinity
   ,  S =                              Infinity                , U =-      Infinity                , B =-      Infinity                ; for(      let e=
   0;e<64                              ;e++){                  const       t=e/64                  *  2 *      Math .                  PI   ;      const
   a=[0,1                              , 2 ].                  map ((      e=>m[e]*G+(w[e]*Math.cos            (t)+T[                  e  ] *      Math.sin(t))*P));const r
   =o(a,u                              );if(r                  <.05){      x = S = - Infinity ;U=B=            Infinity                ;/* */      break}const s=(o(a,c)/r/
   p+1)/2                              *1920,                  i=(1-(      (o(a,f      )/r-h)                  /d+1)/                  2  ) *      1080;x
   =Math.                              min(x,                  s );U=      Math .      max(U,                  s );S=                  Math .      min(S,
   i );B=                  Math .      max(B,                  i )}x=      Math .            max(0,                  Math .      floor(            x-3));
   S=Math                  .max(0      ,Math.                  floor(      S-3));            U=Math                  . min(      1920 ,            Math .
         ceil(U+3));B=Math.                  min(1080,Math.ceil            (B+3))                  ; if(U                  <=x||B                  <= S)return null;const R=Math.
         min(2,Math.sqrt(g.                  width*g.height/((U            -x)*(B                  -S))))                  ;/*t*/                  return{ x0 :x,y0:S,k:R,w:Math.



                              floor ( (U-x)*R),h:Math.                floor((B                        -S)*R)}}        const ve=(e,t)=>h.createBuffer({
                              size  :  e , usage : t |                GPUBufferUsage                  ./*ime*/        COPY_DST } ) ; const  Ve=ve(656,
                              GPUBufferUsage.UNIFORM);                const Ie                        = ve(48,        GPUBufferUsage.UNIFORM);const Oe
                      = ve(64,                        GPUBufferUsage  .UNIFORM                        ) ;const        ke = ve(                        2560   ,
                      GPUBufferUsage                  .UNIFORM        ) ;const                        Ne=ve(d*        4      ,                        GPUBufferUsage
                      .STORAGE                        ) ;const        We = ve(                        128 *64*        128    ,                        GPUBufferUsage
                      .STORAGE                        ) ;const        De =80;const Fe=                ve(De*De        * 25*16,                        GPUBufferUsage
                      .STORAGE                        ) ;const        Ce =ve(16+De*De*                24 * 4 ,        GPUBufferUsage                  .STORAGE
                      |/*  m*/                        GPUBufferUsage  .INDIRECT);const                _e = ve(        128    ,                        GPUBufferUsage
                      . STORAGE);const ze=1024;const Xe=ve(16,        GPUBufferUsage  .UNIFORM        ),qe=ve(        256    ,                        GPUBufferUsage
                      . STORAGE );const je=h.createBindGroup({        layout :        Ee.warm.        getBindGroupLayout( 0 ),                        entries:
                      [ { binding : 1 ,resource:{buffer:Xe}},{        binding:        2      ,        resource        :{buffer                        :qe}}]})
                      ;  const                        He=.5,Ye        =128,$e=                Math.ceil(2e3/Ye        ) ;const                        Qe =320;
                      const Je                        =/*ake*/        GPUTextureUsage         .STORAGE_BINDING        |/* it*/                        GPUTextureUsage
                      ./* re*/                        TEXTURE_BINDING ;  const                Ke    =    h   .        createTexture                   ({size:[
                      Qe ,Qe],                        format :        "r32float"                      , usage:        Je } ) ;                        const Ze
                      =   h  .                        createTexture   ({size:[                        Qe/5,Qe/        5   ]  ,                        format :
                      "r32float"                      , usage:        Je } ) ;                        const et        = ve(Qe*                        Qe * 80,
                      GPUBufferUsage                  .STORAGE        ) ;const                        tt=ve(6*        16 + (262144+32768+131072+16384+
                      2048+512                        ) * 32 ,        GPUBufferUsage                  .STORAGE        | GPUBufferUsage.INDIRECT);const
                      at=ve(Qe                        *Qe*160,        GPUBufferUsage                  .STORAGE        ) ;let rt={n:[1,1]};const st=.2;



         let ot=                                          null , it=0;const lt=              e=>{rt.                     heights       ?./*a*/                     destroy
         ( );rt.                                          shadows?.forEach((e=>              e     .                     destroy       ()));rt                     . local
         ?./*l*/                                          destroy ( ) ;const t=              GPUTextureUsage             ./* t*/       STORAGE_BINDING             |/*im*/
         GPUTextureUsage                                         ./*e */                     TEXTURE_BINDING             ,a=Math       . max (              ... e);
         rt={n:e                                                 ,/* m*/                     heights                     :  h  .       createTexture        ({size:
         e     ,                                                 format:                     "r32float"                  ,usage:       t } ) ,              shadows
         :[0,1].                                                 map (((                     )=>     h    .              createTexture ({size:       e     ,
         format:                                                 i,usage                     : t }))),made:              true  ,       local :       ve  ( (
         Math  .                                                 ceil(a/                     Ye ) +$e)*a*8,              GPUBufferUsage./*ak*/       STORAGE
         )}};lt(                                                 [1,1]);                     const         nt=ve(n       . segs*       32           ,
         GPUBufferUsage                                          .VERTEX                     );const       ut=ve(n       .segs3*       48           ,
         GPUBufferUsage                                          ./*e */                     STORAGE       );const       ct=ve((       n.segs3+f)*32,
         GPUBufferUsage                                          ./*it*/                     STORAGE              |/* real tim*/       GPUBufferUsage.VERTEX
         );const                                                 ft=ve(n                     .ops*p,              GPUBufferUsage       ./*e */       STORAGE
         );const                                                 pt=ve(n                     .faces*              32           ,       GPUBufferUsage./* m*/
         STORAGE                                                 );const                     dt=ve(n                     . text*       16    ,              GPUBufferUsage
         ./*ak*/                                                 STORAGE                     );const                     ht=ve(n       .glyphs              *  48 ,
         GPUBufferUsage                                          .VERTEX                     );const                     gt=ve(n       ./*e */              pictures
         *96,GPUBufferUsage.VERTEX);const mt              =()=>h.createTexture(              {size:[                     RASTER.       w     ,                     RASTER.
         h  ] , format : "r32uint" , usage :              GPUTextureUsage     .              STORAGE_BINDING             |/*it*/       GPUTextureUsage             ./* r*/
         TEXTURE_BINDING | GPUTextureUsage .              COPY_SRC });const bt=              mt(),yt                     = mt(),       wt=mt()                     ; const



  Tt=[128,64];const Pt               =      h      .               createTexture({          size:               Tt  ,     format  :  i  ,  usage  :          GPUTextureUsage    .
  STORAGE_BINDING    |               GPUTextureUsage               ./*eal time  */          TEXTURE_BINDING     } ) ;     const  Gt =[128,64];const          xt=h.createTexture({
  size:               Gt  ,     format              :/**/               "rgba32float"       ,/**/               usage               :/**/               GPUTextureUsage
  ./**/               STORAGE_BINDING               |/**/               GPUTextureUsage     ./**/               TEXTURE_BINDING     } ) ;               const
  St=h.               createSampler({               magFilter           :/**/               "linear" ,          minFilter           :/**/               "linear"
  ,/**/               addressModeU:                 "repeat"            ,/**/               addressModeV        :/**/               "clamp-to-edge"     } ) ;
  const    Ut  =  h  .          createSampler       (   {               magFilter           :/**/     "linear"  ,/**/               minFilter                :   "linear"  ,
  addressModeU       :          "clamp-to-edge"     ,/**/               addressModeV        :/**/     "clamp-to-edge"               } ) ;                    const  Bt = h .
  createSampler                 (   {               magFilter           :/**/               "linear"       ,minFilter               :/**/                                   "linear"
  ,/**/                         mipmapFilter        :/**/               "linear"            ,/**/          addressModeU             :/**/                                   "clamp-to-edge"
  ,/**/                         addressModeV        :/**/               "clamp-to-edge"     ,/**/               maxAnisotropy       :8});                                   const
  Rt  =                         new                 Float32Array        ( n .               segs*               8 ) ;               const                                   Mt  =
  new                                Float32Array(n.               segs3*12);const          Et  =               new                 ArrayBuffer         ( n.ops*p);const At=
  new                                Uint32Array(Et)               ,   Lt   =  new          Float32Array        (Et);               const               vt=new ArrayBuffer(n



   .faces                                    * 32);const Vt=new            Float32Array            ( vt),      It = new Uint32Array(vt);const            Ot = new Float32Array(n.
   text*4                                    ) ; const  kt =new            Float32Array            (  n .      glyphs * 12 ) ; const  Nt =new            Float32Array(n.pictures*
   24 ) ;                                          const                   Wt=new                  Float32Array(164);                              const
   Dt=new                                          Float32Array            ( 12),                  Ft=new      Uint32Array                         ( Dt .
   buffer                                          ) ,Ct=                  new/*make */            Float32Array( 16);                              const
   _t=new                                          Float32Array            (640);let zt            =0,Xt=      0,qt=0                              ,jt=0,
   Ht =0,                                          Yt =0,                  $t =0,      Qt =0;      let Jt      = - 1 ,Kt=-1;const Zt=h.                  createTexture  ( {
   size:[                                          ALBUM.                  w    ,      ALBUM.      h    ,      ALBUM .n],mipLevelCount:                  ALBUM  .  levels ,
   format                                          :/*i*/                  "rgba8unorm"      ,   usage  :      GPUTextureUsage                                             ./*t*/
   RENDER_ATTACHMENT                               |/* */                  GPUTextureUsage   ./*real ti*/      TEXTURE_BINDING                                             }  ) ;
   const                                           ea = [                  ...                     Array(      ALBUM.                                                      n ) ].
   map(((                                          e,t)=>                  [  ...                  Array(      ALBUM.                                                      levels
   )].map(((e,a)=>Zt.createView({            dimension : "2d" ,            baseArrayLayer          :  t ,      arrayLayerCount:1,baseMipLevel      :a,mipLevelCount:1})))))
   ; const  ta=new Set;const aa={            mosaic : 1,limitY:            RASTER                  .  h ,      wobble : [ 0 ,0,0],tear:[0,0],      voxel:null};let ra=null,



         sa = null;const oa=await e(h,A);let       ia={...aa};let la=0,na=null,                     ua=0,ca=true,fa=0;let
         pa=false,da=false,ha=false;const ga       ={seg(e,t,a,r,s,o,i,l){if(Xt                     >=n.segs)return;const
         u=Xt++*8;Rt[u]=e;Rt[u+1]=t;Rt[u+2]=       a;Rt[u+3]=r;Rt[u+4]=s;Rt[u+5                     ]=o;Rt[u+6]=i;Rt[u+7]
                       = l } ,                     seg3(e,                     t,[a,r,                     s],o=-2
                       ,i=true                     ,l=0,u=                     0 , c =                     false,f
                       =false)                     { if(qt                     >=  n .                     segs3 )
                       return;                     if(a<0)                     zt++;Mt                     . set([
                       ...e,o,                     ...t,l*                     u,a,r,s                     ,(i?1:0
                       )+(c?2:                     0)+(f?8                     : 0 )],                     qt++*12
                       )  }  ,                     segs3 ( e,t){t=Math.min(t,n.                            segs3 -                     qt ) ; if ( t <= 0)return;Mt.set(e.
                       subarray                    (0,t*12),qt*12);for(let a=0;                            a<t;a++                     )if(e[a*12+8]<0){zt++}qt+=t},face(e
                       ,t,a,r,                     s , o , i ) {if(Ht>=n.faces)                            return-                     1;const l=Ht*8;Vt[l]=e;Vt[l+1]=t;Vt
                       [l+2]=a                     ;Vt[l+3       ]=r;Vt[                                   l+4]=s;
                       Vt[l+5]                     =o;It[l       + 6]=i;                                   return Ht++
                       }     ,                     stroke(       e,t,a,r                                   ){if(Yt
                       >=  n .                     text  )              return-                            1;const
                       s=Yt*4;                     Ot[s]=e              ;Ot[s+1                            ]=t;Ot[
                       s+2]=a;                     Ot[s+3]              =  r  ;                            return Yt++
                       }     ,                     display                     (e){ia=              {...ia,...e}},real(e)
                       {ra=e},                     learn(e                     ){sa=e}              , learnState :()=>oa.
                       state ,                     type ({                     text:e,              x:t,y:a,cap:r,color:s



       =[1,1,1],alpha:          o =1,               tracking       : i =0,align:l=          "left"                        ,glyphAlpha:u=null,face:c          = "sans" } ) {if(!y)
       return 0;const{          quads               : f ,          width : p } =y.          layout                        ( e , r,i,c);const d=l===          "center" ?t-p/2:t;f.
  forEach             (((e,     t)=>{               if($t     >= n.               glyphs    || e.                         ch===                         " " )
  return;             const     r=o*(               u?u(t     ,e.ch               ):1);     if (r                         <= 0)                         return;
  const               i   =     $t++*12;kt          .set(     [d+e.                         x0,a+                         e.top                         ,d+e.
  x0+e.               w,a+e     . top+e.h,          ...e.     uv  ,                         ...s,                         r],i)                         } ));
  return p},typeWidth:(e,t,     a=0,r     =/**/     "sans"    )=>y?     y.layout(e,t,a,     r ) .                         width:0,monoAdvance:               (e,t="mono")=>y
  ?y.advance(t)*e:0,rect(e,     t,a,r     ,s,o=     1){if     (!y||     $t>=n.glyphs||o     <=0||                         a<=e||r<=t)return;kt               . set([e,t,a,r,
  ...y.               cell.     solid          , ...s,o],     $t++*               12)},     glow(                         e,t,a                                             ,r,s=
  1){if               (!y||     $t>=n          .glyphs||s     <= 0)               return;   kt  .                         set([                                             e-a,t
  -a,e+               a,t+a     ,...y               .cell     .glow               ,...r     , s],                         $t++*                                             12)},
  picture             (e,t,     a=1,r               =[1,1     ,1],s               =[960     ,540]                         , o =                                             1600,
  i=[0,               1 ]){     if(Qt               >= n.          pictures ||!ta.          has(t)||a<=0)return false     ;Nt.set([...e.flatMap(((e     ,t)=>[...e,i[t]??0])
  ),t,a               ,...s     ,...r               , o],          Qt++  *  24 ) ;          return true},over(){if(Jt     <0){Jt=Qt;Kt=$t}},stats:(     )=>Ma,faceCount:()=>



   Ht , strokeCount:()=>Yt,            blit(e                                    ) { if (jt>=n.ops)            return;const t=jt++*(p/4);At[t            ] = e . kind ;At[t+1]=e.
   minterm;At[t+2]=e.mask??            0;At[t                                    +3]=e.first??0;At[            t + 4 ] =e.count??0;At[t+5]=e.            value??0;const a=e.box||
   [ 0,0,                  RASTER      .  w ,                                          RASTER                              .h];Lt                  .set(a
   ,t+8);                  Lt.set      ( e.m0                                          ||[0,0                              ,0,0],                  t+12);
   Lt.set                  ( e.m1      ||[0,0                                          ,0,0],                              t+16)}                  }    ;
   const                   ma =h.      createBindGroup                                 (    {                              layout                  : pe .
   album,entries:[{binding:            0    ,                                          resource                            :    {                        buffer : Ve } } ,{
   binding:2,resource:Bt},{            binding                                         :  3 ,                              resource                      : Zt .createView({
   dimension               :/*m*/      "2d-array"                                      })}]})                              ;const                                          ba=ea.
   map ((                  e=> e.      slice(                                          0,-1).                              map ((                                          e=> h.
   createBindGroup         (    {      layout                                          : pe .                              albumDown                                       ,/*e*/
   entries                 :  [ {      binding                                         :  1 ,                              resource                                        : e},{
   binding:2,resource:Ut}]}            )))));let ya="";function wa(){            if(!Pa?.code||!ya)                        return;                 const[e,t]=Ta,a=t/1080,r
   =6*a,s=12*a;const o=Math            . ceil (e/r),i=Math.ceil(t/s);            const    l  =  new                        OffscreenCanvas         ( e , t),n=l.getContext(



   "2d" ) ; n.fillStyle="#000";n.      fillRect                (0,0,e                                                , t ) ; n . font =            `400 100px "Fira Code"`;
   const  u =100*r/n.measureText(      "M" ).                  width;                                                n    .    font   =            `400 ${u}px "Fira Code"`
   ;  n .                              fillStyle               =/* */                                          "#fff"                  ;  n .      textBaseline            =/* */
   "alphabetic"                        ;let c                  =0;for                                          (let e                  =0;e<i      ;e++){                  let t=
   ""   ;                                    while(      t    .                                                length                  < o ){      const                   e =ya.
   slice(                                    c,c+o-      t    .                                                length                  );t+=e      ;c=(c+                  e    .
   length ) %ya.length}for(                        let a=                  0 ; a < o;a++)if(t[a]!==" ")n.      fillText                (t[a],      a * r,e*s+.8*s)}h.queue.
   copyExternalImageToTexture                      (    {                  source:l},{texture:Pa.code},[e      , t])}                  let Ta      = [0,0],Pa=null;function
   Ga(e,t                                    ) {if(      Ta [0]                                                ===e&&                  Ta [1]      === t)      return;
   Ta=[e,                                    t];for      (const                                                e   of                  Object      ./*m*/      values
   (Pa||{                              } ))e.                  destroy                                         ?. ();                  const       a=(e,t            , a =1
   )=> h.                              createTexture           ({size                                          :[e,t]                  ,/*a*/      format            :  i ,
   mipLevelCount  :  a  , usage :      GPUTextureUsage         ./*k*/                                                RENDER_ATTACHMENT|            GPUTextureUsage         ./*e*/
   TEXTURE_BINDING});const r=Math      .max(1                  ,e>>1)                                                ,s=Math.max(1,t>>1            )    ;                  const



         o=Math.                     min (l,              Math.floor(Math.log2(                     Math.min(r,s))));Pa={beamNow       :a(e,t)                     ,/* i*/
         phosphorA                   :a(e,t)              , phosphorB : a(e,t),                     scene:a(e,t),bloom:a(r,s,o),       real:h.                     createTexture
         ({size:                     [ e,t],              format  : i , usage :                     GPUTextureUsage            .       STORAGE_BINDING             |/*t */
         GPUTextureUsage      ./*real time*/       TEXTURE_BINDING             |/*  */       GPUTextureUsage                           ./*ma*/              COPY_SRC
         |/*ke it rea*/       GPUTextureUsage      ./*l */                     RENDER_ATTACHMENT} ),                                   held:h.              createTexture
         ( {size:[e,t],       format:i,usage       :/*ti*/                     GPUTextureUsage./*m*/                                   TEXTURE_BINDING      |/*e */
         GPUTextureUsage./* */       COPY_DST      }),land                     :  h  .       createTexture                             ({size:       [ e,t],
         format:       "rg32uint"    ,usage:       GPUTextureUsage             ./*ma*/       STORAGE_BINDING                           |/*ke*/       GPUTextureUsage
         ./* i*/       TEXTURE_BINDING|/*t*/       GPUTextureUsage             ./* r*/       RENDER_ATTACHMENT                         |/*ea*/       GPUTextureUsage
         ./*l */       COPY_SRC      }  )  ,       leafA :h.createTexture({size:[e,t],              format :"rgba32uint",              usage        :
         GPUTextureUsage./*t*/       STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING})              ,   leafB   :   h   .              createTexture(
         {size:[       e , t],       format:       "rgba32uint",usage:GPUTextureUsage.              STORAGE_BINDING     |              GPUTextureUsage
         ./*im*/                     TEXTURE_BINDING}  ) ,                     leafList                                  :  h  .       createBuffer  ({size:
         (8+2*e*                     t ) *4,       usage :                     GPUBufferUsage                            ./*e */       STORAGE       |/* m*/
         GPUBufferUsage              ./*ak*/       INDIRECT                    }  )  ,                                   groundTiles   :  h  .       createBuffer
         ({size:                     (4+Math       .ceil(e                     / 8 ) *                                   Math  .       ceil(t/              8 ))*4,
         usage :                     GPUBufferUsage./*e */                     STORAGE                                   |/*it*/       GPUBufferUsage       ./* r*/
         INDIRECT                    }  )  ,       thingDepth                  :  h  .                                   createTexture ({size:              [ e,t],
         format:                     "depth32float",usage:                     GPUTextureUsage.RENDER_ATTACHMENT}),primT:              h     .                     createTexture
         ({size:                     [ e,t],       format:                     "r32float"    ,  usage : GPUTextureUsage .              STORAGE_BINDING             |/*ea*/
         GPUTextureUsage             ./*l */       TEXTURE_BINDING             |/*ti*/       GPUTextureUsage            .              RENDER_ATTACHMENT           |/*me*/



                                                      GPUTextureUsage.COPY_SRC                } ) ,mirror:h.createTexture({size:[e,t],
                                                      format  :  i  ,  usage :                GPUTextureUsage   .   STORAGE_BINDING  |
                                                      GPUTextureUsage        .                TEXTURE_BINDING}),light:h.createTexture(
                                                              {size:[e                                        ,  t ] ,
                                                              format:i                                        , usage:
                                                              GPUTextureUsage                                 ./*  m*/
                                                              STORAGE_BINDING                                 |/*ake*/
                                                              GPUTextureUsage                                 ./* it*/
                                                              TEXTURE_BINDING                                 }   )  ,
                                                              modelLight                                      :   h  .
                                                              createTexture                                   ({size:[
                                                              e , t ],                                        format :
                                                              "r32float"                                      , usage:
                                                              GPUTextureUsage                                 ./* re*/
                                                              STORAGE_BINDING                                 |/*al */
                                                              GPUTextureUsage                                 ./*tim*/
                                                              TEXTURE_BINDING                                 }   )  ,
                                                              learned:                                        h      .
                                                      createTexture({size:[r,s                                ],format
                                                      :i,usage:GPUTextureUsage                                ./*e  */
                                                      STORAGE_BINDING        |                                GPUTextureUsage



         .  TEXTURE_BINDING } ) , drop : h .       createTexture                                    ( { size:[3840,2160],              format   :   i   ,  usage  :
         GPUTextureUsage . STORAGE_BINDING |       GPUTextureUsage                                  . TEXTURE_BINDING }),              code:h.createTexture({size:[
         e , t ] , format : "r8unorm",usage:       GPUTextureUsage                                  .  TEXTURE_BINDING  |              GPUTextureUsage . COPY_DST |
         GPUTextureUsage                           ./*ma*/                                                 RENDER_ATTACHMENT           })};wa(                     ) ; oa.
         bind(Pa                                   ./*ke*/                                                 learned                     ./* i*/                     createView
         (),r,s)                                   ;  Pa .                                                 levels=                     o ; Pa.                     accum=h
         ./*t */                                   createBuffer                                            ({size:                     Math  .                     max(1,(
         e>>1)*(                                   t>>1))*                                                 48    ,                     usage :                     GPUBufferUsage
         ./*re*/                                   STORAGE                                                 } );Pa.                     rays=h.                     createBuffer
         ( {size:Math.max(1,(e>>1)*(t              >> 1))*                                                 64    ,                     usage:GPUBufferUsage.STORAGE
         });Pa.bloomViews=[...Array(o              )].map(                                                 ( ( e,t                     )=> Pa . bloom .createView({
         baseMipLevel:t,mipLevelCount              :1})));                                                 const n                     = (e,t)=>h.createBindGroup({
         layout:                                   e     ,                                                 entries                     :t.map(
         ( ( e,t                                   )=> ( {                                                 binding                     :  t  ,
         resource                                  :e})))}                                                 );const                     u  =  {
         buffer:                                   Ve};Pa.                                                 bg  = {                     beam:n(
         pe.beam                                   , [u]),                                                 blit:n(                     pe.blit
         , [ u,{                                   buffer:                                                 ft } ,{                     buffer:
         pt } ,{                                   buffer:dt},bt.createView(),{buffer:              Ie } ] ) ,voxel:n(pe.              voxel,[
         u , bt.                                   createView ( ) , yt .createView(),{              buffer:Oe}]),sky:n(pe              .sky,[u
         ,     {                                   buffer:ke},Pt.createView(),{buffer:              _e}]),city:n(pe.city,              [ u , {



                      buffer:ke},bt.createView(),xt.createView        ()]),...                        ( ( )=>{        const e=(e,t)=>h.createBindGroup({layout
                      : e,entries:t.map((([e,t])=>({binding:e,        resource                        :t})))})        ; const  t=[[0,u],[1,{buffer:ke}],[2,xt.
                      createView()],[3,Pt.createView()],[4,St]        , [ 5 ,{                        buffer :        _e } ] ];const a=[[19,{buffer:We}],[21,{
                                      buffer :                        Fe}],[30                        ,  Ke  .        createView
                                      ()],[32,                        Ze     .                        createView      ()],[38,
                                      {buffer:                        et}],[40                        ,{buffer        : at}]];
                                      const r=                        [ ... t,                        ...a,[28        ,  Pa  .
                                      light  .                        createView                      ()],[34,        Pa     .
                                      modelLight                      ./*al */                        createView      ( )],[6,
                                      Pa.real.                        createView()],[8,Pa.land.createView()],[        10,Pa.mirror.createView()],[15,{
                                      buffer :                        Ne}],[16,{buffer:Pa.accum}],[18,Pa.held.        createView  (  )  ]  ] ; return{
                                      realPrimary                     :e(pe.realPrimary,[...t,...a,[7,Pa.land.        createView ( ) ] , [42,Pa.primT.
                                      createView                      ( ) ]]),                        realLandFill    : e (pe.
                                      realLandFill                    , [...t,                        ...a,[7,        Pa.land.
                                      createView                      ()],[41,                        Pa.primT        ./*tim*/
                                      createView                      ( ) ]]),                        realThingsDrawn : e (Ee.
                                      realThingsDrawn                 ./*e  */                        getBindGroupLayout(0),[[
                                      0,u],[1,                        {buffer:                        ke}],[21        ,{buffer
                                      : Fe}],[                        41 , Pa.                        primT  .        createView ( ) ] , [ 44 ,{buffer:Ce}]]),
                                      realMirror                      : e (pe.                        realMirror      ,[...t,...a,[8,Pa.land.createView()],[9,
                                      Pa     .                        mirror .                        createView      ()]]),realMassing:e(pe.realMassing,[...t



                      ,[20,{buffer:We}]]),realThings:e                        (pe.realThings,[...t,[22                , { buffer : Fe } ] ,[43,{buffer:Ce}]]),
                      realTall:e(pe.realTall,[...t,[29                        , Ke . createView ()]]),                realCells : e ( pe.realCells,[...t,[19,{
                      buffer:We}],[37,{buffer:et}],[39                        , { buffer : at }],[51,{                buffer:tt}]]),realLand:e(pe.realLand,[[0
                      ,u],[1,{                        buffer :                        ke}],[2,                                        xt     .
                      createView                      ()],[52,                        {buffer:                                        tt }]]),
                      realTallGroup                   : e (pe.                        realTallGroup                                   ,[...t,[
                      30 , Ke.                        createView                      ()],[31,                                        Ze     .
                      createView                      ( ) ]]),                        realHeights                                     : e (pe.
                      realHeights                     , [...t,                        ...a,[23                                        ,  rt  .
                      heights . createView ( ) ] ] ) ,                                realSweep                                       : [0,1].
                      map((r=>e(pe.realSweep,[...t,...                                a,[24,rt                                        .heights
                      .createView()],[25,rt.shadows[r]                                ./*mak*/                                        createView
                      ()],[57,                        rt     .                        shadows[                                        1 - r ].
                      createView                      ()],[56,                        {buffer:                                        rt.local
                      } ]]))),                        realLight                       : [0,1].                                        map((r=>
                      e ( pe .                        realLight                       , [...t,                                        ...a,[8,
                      Pa.land.                        createView                      ()],[24,                                        rt     .
                      heights.                        createView                      ()],[26,                                        rt     .
                      shadows[r].createView()],[27,Pa.                        light.createView()]]))),                                realModelLight
                      :e(pe.realModelLight,[...t,...a,                        [8,Pa.land.createView()]                                ,[33,Pa.
                      modelLight . createView ( ) ]]),                        realShade:e(pe.realShade                                ,[...r,[



                54,{buffer:Pa.groundTiles}]]              ),realShadeTiles:e(pe              ./*e */                     realShadeTiles,[...r,[55,{buffer:Pa.groundTiles}]
                ] ) , realShadeOrbs : e (pe.              realShadeOrbs,[...r,[              45 ,Pa.                     leafA .       createView ( ) ] , [ 46 , Pa.leafB.
                createView()],[49,{buffer:Pa              .  leafList } ] ] ) ,              realLeaves                  : e(pe.       realLeaves , [ ... r ,[47,Pa.leafA.
         createView                                              ()],[48                     ,  Pa .                     leafB .       createView
         ()],[50                                                 ,     {                     buffer:                     Pa    .       leafList
         } ] ]),                                                 ... ( (                     )=>   {                     const t       =r.map(
         (([e,t]                                                 )=>[e,e                     === 6?Pa.drop.              createView    ():t]))
         ;/*it*/                                                 return{                     dropOrbs:e(pe.              realShadeOrbs ,[...t,
         [45,Pa.                                                 leafA .                     createView()],              [46,Pa.       leafB .
                createView ( )],[49,{                            buffer:                     Pa    .       leafList      } ] ]),       dropLeaves:e(pe.realLeaves,[
                ... t , [47,Pa.leafA.                            createView                  ()],[48       ,  Pa .       leafB .       createView()],[50,{buffer:Pa
                . leafList }]])}})(),                            realPath                    : e(pe.       realPath      ,[...t,       ...a,[8,Pa.land.createView()
                                     ],[13,{                     buffer:                     Pa    .              accum }],[15,{       buffer:
                                     Ne }],[                     17  , {                     buffer:              Pa . rays}]]),       realPhotons
                                     : e(pe.                     realPhotons                 ,[...t,              ... a , [ 14,{       buffer:
                                     Ne}]]),                     realBeam                    : e(pe.                     realBeam      ,[...t,
                                     ... a,[                     11  , {                     buffer:                     ut }],[       12  , {
                                     buffer:                     ct}]])}                     } ) (),                     digitize      : n(pe.
         digitize ,[u,{buffer:ke},Pa.                     real.createView(),wt.              createView                  ( ) ]),       compose:[Pa.phosphorA,Pa.phosphorB]
         . map((e=>n(pe.compose,[u,e.                     createView ( ) , bt .              createView                  ( ),Pa.       real . createView ( ) , Pa.beamNow.
         createView ( ) , Pa . code .                     createView(),Pa.drop.              createView                  (),Ut])       ) ) ,composeRisen:[Pa.phosphorA,Pa.



         phosphorB                   ].map((              e=>n(pe.compose,[u,e.              createView                  ( ),yt.       createView (),Pa.real.createView(),
         Pa    .                     beamNow              .createView(),Pa.code              ./* r*/                     createView    ( ) , Pa .drop.createView(),Ut]))),
         composeDigits               : [ Pa.              phosphorA   ,   Pa  .              phosphorB                   ].map((       e=> n(pe.compose,[u,e.createView(),
         wt    .                     createView    ( ),Pa.                     real  .       createView                  ( ),Pa.       beamNow
         ./*ea*/                     createView    ( ),Pa.                     code  .       createView                  ( ),Pa.       drop  .
         createView                  (),Ut])       )),down                     :[n(pe.       bloom,[                     u , Pa.       scene .
         createView                  (),Ut])       ,...Pa.                     bloomViews    .slice(                     0 ,-1).       map ( (
         e=>n(pe                     .bloom,       [u,e,Ut                     ] )))],       up :Pa.                     bloomViews    .slice(
         1).map(                     ( e=>n(       pe    .                     bloom,[       u,e,Ut]                     ) ) ) ,       final:n
         (  pe .       final,[       u , Pa.       scene.createView(),Pa.bloomViews[0]       ,Ut,Pa.                     learned       . createView ( ) , Pa .real.
         createView    ( ) ]),       ... y?{       type : n ( pe . type ,[u,y.texture.       createView                  (),Ut])       } :{}};Pa.clear=true}let xa,
         Sa ,Ua,       Ba    =       false ;       const Ra=128;const Ma={gpuMs:0,segs       :0,ops:                     0,faces       : 0,passes:null};if(b){xa=h.
         createQuerySet({type:       "timestamp"   ,count:                     Ra});Sa       =  h  .                     createBuffer  ({size:
         Ra * 8,       usage :       GPUBufferUsage./*l */                     QUERY_RESOLVE |/*ti*/                     GPUBufferUsage./*me*/
         COPY_SRC      });Ua=h       ./*  */       createBuffer                ({size:       Ra * 8,                     usage :       GPUBufferUsage
         ./*ma*/       COPY_DST      |/*ke*/       GPUBufferUsage              ./* i*/              MAP_READ      } ) }y=              await y
         ;/*t */       return{       draw:ga       ,stats:                     Ma    ,              profile       :false,              settled
         : ( e =       true)=>       Promise       . all([                     ...Ge].              filter(       (t=>e||              !xe.has
                (t)))),       making:              ()=>Ge.                     size  ,                     async prepare               (e,t=()=>{},a=null){let r=0;const s
                =async(       e , t,a              )=>   {                     while(!                     e()&&!t                     .get(a)?.failed)await Promise.race(
                [...Ge]       )  }  ;              await                       Promise                     .all(e.                     map ( (async o=>{const i=a?.[o],l=i



                ==="all"||!i;await s((()=>Re              ( o , l ?undefined:i.                     filter((e=>be[e])))),              Ue ,o);                     const n
                =i==="all"?Object.keys(Pe):i              ?. filter((e=>Pe[e]))                     ?? [ ] ; if(n.length)              await s                     ( (()=>
                Me ( o , n )),Be,o);t(++r,e.              length , o ) } ) ))},                     kernelsOf :e=>Object.              entries                     (e?{...
         be ,...                                   Pe}:be)                     .filter       ( (([t]                     )=>!e||       e   ===                     "all"||
         e     .                                   includes                    ( t))).       map((([                     e ,[t]]       )=> ( {                     name:e,
         entry:t                                   } ) )),                     begin()       {zt=Xt=                     qt =jt=       Ht =Yt=                     $t=Qt=0
         ;Jt=Kt=                                   -1;ia={                                   ...aa};                     ra=null       ; sa = null },              learnGrabbed
         :()=>oa                                   .state.                                   grabbed                     ,/*re*/       forgetLearned:              ()=>{oa
         .state.                                   grabbed                                   =null},                     behind:       ()=>!!sa&&(sa.              steps!=
                null  && oa . state .              lossSteps                                 <oa.state.done||sa.bench&&!oa.state       .flops)       ,/*al*/       async readRaster
                (  ) { const  e = h .              createBuffer                              ( { size:RASTER.w*RASTER.h*4,usage:       GPUBufferUsage./* t*/       COPY_DST
                |   GPUBufferUsage  .              MAP_READ                                  });const t=h.createCommandEncoder()       ;  t  .       copyTextureToBuffer({
                                     texture       : bt},{                                   buffer:                     e     ,       bytesPerRow          :RASTER.w*4},[
                                     RASTER.       w     ,                                   RASTER.                     h ]);h.       queue .              submit ( [ t .
                                     finish(       ) ] ) ;                                   await e                     ./*im*/       mapAsync             ( GPUMapMode .
                                     READ );       const a                     =Array.       from  (                     new/**/       Uint32Array                 (  e  .
                                     getMappedRange()));e.                     unmap()       ;  e  .                     destroy       (  )  ;                     return a
                                     }     ,       async readLand              ( e,t){       const a                     =  h  .       createBuffer                ({size:
         512 , usage :GPUBufferUsage.                     COPY_DST            |              GPUBufferUsage              ./*e */       MAP_READ                    }  )  ;
         const      r     =    h    .                     createCommandEncoder(              ) ; r .                     copyTextureToBuffer({                     texture
         : Pa . land ,origin:[e,t]},{                     buffer:a,bytesPerRow:              256},[1                     ,1]);r.       copyTextureToBuffer         (     {



         texture                                          :Pa.primT,origin:[e,t              ] } , {                     buffer:       a,offset:256,bytesPerRow:256},[1,1]
         ) ; h .                                          queue . submit ( [ r.              finish(                     ) ] ) ;       await  a.mapAsync(GPUMapMode.READ);
         const s                                          = new  Uint32Array(a.              getMappedRange              (  )  .       slice ( 0 ) ),o=new Float32Array(s.
         buffer)                                                 ;  a  .                     unmap()                     ;  a  .       destroy
         (  )  ;                                                 const i                     = s[1]&                     1023,l=       _t[231]
         >  1  ;                                                 return{                     t:o[0],                     level:l       &&o[0]>
         0?(s[0]                                                 &7)-4:0                     , kind : i&15,              face :i       >> 4&7,
         sub:i>>                                                 7     ,                     cellFromCamera              :[(s[1]       >> 10 &
         2047 )-                                                 1024,(s                     [1]>>>21)-1024              ],primT       :o[64]}
         }     ,                                                 clearPhosphor               ( ){if(       Pa )Pa.       clear =       true;ca=true},keep(e){if(!Pa
         )/* m*/                                                 return;                     const t       =  h  .       createCommandEncoder();h.queue.writeBuffer
         (Ve,96*                                                 4 , new                     Float32Array  ( [0,0,       ALBUM.w       , ALBUM . h ] ) ) ; let a=t.
         beginRenderPass                                         (     {                     colorAttachments     :[{view:ea[e][       0  ]  ,
         loadOp:                                                 "clear"                     ,/*ak*/              storeOp      :       "store"
         }]});a.                                                 setPipeline                 (  Ee .              thumb  ) ; a .       setBindGroup
         ( 0,Pa.                                                 bg    .                     final);                     a.draw(       3 ) ;a.
         end ();                                                 for(let                     r =1;r<                     ALBUM .       levels;
         r++){a=                                                 t     .                     beginRenderPass             (     {       colorAttachments
         : [ { view:ea[e][r],loadOp:"clear",              storeOp:"store"}]});a              ./*e */                     setPipeline   (Ee.albumDown);a.setBindGroup(0,ba[
         e][r-1]);a.draw(3);a.end()}h.queue.              submit([t.finish()]);              ta.add(                     e ) } ,       kept:e=>ta.has(e),codeScreen(e){ya=
         e.replace(/\s+/g," ").trim();wa()},              render(e,r,s){if(ra){              const e                     = [ ra.       mapW,ra.mapH].map((e=>{const t=Math



         .round(2*e/ra.cell            )    ;                  return Math       .round((t%5?t*5:t)            * ra .                              cell /He)}));if(e[0]!==rt.n[0]
         ||e[1]!==rt.n[1]){            lt(e);                  Ta=[0,            0];this.mapsMade=(            this .                              mapsMade ??0)+1}}Ga(g.width,g.
   height                  ) ;Wt.      set([g                  .width      ,  g .                  height      ,  e ,                              this .
   tapeSoft                ??1,r.      decay,                  r    .      beamGain                ,  r .      rasterGain                          ,  r .
   bloom,                                    r    .      exposure          ,  r .                              grain,                              this .
   grainSeed                                 ??Math      ./*i*/            random                              ()*100                              ,/*t*/
   RASTER                                          .  w ,                  RASTER                              . h,r.                              shockFlat ??1,r.film??0,
   ra ?r.                                          realGain                ??0:0]                              ) ;Wt.                              set(r.palette,16);Wt.set
   ([...r                                          .panel                  ||[0,0                              ,0,0],                              r    .
   panelDim                                        || 0 ,                  ... r.                              flare                               ||[0,0
   , 0]],                  80 ) ;                  const                   o =sa;                  Wt.set      ( [o?.                              gain??
   0 ,o?.                  cover                   ??0,t.                  w,t.h]                  , 88);      const                               i=ra&&
         ! ra .path?.on&&r.                        realScale                     >0&&r.realScale<1?            r . realScale :1;Wt.set([...r.      squeeze||[1,1,960,540],0,0,0,0
         ,r.squeezeGain??1,                        i,0,0]                        ,92);Wt.set([...r.            window ||[0,0,1920,1080],...r.      editorBg||[0,0,0],r.window?1:0



                ],104);Wt.set([...r.xorFx||[       0,0,0,1                     ],...r.       maskA||                     [0,0,0,              0],...r.maskB||[0,0,0
                , 0],...r.flipFx||[0,0,0,0],       ... r .                     dof||[0       ,0,0,0]                     , ...r.              vcr ||[0,0,0,0],...r.
                vcr2||[0,0,0,0],r.text??0,r.       textScroll                  ??0,0,0       , ...r.                     shock||              [0,0,0,0],...r.view||
         [0,0,0,                                   0],0,0,                     0,0,0,0       , 0 ,0,                     ... r .       shock2                      ||[0,0,
         0 ,0]],                                   112);h.                     queue .       writeBuffer                 ( Ve,0,       Wt);Dt.                     set([0,
         ia    .                                   mosaic,                     ia    .       limitY,                     0,...ia       .wobble                     , 0,...
         ia.tear                                          ,0,0]);       Ft [0]=              jt ; h .queue.              writeBuffer   ( Ie,0,
         Dt  ) ;                                          const l       =  ia .              voxel;if(l){Ct              . set([       ... l .
         cam ,l.                                          horizon       ,  l  .              scale,l.rise,l              .far,l.       cell,l.
                mapW , l . mapH , l .                            perLevel                    ,  ia .       limitY,       l.fov,0       ,0]);h.
                queue.writeBuffer(Oe,                            0 ,Ct)}                     let  u=       false,c       =false,       d=null,
                m = false ,y=false,w=                            false,T                     =false,       P=false       ;let G=       false,x
                                     =false;                     let  S=                     null,U=              null ; if(ra){       const t
                                     = this.                     camOverride                 ; const              a=t?{...ra,cam       :  t  .
                                     slice(0                     ,3),yaw                     : t[3],              pitch:t[4],fov       :t[5]??
                                     ra.fov,                     shift:0                     } : ra;                     this  .       lastView                    ={cam:a
                                     . cam ,                     yaw :a.                     yaw   ,                     pitch:a       . pitch                     ??0,fov
                                     :a.fov,                     shift:a                     . shift                     ?? 0 };       const s                     =  a  .
         worldTime ?? e;_t.set([...a.                            cam,1,a                     .yaw,a.                     pitch??              0,a.fov,a.shift??0,a.
         cell , a . mapW , a .mapH,a.                            perLevel                    , ...a.                     sun ,a.              sunPower  ?? 20 , a .
         exposure??1,a.haze??.0012,a.                            lights                      ?? 0,a.                     clock??              0,a.rise??1,a.scale??



  1 , a . street??1,a.               reflections?1:0          , a .               wet??     0 , a .sunSize??.012,0,a.     moon                               ?? 0 , a .tubeRows??
  RASTER . h ,0,0,0]);               const   o = a .          verse2              ; _t.     set(o?[...o.model,o.power     ,...o                              . color,s,...o.ring,
  ...o.               waves               ,...o               .fog,               ...o.     fill,                         o   .                         checker
  , o .               puddles             ??1,(               o   .               rainShutter??1)                         -1,o.                         windowsFrom
  ??0]:               [0,0,               0,0,0                    ,0,0,     s,0,0          ,1,1,                         1e6 ,                         1e6 ,
  1e6 ,               1e6,0               ,0,0,                    0,0,1     ,0,0,          0,0,0                         , 0],                         32 );
  const  i =a.verse2?.                    whitted                       ;if(i               && i.orbs?.[3]>1&&i.          glass                              ?. [ 3]>0&&!(i.
  orbs [ 0]>=.5)&&qt&&                    this.                         dropLines           !== false ){const e=          Math.                              min(qt,n.segs3-
  qt );                                   Mt  .                    copyWithin( qt*          12,0,                         e*12)                                             ;for(
  let t                                   =0;t<                    e;t++     )Mt[(          qt+t)                         * 12+                                             11]+=
  4 ;qt                                   += e}               _t  .               set([     ...a.                         beamWindow                                        ||[0,
  0],a.                                   beamWindow          && a.               beamCells !==                           false                                             ?1:0,
  qt ],                              60);const l=o?.          line2               ; _t.     set (l?[l.depth,l.rain,l.     wetAt , l . glassAt,...l.     wetFrom  ,  ...  l .
  glassFrom                          ]:[0,0,1e6,1e6,          0,0,0               , 0],     64 );const f=o?.line3;_t.     set ( f?[f.lightsAt,...f.     from,1]:[1e6,0,0,0],



  72 );               _t  .          set(o?.murk||[0          ,0,0,               0],76     );const p=o?.whitted;u=!!     p&&(p                              . glass [ 3 ] >0||p.
  mirror              [3]>0          ) ; c = !!o&&o.          power               >0;_t     . set(p?[...p.glass,...p.     mirror                             , ... p .plaza,...p.
  rays,               ...p.     orbs]               :[0,0     ,0,0,               0,0,0     ,0,1,                         1,0,0                         ,1e6,
  0,0,0               , 0 ,     100,0               , 0],     80 );               _t  .     set(o                         ?.                            glitch
  ||[0,               0,0,0     ],100               );_t.          set(a     ./**/          moonDisc                      ||[0,                         0,0,0
  ],104               )   ;     const               b =a.          path      ?.on?          a   .                         path:                         null;
  if(b)               {if(b     ./**/               epoch               !==na               ||ca){la++;ua=0;na=b          ./**/                              epoch;ca=false}
  ua++}               _t  .     set(b               ?[1,b               ./**/               bounces , la , fa,r.          paused                             ?1e6:Math.max(1
  , (b.               keep      ??32)               / (b.          every     ??1))          , b .                         photons                                           ??0,b
  ./**/               debug     ??0,b               ./**/          every     ??1]:          [0,0,                         0,fa,                                             1,0,0
       , 0],     108);          const               B=b?.     box ;               _t  .     set(B                         ? [B.                                             x0,B.
       height    ,B.z0          , B .               lamp,     B.x1,               B   .     bright                        ,B.z1                                             ,1,B.
            rise,                    B .on,B.open,B.          drain               ??0]:     [0,0,0,0,0,0,0,0,0,0,0,0]     ,116);const R=B?.words;_t     . set ( R?.shown?[R.
            shown                    ,R.radius,R.x,R          .foot               ,...R     .ends,R.height,...R.cut]:     [0,0,0,0,0,0,0,0,0,0,0,0]     ,260);if(R?.shown)_t



         . set ( R . segs .            subarray                (0,256      ),272);_t.set(R?.shown&&            R.neon                  ?[...R      . neon , R.glow??1,...R.lit,R.
         reach??5]:[0,0,0,0            ,0,0,0                  , 0 ],      528 );const M=a.skyWord;            _t.set                  (M?[M.      strength,M.width,M.segs.length
   / 4,M.                  spread      ,...M.                  at ,M.      clock]                  :[0,0,      0,0,0,                  0,0,0]      ,536);
   if (M)                  _t.set      (  M .                  segs .      subarray                (0,96)      ,544);                  const       E = a.
   die;_t                              .set(E                  ? [ E.      front,                  ... E.      at ,E.                  unshadowed  ?1:0,E
   .cpu??                              0 , E.                  gpu??-      10 ,E.                  tpu??-      1,s]:[                  0,0,0,      0,0,0,
   -1,s],                              128 );                  const       A =a.handBack??0;if(A<=0            || ca)                  da   =      false;ha=A>0&&!da&&pa&&!
   ca;if(                              ha)da=                  true ;      _t .set([da?A:0,a.paving            ?./**/                  reach       ??0,...a.paving?.from??[
   0,0]],                              136 );                  _t.set      (  a .      moonSun                 ||[0,1                  ,0,0],      140 );
   _t.set                              (  a .                  spire?      [  a .      spire.                  cell[0                  ] , a.      spire.
   top,a.                  spire.      cell[1                  ] , a.      spire.            apart]                  :[0,0,      0 ,0],            144 );
   _t.set                  ( [ a.      rush??                  0 ,0,(      this .            cityOff                 ??0)|(      a    .            cityOff
         ??0),0],148);const                  L=7*Math.fround(a.            perLevel                ) *(a.                  rise??                  1)+2.31+(a.dance?a.dance.most:
         0 ) ; const  v =a.                  portal?.scale>1;y=            this .                  landRaster              !==                     false && ! ((this.cityOff??0)&



                              262144)&&a.cam[1]<L+300;                T=y&&v;P                        = T&&(a.        portal .fallen??0)>=1;const V=a.
                              cam [ 1]>L-1;w=y&&V&&!P;                const I=                        V ? 80 *        Math .cos(a.pitch??0):0;_t.set([
                              Math . round(Math.sin(a.                yaw)*I),                        Math   .        round (-Math.cos(a.yaw)*I)],29);
                      _t.set([                        ...rt.n,        y?1:0,w?                        1:0],152        );let O=                        1;if(ra.
                      sun[1]>0                        ) {const        e=ra.sun                        ,t=Math.        abs(e[0]                        )>=Math.
                      abs(e[2]                        ),a=Math        .sign(t?                        e[0]:e[2        ]);const                        r=ot;if(
                      r && r .                        frame===        fa-1&&!rt.made&&                r.xMajor        ===t&&r.                        sign===a
                      && this.                        shadowEase      !==false&&e[0]*r                .sun[0]+        e [1]*r.                        sun[1]+e
                      [ 2 ]*r.                        sun [2]>        Math .cos(.004)*                Math   .        hypot  (                        ... e )*
                      Math .hypot(...r.sun))O=st;ot={frame:fa,        sun:[...        e   ]  ,        xMajor:t        ,sign:a}                        ;it=1-it
                      ; rt . made=false}_t.set([O,0,0,0],256);        const k=        a.dance;        _t.set(k        ?  [ k .                        amount,k
                      .speed,k.reach,k.dt,...k.at,0,k.most]:[0        ,1,1,1,0        ,0,0,0],        156);if(        k)_t.set                        ( k.env,
                      164  ) ;                        const N=        a.portal                ;_t.set(N?[...N.        at , N .                        scale  ,
                      ...  N .                        cell ,N.        half ,N.                top,N.fallen??0,        N.roof,T                        ?1:0,0]:
                      [0,0,0,0                        ,0,0,0,0        ,0,0,0,0                ] ,228);_t.set([        ...  a .                        rainShift
                      ||[0,0,0                        ],0],240        );_t.set                        (  [ a .        horizonGlow                     ?.az??0,
                      a      .                        horizonGlow     ?./* r*/                        strength        ??0,0,0]                        ,244);pa
                      = ! ! b;                        Object .        assign (                        Ma  ,  {        pathFrames                      :b?ua:0,
                      paths:b?                        (g.width        >>1)*(g.                        height>>        1)/(b.every??1):0,photons:b?3*(b
                      .photons                        ??0):0})        ; this .                        lastMask        = Ae ()|(this.featOr??0);S=this.
                      dropPass                        !==false        && !b&&i                        && ! i .        lens&&i.orbs?.[3]>1&&i.glass?.[3



         ]>0&&!(                                          i.orbs[0]>=.5)?Le(a,i              .glass)                     :null;U       =S&&Me(                     this  .
         lastMask                                         );const W=!!S;if(!U)S              = null;                     const D       = S?[S.                     x0,S.y0
         ,S.k,1,                                          S.w,S.h,0,0]:[0,0,0,0              ,0,0,0,                     0 ];_t.       set (D,                     248);Wt
         .set(D,                                                 152);h.                     queue .                     writeBuffer   (Ve,152              * 4,Wt,
         152,8);                                                 h.queue                     ./*ea*/                     writeBuffer   ( ke,0,              _t  ) ;
         const F                                                 = ( e,t                     )=>[y?w                     ||  P ?       "realLandFill"       : null:
         "realPrimary"                                           ,...b?[                     ]      :     [              "realMirror"  , Math.       fround(
         a.sun[1                                                 ])>Math                     .fround(-.08)?              "realLight"   :null,c       ?/*l */
         "realModelLight"                                        :null],                     ...u&&!b&&this              . split       !==/**/       false&&
         this  .                                                 split                       !==/**/       "orbs"?       [/*ti*/       "realShadeOrbs"
         ,/*me*/                                                 "realLeafWalls"             ,/*  */       "realLeafRest"] : [],       ... this.split
         ===/**/                                                 false||                     this  .       split         ===/**/       "orbs" ?[]:e?[
         "realShadeTop"                                          ,/*ma*/                     "realTileGround"     ]      :     [       "realShadeRest"] ,...
         this  .                                                 split                       ===/**/              false || this.       split         ===/**/
         "orbs"?                                                 [ ]:t?[                     "realShadeWallsRest" ,/*ke it rea*/       "realShadeGlass"] : [
         "realShadeWalls"                                        ]  ]  .                     filter(                     Boolean       ) ; G =              this  .
         groundApart                                             !==/**/                     false;x                     =_t[44]       < 1e5&&              this  .
         glassApart                                              !==/**/                     false ;                     let C=F       ( G,x);              let  _=
         this . special !== false &&Re(this.              lastMask , C ,!!this.              splitLater                  );if(!_       &&this.                     splitLater
         && this . special!==false&&(G||x)){              const e=F(false,false              );if(_=                     Re(this       ./*l */                     lastMask
         ,e)){C=e;G=x=false}}d=_||Te();m=!!_              ; if(this.pipesSeen){              const e                     = this.       pipesSeen                   , t=t=>



  new Proxy(t,{get:(t,               a )=> ( e .add(               String(a)),t[a]          ) });               for (     const  t  of  C ) e .add(          "need:"+t);if(_)d=t(
  d ) ; else  e . add(               "(not ready)");               if ( U )U=t(U);          else                if(W)     e.add("(drop not ready)")          } } if ( Xt)h.queue.
  writeBuffer         (nt,0     ,Rt,0               ,Xt*8               );if(               qt)h.               queue               ./**/               writeBuffer
  (ut,0               ,Mt,0     , qt*               12 );               const               B=ra?               qt +(               ra  .               beamWindow
  ?f:0)               :0;if     (jt)h               ./**/               queue               ./*time */          writeBuffer         (ft,0               ,Et,0
  ,jt*p               );if(     Ht)h.               queue               ./**/               writeBuffer         (pt,0               ,vt,0               , Ht*
  32 ) ;if(Yt)h.queue.          writeBuffer         (dt,0               ,Ot,0               ,Yt*4     );if(     $t)h.               queue                    .writeBuffer(ht
  ,0,kt,0,$t*12);if(Qt          ) h .               queue               ./**/               writeBuffer(gt,     0,Nt,               0,Qt*                    24 ) ; Object .
  assign                        (Ma,{               segs:               Xt  ,               ops :          jt ,faces:               Ht,w:                                   g   .
  width                         ,h:g.               height              } ) ;               fa++;          const R=h.               createCommandEncoder                    ( ) ;
  const                         M =ra               ?.                  path                ?.on;               const               E=M&&                                   ra  .
  path.                         photons             &&!r.               paused              ;if(E               ) R .               clearBuffer                             (Ne);
  if(ha                              )      R      .               copyTextureToTexture     (   {               texture             : Pa.               real } ,{texture:Pa.
  held}                              , [ g .width,g.               height ]);const          A=b&&               this.               profile             ,L=[];const v=(e,t,a



   )=>{if                                    ( A ) { const t=L.            length                  ;  L .      push ( e );return{querySet:xa,            beginningOfPassWriteIndex
   : 2*t,                                    endOfPassWriteIndex           :2*t+1                  }}if(!      b ||!t&&!a)return null;return{            querySet : xa , ... t ?{
   beginningOfPassWriteIndex                       :0}:{}                  ,...a?                  {/* */      endOfPassWriteIndex                 :1}:{}
   }  } ;                                          const                   V=(e,t                  ,a=[0,      0,0,1]                              ,  r =
   "render"                                        ,  s =                  false  )=> {            const       o=v(r,                              false,
   s  ) ;                                          return R                ./*make it*/            beginRenderPass( {                              colorAttachments
   :  [ {                                          view:e                  ,/* */      loadOp      :  t ,      storeOp   :   "store"  ,                  clearValue:a}],...
   o  ? {                                          timestampWrites         :o}:{}      } ) };      let I=      R . beginComputePass(A?{                  timestampWrites:v(
   "raster"                                        )}:b?{                  timestampWrites   :v("",true)}      : {});                                                      const
   O=e=>{                                          if(A){                  I.end(            )  ; I = R .      beginComputePass                                            (    {
   timestampWrites                                 :v(e)}                  )}};I.                  setPipeline ( Ee .                                                      blit);
   I    .                                          setBindGroup            (0,Pa.                  bg   .      blit);                                                      I    .
   dispatchWorkgroups (Math.ceil(            RASTER .w/8),Math.            ceil (                  RASTER      .h/8));if(l){I.setPipeline(Ee.      voxel);I.setBindGroup(0,
   Pa  .  bg  .  voxel  )  ;  I .            dispatchWorkgroups            (Math.                  ceil (      RASTER.w/8),Math.ceil(RASTER.h      / 8 ) ) } if (!ra&&this.



         keepWarm  !== false ) { h . queue .       writeBuffer  (  Xe , 0 , new                     Uint32Array ( [ this.
         warmIters ?? 6e4 , 0 , 0 , 0 ]));I.       setPipeline ( Ee . warm );I.                     setBindGroup(0,je);I.
         dispatchWorkgroups ( ze )}if(ra){O(       "sky, plan");I.setBindGroup(                     0 , Pa . bg . sky);I.
                       setPipeline                 (  Ee .                     skyTable                    ) ; I .
                       dispatchWorkgroups          (Tt[0]/                     8,Tt[1]                     / 8);I.
                       setPipeline                 (  Ee .                     skyLight                    ) ; I .
                       dispatchWorkgroups          ( 1);I.                     setPipeline                 (  Ee .
                       city);I                     ./*re*/                     setBindGroup                ( 0,Pa.
                       bg.city                     ) ; I .                     dispatchWorkgroups          (Gt[0]/
                       8,Gt[1]                     / 8 );O("blocks, things");I.                            setPipeline                 ( Ee.realMassing);I.setBindGroup(0,
                       Pa .bg.                     realMassing    )   ;   I   .                            dispatchWorkgroups          (Gt[0]/8,Gt[1]/8);I.setPipeline(Ee.
                       realThingsReset             ) ; I .setBindGroup(0,Pa.bg.                            realThings                  ) ; I . dispatchWorkgroups ( 1 );I.
                       setPipeline                 (  Ee .       realThings                                ) ; I .
                       dispatchWorkgroups          ( De/8,       De/8);O                                   (/*al*/
                       "tallest"                   ) ; I .       setBindGroup                              ( 0,Pa.
                       bg    .                     realCells            ) ; I .                            setPipeline
                       (  Ee .                     realLandReset        ) ; I .                            dispatchWorkgroups
                       ( 1);I.                     setPipeline          (  Ee .                            realCells
                       ) ; I .                     dispatchWorkgroups          ( Qe/8,              Qe /8);I.setPipeline(
                       Ee    .                     realTall                    ) ; I .              setBindGroup(0,Pa.bg.
                       realTall                    ) ; I .                     dispatchWorkgroups   ( Qe / 8 , Qe / 8);I.



       setPipeline(Ee.          realTallGroup       ) ;I.          setBindGroup(0,          Pa.bg                         .  realTallGroup  ) ; I .          dispatchWorkgroups (
       Qe/5/8,Qe/5/8);          const               e=ra.          sun [ 1];if(e>-          .08){                         O ("heights");const[t,a]=          rt .n;I.setPipeline(
  Ee  .               realHeights);I.               setBindGroup(0,               Pa.bg     ./**/                         realHeights                   ) ;I.
  dispatchWorkgroups  (Math     .ceil               (t/8)     ,Math               .ceil     (a/8)                         );if(                         e>0){
  O   (               "sweep"   );const e=          e=>       Math.                         max(a                         *   (                         Math.
  ceil(               t/Ye)     + e ) ,t*(          Math.     ceil(                         a/Ye)                         +e));                         I   .
  setBindGroup ( 0 , Pa.bg.     realSweep [it])     ; I .     setPipeline(     Ee     .     realSweepLocal                )      ;     I     .               dispatchWorkgroups
  ( Math.ceil(e($e)/64));I.     setPipeline(Ee.     realSweep ) ;I.     dispatchWorkgroups  (Math                         .ceil(e(0)/64))}}if(               E){O("photons")
  ; I .               setPipeline(Ee.          realPhotons    ) ;I.               setBindGroup(0,                         Pa.bg                                             ./**/
  realPhotons         ) ;I.     dispatchWorkgroups( Math.     ceil(               3*ra.     path.                         photons                                           /64))
  }/**/               const     t   =               Math.     floor               ( g .     width                         *i),a                                             =Math
  ./**/               floor     ( g .               height    * i);               const     r = [                         Math.                                             ceil(
  t/8),               Math.     ceil(               a/8)]          ;if(y){I.end();          const    e  =  A  ?  v  (     "primary rays" ) : null ;     const    s   =  R  .
  beginRenderPass     (   {     colorAttachments    : [ {          view : Pa.land.          createView ( ) , loadOp :     "clear" ,storeOp:"store",     clearValue    :    [



   3212836864,0,0,0]},{view            : Pa .                                    primT.createView()            , loadOp : "clear" , storeOp :            "store",clearValue:[-1,0
   ,   0   ,  0  ]  }  ]  ,            depthStencilAttachment                    :  {  view  : Pa .            thingDepth  . createView ( ) ,            depthClearValue  :  0  ,
   depthLoadOp             :/* */      "clear"                                         ,/*t*/                              depthStoreOp            :/*i*/
   "discard"               },...e      ?    {                                          timestampWrites                     :e}:{}                  } );s.
   setViewport             (0,0,t      ,a,0,1                                          ) ; s.                              setBindGroup            (0,Pa.
   bg   .                  realLand    );if(!                                          P ){s.                              setPipeline             ( Ee .
   landBoxes   )   ;   s  .            drawIndirect                                    (tt,0)                              ;  s .                        setPipeline ( Ee .
   landTanks   )   ;   s  .            drawIndirect                                    (tt,16                              )}if(w                        ){s.setPipeline(Ee
   ./*m*/                  landBoxesFar) ; s.                                          drawIndirect                        (tt,32                                          ) ; s.
   setPipeline             ( Ee .      landTanksFar                                    ) ; s.                              drawIndirect                                    (tt,48
   )}if(T                  ) { s.      setPipeline                                     ( Ee .                              landPortalBoxes                                 ) ; s.
   drawIndirect            (tt,64      ) ; s.                                          setPipeline                         ( Ee .                                          landPortalTanks
   );s.drawIndirect(tt,80);            s   .   setPipeline   (  Ee  .            landPortalGround);                        s.draw                  ( 6,7)}s.setPipeline(Ee.
   landQuads );s.draw(6,4);            if (ra.path?.on&&ra.path.box?.            words ?. shown){s.                        setPipeline             (Ee.landLetters);s.draw(



   36 , 64 ) } s .setPipeline(Ee.      landSpire               ) ; s.                                                draw  ( 36 ) ; s .            setPipeline(Ee.landOrbs)
   ; s . draw ( 36 , 2);if(!P){s.      setPipeline             ( Ee .                                                landGround);s.draw            ( 6 ) } s . end ( );I=R.
   beginComputePass                    ( A ?{                  timestampWrites                                 :  v (                  "land fill" )}:{})                  ; if(w
   ||P){I                              ./*e*/                  setPipeline                                     (  d .                  realLandFill) ; I.                  setBindGroup
   (0,Pa.                                    bg   .      realLandFill                                          ) ; I.                  dispatchWorkgroups                  (...r)
   }}else                                    {  O (      "primary rays"                                        ) ; I.                  setPipeline (  d .                  realPrimary
   );I.setBindGroup(0,Pa.bg                        ./* */                  realPrimary    )    ;    I   .      dispatchWorkgroups      (...r)      } { I.end();const e=A?v(
   "things"):null;const r=R                        ./* */                  beginRenderPass       (      {      colorAttachments        :  [ {      view:Pa.land.createView(
   )    ,                                    loadOp      :/*m*/                                                "load"                  ,/*a*/      storeOp     :/*k*/
   "store"                                   }  ] ,      depthStencilAttachment                                :{view                  : Pa .      thingDepth  ./*e*/
   createView                          (  ) ,                  depthClearValue                                 :  1 ,                  depthLoadOp :/* */            "clear"
   ,/*i*/                              depthStoreOp            :/*t*/                                          "discard"               },...e      ?    {            timestampWrites
   :e}:{}});r.setViewport(0,0,t,a      ,0,1);                  r    .                                                setPipeline ( Ee .            realThingsDrawn         ) ; r.
   setBindGroup  (  0 , Pa . bg .      realThingsDrawn         ) ; r.                                                drawIndirect(Ce,0)            ;r.end                  ();I=R



         ./* r*/                     beginComputePass     ( {})}if(M){const e=[                     Math . ceil ((t>>1)/8),Math.       ceil((a                     >>1)/8)
         ] ; O (                     "matte paths"        ) ; I.setPipeline(Ee.                     realMatte);I.setBindGroup(0,       Pa .bg.                     realPath
         ) ; I .                     dispatchWorkgroups   (...e);O("gloss rays"                     );I.setPipeline(Ee.realRays)       ;  I  .                     setBindGroup
         ( 0 , Pa . bg.       realPath ) ;I.       dispatchWorkgroups          (...e);       O     (                                   "gloss paths"        ) ; I .
         setPipeline(Ee       .realGloss);I.       setBindGroup                ( 0,Pa.       bg    .                                   realPath             ) ; I .
         dispatchWorkgroups   ( ... e ) ; O(       "rough paths"               ) ; I .       setPipeline                               (  Ee .              realRough
         ) ; I .       setBindGroup  ( 0,Pa.       bg    .                     realPath      ) ; I .                                   dispatchWorkgroups(
         ... e)}       else{O(       "reflections" ) ; I .                     setPipeline   (  d  .                                   realMirror    ) ; I .
         setBindGroup  ( 0,Pa.       bg    .       realMirror                  ) ; I .       dispatchWorkgroups                        ( Math.       ceil(t/
         16  ) ,       Math  .       ceil(a/       16))}if(!M){if(Math.fround(ra.sun[1              ])>Math.fround(-.08))              {O("light");I.
         setPipeline   (  d  .       realLight     );I.setBindGroup(0,Pa.bg.realLight[              it   ]   )   ;   I  .              dispatchWorkgroups
         (...r)}       if(c){O       (/*ea*/       "model light" ) ; I .setPipeline(d.              realModelLight ) ; I.              setBindGroup(0
         ,Pa.bg.                     realModelLight) ; I .                     dispatchWorkgroups                        (...r)}       }  if (       this  .
         split                       ===/**/       false){                     O     (                                   "shading"     ) ; I .       setPipeline
         ( Te().                     realShade     ) ; I .                     setBindGroup                              ( 0,Pa.       bg    .       realShade
         ) ; I .                     dispatchWorkgroups(                       ... r)}                                   else if       ( this.              split
         ===/**/                     "orbs")       {  O  (                     "shading"                                 ) ; I .       setPipeline          ( Te().
         realShadeCity               ) ; I .       setBindGroup                ( 0,Pa.                                   bg    .       realShade            ) ; I .
         dispatchWorkgroups          (...r);       if(u&&!                     M ) {O(       "spheres");I.setPipeline(Te(              )     .                     realShadeOrbsAll
         ) ; I .                     setBindGroup  ( 0,Pa.                     bg    .       realShade    )    ;    I   .              dispatchWorkgroups          (...r)}
         } else{                     if(u&&!       M ) {O(                     "spheres"     ) ; I .setBindGroup(0,Pa.bg.              realShadeOrbs               ) ; I .



                                                      setPipeline   (   Ee   .                realLeafReset);I.dispatchWorkgroups(1);I
                                                      .   setPipeline  (  d  .                realShadeOrbs);I.dispatchWorkgroups(...r
                                                      ) ; I . setPipeline (Ee.                realLeafArgs);I.dispatchWorkgroups(1);O(
                                                              "sphere leaves"                                 )  ; I .
                                                              setBindGroup                                    (0,Pa.bg
                                                              ./*l t*/                                        realLeaves
                                                              )  ; I .                                        setPipeline
                                                              (   d  .                                        realLeafWalls
                                                              )  ; I .                                        dispatchWorkgroupsIndirect
                                                              (  Pa  .                                        leafList
                                                              , 0 );I.                                        setPipeline
                                                              (   d  .                                        realLeafRest
                                                              )  ; I .                                        dispatchWorkgroupsIndirect
                                                              (  Pa  .                                        leafList
                                                              , 16)}O(                                        "shading"
                                                              )  ; I .                                        setBindGroup
                                                              (0,Pa.bg                                        ./*ime*/
                                                              realShade                                       );if(m&&
                                                      G ) { I .setPipeline(Ee.                                realTileReset
                                                      );I.dispatchWorkgroups(1                                )  ; I .
                                                      setPipeline    (   d   .                                realShadeTop



         ) ; I . dispatchWorkgroups(...r);I.       setPipeline                                      ( Ee.realTileArgs);I.              dispatchWorkgroups ( 1 ) ;O(
         "ground" ) ;I.setBindGroup(0,Pa.bg.       realShadeTiles                                   ) ; I .setPipeline(d.              realTileGround   )   ;  I  .
         dispatchWorkgroupsIndirect  (  Pa .       groundTiles                                      ,  0  )  } else { I .              setPipeline(d.realShadeRest)
         ;  I  .                                   dispatchWorkgroups                                      (...r)}                     O     (                     "walls"
         ) ; I .                                   setBindGroup                                            ( 0,Pa.                     bg    .                     realShade
         ) ;if(m                                   &&x){I.                                                 setPipeline                 (  d  .                     realShadeWallsRest
         ) ; I .                                   dispatchWorkgroups                                      (...r);                     O     (                     "glass"
         ) ; I .                                   setBindGroup                                            ( 0,Pa.                     bg    .                     realShade
         ) ; I .                                   setPipeline                                             (  d  .                     realShadeGlass              ) ; I .
         dispatchWorkgroups ( ... r)}              else{I.                                                 setPipeline                 ( d . realShadeWalls ) ; I .
         dispatchWorkgroups(...r)}}if              ( S){O(                                                 "drop")                     ; I . setBindGroup (0,Pa.bg.
         dropOrbs );I.setPipeline(Ee.              realLeafReset                                           ) ; I .                     dispatchWorkgroups ( 1 ) ;I.
         setPipeline                               (  U  .                                                 dropOrbs                    ) ; I .
         dispatchWorkgroups                        ( Math.                                                 ceil(S.                     w / 8),
         Math  .                                   ceil(S.                                                 h/8));I                     ./*  */
         setPipeline                               (  Ee .                                                 realLeafArgs                ) ; I .
         dispatchWorkgroups                        ( 1);O(                                                 "drop leaves"               ) ; I .
         setBindGroup                              ( 0,Pa.                                                 bg    .                     dropLeaves
         ) ; I .                                   setPipeline ( U . dropLeafWalls);I.              dispatchWorkgroupsIndirect         (  Pa .
         leafList                                  ,0);I.setPipeline(U.dropLeafRest);I              ./*make it real tim*/              dispatchWorkgroupsIndirect
         (  Pa .                                   leafList,16)}O("world beam");if(B){              I . setPipeline ( Ee.              realBeam



                      ) ; I .setBindGroup(0,Pa.bg.realBeam);I.        dispatchWorkgroups              ( Math .        ceil ( B / 64 ) ) } if ( ra.digitize){I.
                      setPipeline(Ee.digitize);I.setBindGroup(        0,Pa.bg.                        digitize        );I.dispatchWorkgroups(Math.ceil(RASTER.
                      w / 8 ) , Math . ceil (RASTER.h/8))}}Ma.        learnSteps                      =0;let k        =0,N=false;const W=o&&(o.steps!=null||o.
                                      insets||                        o.bench)                        ; if(W){        const e=
                                      b && !A;                        const t=                        (e,t)=>{        I.end();
                                      I  = R .                        beginComputePass                (      {        timestampWrites
                                      :      {                        querySet                        :  xa  ,        beginningOfPassWriteIndex
                                      :   e  ,                        endOfPassWriteIndex             : t}})};        const a=
                                      {get cp(                        )      {                        return I        },stage:
                                      O};if(o.                        steps !=null){if(e)t(2,3);Ma.learnSteps=        oa.steps(a,o);k=e?Ma.learnSteps:
                                      0 }if(o.                        insets||o.gain){if(e)t(4,5);oa.show(a,o.        insets||[],o.base??0)}if(o.bench
                                      ){if(e)t                        (6,7);else O("flops");oa.bench(a);N=e}oa        . send()}I.end();const D=!!(ra&&
                                      zt&&qt&&                        B>qt);if                        ( ra&&zt        && qt ){
                                      const e=                        V ( Pa .                        real   .        createView
                                      (   )  ,                        "load",[                        0,0,0,1]        ,/*e  */
                                      "specks"                        )  ; e .                        setBindGroup    (0,Pa.bg
                                      .beam);e                        ./*mak*/                        setVertexBuffer ( 0,ct);
                                      if(D){e.                        setPipeline                     (  Ee  .        beamReal
                                      );e.draw                        (4,B-qt,                        0,qt)}e.        setPipeline ( Ee.specks);e.draw(4,qt);e.
                                      end ( )}                        let F=V(                        Pa     .        beamNow .createView(),"clear",[0,0,0,0],
                                      "beam");                        if(Xt){F                        ./*e i*/        setPipeline(Ee.beam);F.setBindGroup(0,Pa



                      .bg.beam);F.setVertexBuffer(0,nt                        ) ;F.draw(4,Xt)}if(B){F.                setPipeline(Ee.beam);F.setBindGroup(0,Pa
                      .bg.beam);F.setVertexBuffer(0,ct                        );F.draw(4,D?qt:B)}F.end                ( ) ; const  C=Pa.ph??0;Pa.ph=1-C;if(Pa.
                      clear ) { F =V([Pa.phosphorA,Pa.                        phosphorB][C].createView                (),"clear",[0,0,0,0],"compose");F.end();
                      Pa.clear                        = false}                        const _=                                        v      (
                      "compose"                       ) ; F=R.                        beginRenderPass                                 (      {
                      colorAttachments                :[{view:                        Pa.scene                                        ./*t r*/
                      createView                      (   )  ,                        loadOp :                                        "clear",
                      storeOp:                        "store",                        clearValue                                      :[0,0,0,
                      1 ] } ,{                        view:[Pa                        ./*eal*/                                        phosphorA
                      ,Pa.phosphorB][1-C].createView()                                ,loadOp:                                        "clear",
                      storeOp:"store",clearValue:[0,0,                                0 ,0]}],                                        ... _ ?{
                      timestampWrites : _ } : { }});F.                                setPipeline                                     (  Ee  .
                      compose)                        ;   F  .                        setBindGroup                                    (0,(ra?.
                      digitize                        ? Pa.bg.                        composeDigits                                   :l?Pa.bg
                      ./* ti*/                        composeRisen                    : Pa.bg.                                        compose)
                      [ C]);F.                        draw(3);                        F.end();                                        for (let
                      e=0;e<Pa                        .levels;                        e++){F=V                                        (  Pa  .
                      bloomViews                      [  e ] ,                        "clear",                                        [0,0,0,1
                      ],"bloom");F.setPipeline(Ee.down                        );F.setBindGroup(0,Pa.bg                                .down[e]
                      );F.draw(3);F.end()}for(let e=Pa                        .levels-2;e>=0;e--){F=V(                                Pa     .
                      bloomViews [e],"load",[0,0,0,1],                        "bloom" );F.setPipeline(                                Ee.up);F



                .setBindGroup(0,Pa.bg.up[e])              ;F.draw(3);F.end()}F=              V ( s ,                     "clear"       , [ 0 , 0 , 0 , 1],"final",true);F.
                setPipeline ( Ee . final);F.              setBindGroup(0,Pa.bg.              final);                     F.draw(       3);const z=Jt<0?Qt:Jt,X=Kt<0?$t:Kt;
                for(const[e,t,a,r]of[[0,z,0,              X],[z,Qt,X,$t]]){if(t              > e){F.                     setPipeline   (Ee.picture);F.setBindGroup(0,ma);F
         ./*me*/                                                 setVertexBuffer             (0,gt);                     F.draw(       6*64,t-
         e,0,e)}                                                 if(r>a)                     {  F  .                     setPipeline   (  Ee .
         type);F                                                 ./*  */                     setBindGroup                ( 0,Pa.       bg.type
         ) ; F .                                                 setVertexBuffer             (0,ht);F.draw(              4,r-a,0       ,a)}}F.
         end ();                                                 if (o?.                     grabNow ){F=R.              beginRenderPass(    {
         colorAttachments                                        :[{view                     : oa . target.              createView    (  )  ,
                loadOp  :  "clear"  ,                            storeOp                     :/*ma*/       "store"       ,/*ke*/       clearValue :[0,0,0,1]}]});F.
                setPipeline(Ee.grab);                            F     .                     setBindGroup  ( 0,Pa.       bg    .       final);F.draw(3);F.end();oa.
                state.grabbed=o.grab}                            const q                     =  o ?.       steps!=       null?oa       . readLoss(R):null;const j=b
                                     &&!Ba,H                     = A ?L.                     length*              2:W?8:2;if(b)R       ./* i*/
                                     resolveQuerySet             (xa,0,H                     ,Sa,0);              if  (  j ) R .       copyBufferToBuffer
                                     ( Sa,0,                     Ua,0,H*                     8 ) ;h.              queue.submit([       R     .
                                     finish(                     )]);q?.                     ();if(j                     ) { Ba=       true;Ua
                                     ./*t */                     mapAsync                    (/*re*/                     GPUMapMode    .READ).
                                     then(((                     )=>   {                     const e                     =   new       BigUint64Array
         (Ua.getMappedRange());if(A){                     const t={};L.forEach(              ( ( a,r                     )=>{t[a       ]=(t[a]||0)+Number(e[2*r+1]-e[2*r])
         /1e6}));Ma.passes=t;Ma.gpuMs                     =Number(e[H-1]-e[0])/              1e6   }                     else{Ma       . gpuMs = Number(e[1]-e[0])/1e6;Ma.
         passes = null;if(k){const t=                     Number(e[3]-e[2])/1e6              /k,a=oa                     .state;       a.msPerStep=a.msPerStep?a.msPerStep



         * .8+t*                     .2:t}if              (N){const t=a/(Number              (e[7]-e                     [ 6 ])/       1e9 ),r=oa.state;r.flops=r.flops?r.
         flops *                     .7+t*.3              : t } }Ua.unmap();Ba=              false})                     )}}}}
