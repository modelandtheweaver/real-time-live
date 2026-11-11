// Real Time: learn.js laid out as art, spelling LEARN. The same code to read: plain/learn.js

   export                              const LEARN={w:960,h:540,batch            : 336 *192,lr:.01,            catchUp : 48 ,log:4096};            const                   e    =
   1572768                             ,t=579,s=580,n=512,r=12;export            const WEIGHTS=e+t;            const  o = { groups:512,            iterations              :128};
   export                              const                               BENCH_FLOPS             =  o .      groups                  *256*o      ./*m*/                  iterations
   *8*4*2                              ;/*a*/                              export                  const       FLOPS_PER_STEP          =LEARN      .batch                  *(7*4*
   2*2+2*                              (14*32                              +32*3)                  +2*32*      3+2*7*                  32*2+2      *7*4*2+2*t)+            12   *
   WEIGHTS                             ;/*k*/                              export                  async function                      createLearn ( t ,i=e=>t.            createComputePipelineAsync
   ( e)){                              const  a = await  fetch(            "shaders/learn.wgsl" ) .then((      e=>e.text()));const c=t.            createShaderModule      (    {
   label:                              "learn",code:a});const u            =await c.getCompilationInfo();      for  ( const  e  of  u .            messages    )/*e*/      console
   [  e .                              type                                ===                     "error"     ?/* */      "error"                 :/*i*/            "warn"  ]  (
   (`learn.wgsl `+                     `${e.lineNum}:${e.linePos} `+       `${e.message}`)         )    ;      const       l    =                  GPUShaderStage    .  COMPUTE ;
   const                               p  = {                              visibility              :  l ,      buffer            :{type            :/*t*/                  "storage"
   }  } ;                              const                               d = t.                  createBindGroupLayout         (    {            entries                 :  [ {
   binding:0,visibility:l,buffer:      {    type    :   "uniform"   ,      hasDynamicOffset        :true,      minBindingSize          :448}}      ,    {                  binding
   : 1 , visibility : l,texture:{      sampleType                   :      "unfilterable-float"    }},...      [2,3,4                  ,5,6,7      ].map(                  (e=>({



   binding                             : e , ... p } ) )),{binding:8,            visibility  :  l ,            storageTexture :{access:            "write-only"            ,/* */
   format                              :"rgba16float"}}]});const f=t.            createPipelineLayout          ({bindGroupLayouts:[d]})            ;const                  g    =
   Object                              ./*r*/                              fromEntries             (await      Promise                 .all([      "init"                  ,/*e*/
   "train"                             ,/*a*/                              "adam"                  ,/*l*/      "show"                  ,/* */      "bench"                 ].map(
   (/*t*/                              async e=>                           [  e ,                  await       i  ( {                  layout      :f,compute:{            module
   :  c ,                              entryPoint                          :e}})]                  ) )));      const                   h    =      GPUBufferUsage          ./*i*/
   STORAGE                             ; const  m = (e,s=h)=>t.            createBuffer ({size:e,usage:s|      GPUBufferUsage.COPY_DST|            GPUBufferUsage.         COPY_SRC
   }  ) ;                              const E=m(WEIGHTS*4),b=m            (WEIGHTS*4),P=m(WEIGHTS*4),G=m      ( e * 4 );const A=LEARN.            batch/      256  ;      const
   R=m(A*                              s*4),S                              =  m (                  LEARN.      log*4)      ;const                  U = t.            createBuffer
   ({size                              :LEARN                              .log*4                  ,usage      :/*m*/      GPUBufferUsage          ./*e*/            COPY_DST   |
   GPUBufferUsage                      ./* */                              MAP_READ                }  ) ;      const             y    =            LEARN.                  catchUp
   +  2 ;                              const                               T = t.                  createBuffer({size            : y*n,            usage:                  GPUBufferUsage
   .  UNIFORM  | GPUBufferUsage .      COPY_DST  } ) ; const  B = new      Float32Array            (y*n/4      )    ;                  const       L = t.                  createTexture
   ( { size : [ LEARN.w,LEARN.h],      format : "rgba16float" ,usage:      GPUTextureUsage         ./* */      RENDER_ATTACHMENT       |/*m*/      GPUTextureUsage         ./*a*/



   TEXTURE_BINDING                     } ) ; let  M=null,N=[1,1],w=0;            const  x={flops:0,            seed : null ,noise:null,            done:0                  ,/*k*/
   grabbed                             : null ,loss:new Float32Array(            LEARN  .  log  ) ,            lossSteps : 0 , reading:            false,                  msPerStep
   :  0 ,                              timedMs                             :  0 ,                  untimed     :  0 ,                  gpuMs(      )    {                  return this
   ./*e*/                              timedMs                             +this.                  untimed     *this.                  msPerStep   }  } ;                  function
   W(e,t=                              [],s=0                              )    {                  const       o=w*n/                  4 ; B.      set([e,LEARN            . lr ,
   LEARN.                              batch,                              x.seed                  ?? 0 ,      Math .                  pow(.9      ,e),Math.pow            (.99,e
   ) , x.                              noise??0,(Math.max(e,1)-            1)%LEARN.log,LEARN.w,LEARN.h,N      [ 0 ],N[1],s,Math.min(t.            length      ,r),0,      0],o);
   t    .                              slice(0,r).forEach(((e,t            )=> {B.set(e.rect,o+16+4*t);B.      set([e.kind,e.level??0,e            .alpha      ??1,0]      ,o+16+
   4*r+4*                              t)}));                              return w++              *  n }      return{     target                  :  L ,            state:x,bind
   (e,s,n                              ){N=[s                              ,n];M=                  t    .      createBindGroup( {                  layout            :d,entries:[
   {/* */                              binding                             :  0 ,                  resource    :    {            buffer            :  T ,                  size :
   448}},                              {/*i*/                              binding                 :  1 ,      resource          :  L .            createView              ( ) },
   ...[E,b,P,G,R,S].map(((e,t)=>(      {binding:t+2,resource:{buffer:      e}})))                  ,    {      binding                 :  8 ,      resource                :e}]})
   } ,steps(e,t){w=0;let s=0,n=e.      cp;const r=t=>{e.stage(t);n=e.      cp};if                  (  t .      seed                    !== x.      seed||                  t    .



   noise                               !==x.noise||t.steps<x.done){x.            seed = t . seed;x.            noise=t.noise;x.done=0;x            ./*t*/                  lossSteps
   = 0;x.                              timedMs = 0 ; x . untimed=0;n.            setPipeline(g.init            );n.setBindGroup(0,M,[W(            0)]);n                  ./* */
   dispatchWorkgroups                  (Math.                              ceil (                  WEIGHTS     /256))                  }const      o = x.                  grabbed
   === t.                              grab ?                              Math .                  min(t.      steps-                  x.done      ,LEARN                  ./*r*/
   catchUp                             ) : 0;                              for  (                  let e=      0;e<o;                  e++ ){      const e=W(x.            done+1
   ) ; r(                              "learn: train"                      ) ; n.                  setPipeline (  g .                  train)      ;     n    .            setBindGroup
   (0,M,[                              e]);n.dispatchWorkgroups            ( A ) ; r ( "learn: adam" );n.      setPipeline ( g.adam);n.            setBindGroup(0,M,[      e]);n.
   dispatchWorkgroups                  ( Math.ceil((WEIGHTS+1)/            256 ) ) ; x . done++;s++}if(x.      msPerStep)x.timedMs+=s*x            ./*e*/      msPerStep   ; else
   x    .                              untimed                             += s ;                  return s    },show      (e,t,s                  =0){e.            stage      (
   "learn: show"                       )    ;                              const                   n=e.cp      ;  n .      setPipeline             (  g .            show ) ; n .
   setBindGroup                        (0,M,[                              W ( x.                  done,t      ,s)]);            n    .            dispatchWorkgroups      (Math.
   ceil(N                              [0]/8)                              ,Math.                  ceil(N      [1]/8)            )  } ,            bench(                  e  ) {
   const  t=e.cp;t.setPipeline(g.      bench);t.setBindGroup(0,M,[W(o      ./*a*/                  iterations  )]);t.                  dispatchWorkgroups                  (  o .
   groups )},send(){if(w)t.queue.      writeBuffer(T,0,B,0,w*n/4);w=0      }    ,                  readLoss    (e){if                  (  x .      reading                 || !x.



   done )                              return null      ;     e     .            copyBufferToBuffer            (S,0,U,0,LEARN.log*4);x.            reading                 =true;
   const                               t=x.done,s=x.seed;return()=>U.            mapAsync         (            GPUMapMode.READ).then(((            )=>{if                  (s===x
   .seed)                              {  x .                              loss .                  set  (      new                     Float32Array(  U .                  getMappedRange
   ()));x                              ./*l*/                              lossSteps               =Math.      min(t,                  x.done      ) } U.                  unmap(
   ) ; x.                              reading                             =false                  }))}}}
