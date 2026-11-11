// Real Time: wgsl.js laid out as art, spelling WGSL. The same code to read: plain/wgsl.js

         const e                     =["<<="              ,">>=","&&","||","=="                     , "!=" ,"<=",">=","<<",">>",       "->"  ,
         "++"  ,                     "--"  ,              "+=" ,"-=","*=","/=",                     "%=","&=","|=","^="];const n       =   new
         RegExp(                     `\\s+|([A-Za-z_][A-Za-z0-9_]*)|(0[xX][0-9a-fA-F]+[iu]?|(?:\\d+\\.\\d*|\\.\\d+|\\d+)(?:[eE][+-]?\\d+)?[iufh]?)|(${e.map((e=>e.replace(/[|*+^$?.()[\]{}\\/]/g,"\\$&"))).join("|")}|[^\\s])`
         , "y");                     const t       = {"(":                     ")","["       : "]" ,                                   "{":"}"
         }     ;                     function      r ( e){                     const t       = [];n.                                   lastIndex
         = 0;let                     r;while       (  n  .                     lastIndex     <  e  .                                   length
         &&(r=n.                     exec(e)       )){if(r                                   [ 1])t.                                   push({v
         : r[1],                     id:true       , s :r.                                   index,e                                   :  n  .
         lastIndex                   });else       if(r[2]                                   )t.push                                   ({v:r[2
         ] ,num:       true,s:       r.index       , e :n.       lastIndex});else if(r              [3])t.push({v:r[3],s:              r.index
         , e :n.       lastIndex     }  )  }       return t      }function s(e,n){if(e              . match ?. [ n ] >=0)              return e
         .match[       n  ]  ;       const r       =[];for       ( let s=n;s<e.length;              s++ ){const n=e[s].v;              if(t[n]
         )r.push       (t[n]);       else if       (n===r[                     r     .                                   length-       1 ]){r.
         pop ();       if (!r.       length)       return s                    }     }                                   throw new     Error (
         "wgsl.js: unbalanced brackets")   }       function                    o(e,n,r                                   ) {for(       let o=n
         ; o <e.       length;       o++){if       (  r  .                     includes                                  (e[o].v       )     )
         return o      ;if(t[e       [o].v])       o=s(e,o                     )     }                                   throw new     Error (
         `wgsl.js: no ${r.join(" or ")}`)  }       export                      function                                  parseModule   (e){e=e
                ./*ma*/       replace                     ( /\/\/[^\n]*/g ,(e=>              " ".repeat(e.length)));const              n = r ( e ) , u=[],c=[];n.match=new
                Int32Array    (  n  .                     length ) .fill(-1);n.              forEach(((e,r)=>{if(t[e.v])c              . push(r);else if(e.v===")"||e.v===
                "]"||e.       v==="}"                     ){const s=c.pop();if(              s===undefined||t[n[s].v]!==e              .    v   )   throw new    Error   (



         "wgsl.js: unbalanced brackets") ;n.              match [ s]=r}}));for(                     let e=0;e<n.length;){if(n[e]       . v ===
         ";" ) {                     e++   ;              continue} let  t = e;                     while (n[t].v==="@")t=n[t+2]       ?. v===
         "("?s(n                     ,t+2)+1              : t+2;const r=n[t].v;                     let  c=null,i=null,l;if(r===       "fn"||r
         ===/**/                     "struct"      ){c=n[t                     +1].v;i       =o(n,t+                                   2,["{"]
         );l=s(n                     , i ) }       else  {                     let e=t       +1;if(n                                   [ e]?.v
         ==="<")                     while(n       [ e ].v                     !==">")       e++;if(                                   n[e]?.v
         ===">")                     e++;c=r       ===/**/                                   "const_assert"                            ?null:n
         [e].v;l                     =o(n,t+       1,[";"]                                   ) } u .                                   push ({
         kind:r,                     name:c,       start:e                                   ,end:l,                                   body:i,
         decl:t}       );e=l+1       } const       i = new       Map ( u.filter((e=>e.              name ) ) .map((e=>[e.              name,e]
         ) ) ) ;       return{       src :e,       tk : n,       items : u , byName:i,              cache :new Map}}const              u     =
         Symbol(       "undecided"   )     ;       function      c ( e){if(e==="true")              return true ; if(e===              "false"
         )/*ke*/       return false  ; const       n = e .                     replace                                   (/* i*/       /[iufh]$/
         , ( n=>       /^0[xX]/      .test(e       )&&n!==                     "i" &&n                                   !=="u"?       n:""));
         const t       =/*t */       /^0[xX]/      .test(n                     )     ?                                   parseInt      (n,16):
         Number(       n  )  ;       return Number ./*re*/                     isFinite                                  (t)?t:u       } const
         i = [ [       "||"],[       "&&"],[       "|" ],[                     "^" ],[                                   "&" ],[       "=="  ,
         "!="],[       "<",">"       , "<=",       ">="],[                     "<<"  ,                                   ">>"],[       "+","-"
                ],["*",       "/","%"                     ]].map((e=>new Set(e)              ));const l=new Set(i.flatMap              ( (e=>[...e]))),f=new Set(["!","-",
                "~" ]);       function                    a ( e,n,t){switch(e){              case"|":return(n|t)>>>0;case              "^":return(n^t)>>>0;case"&":return(
                n&t)>>>       0 ;case                     "==" : return n ===t;              case "!=" :return n!==t;case              "<" :return n<t;case">":return n>t;



         case                        "<="  :              return n<=t;case">=":                     return n  >= t ; case "<<" :       return n
         <<t>>>0                     ;  case              ">>" : return n >>>t;                     case "+":return n+t;case"-":       return n
         -t;case                     "*"   :              return n * t;case"/":                     return t ?Math.trunc(n/t):u;       case"%"
         :/*al*/                     return t      ?n%t:u}                     return u      }/* t*/                                   function
         v(e,n,r                     ,h,b,m=       0  )  {                     const k       = e.tk;                                   let w=r
         ; const                     g=()=>{       const t                     = k[w];       if (!t)                                   return null
         ;if(t.v                     === "!"       || t .v                                   === "-"                                   || t .v
         ==="~")                     { w++ ;       const e                                   =g();if                                   ( ! e )
         return null                 ; const       n = e.v                                   ===u?u:                                   t .v===
         "!"?!e.       v : t.v       ==="-"?       -e.v:~e       . v >>> 0;return{v:n,              pure:e.pure}}let r;if              (t.v===
         "(" ) {       const e       =s(k,w)       ;r=x(w+       1  , e ) ; if ( ! r )              return null ; w =e+1}              else if
         ( t.num       || t .v       ===/**/       "true"        ||t.v==="false"){r={v              : c (t.v),pure:true};              w++   }
         else if       (t.id){       w++;if(       k[w]?.v                     ==="(")                                   { const       u=s(k,w
         ),c=[];       for(let       t=w+1;t       < u ;){                     const r                                   = Math.       min(o(k
         ,t,[","       ,")"]),       u  )  ;       const s                     =v(e,n,                                   t,r,b,m       +1);if(
         !  s  )       return null   ;c.push       (s);t=r                     +1}w=u+                                   1;r=y(t       . v,c)}
         else if       (b.has(       t.v)){r       = {v:b.                     get(t.v                                   ),pure:       true }}
         else{r=       {v:p(e,       n,t.v,m       ),pure:                     true}}}                                   else          return null
                ;while(       k[w]?.v                     ==="."||k[w]?.v==="["              ){if(k[w].v===".")w+=2;else{              const t=s(k,w);const o=v(e,n,w+1,t,
                b,m+1);       if (!o)                     return null ; r={v:u,              pure :r.pure&&o.pure};w=t+1;              continue} r = { v : u,pure:r.pure}}
                return r      };const                     y =(t,r)=>{const s=r.              every((e=>e.pure));const o=e              . byName.get(t);if(!o){const e=r[0]



         ?.v;if(                     r     .              length ===1&&e!==u&&e                     !== undefined){if(t==="u32")       return{
         v     :                     typeof               e==="boolean"?+e:Math                     . trunc (e)>>>0,pure:s};if(t       ===/**/
         "i32" )                     return{              v  :  typeof   e  ===                     "boolean"?+e:Math.trunc(e)|0       ,pure:s
         } ;if(t                     ===/**/       "f32" )                     return{       v : +e,                                   pure:s}
         ; if (t                     ===/**/       "bool")                     return{       v :!!e,                                   pure:s}
         }/*im*/                     return{       v : u ,                     pure:s}       } if(o.                                   kind!==
         "fn"||m                     >  20 )       return{                                   v : u ,                                   pure  :
         false};                     const c       =d(e,o)                                   ;if(!c)                                   return{
         v : u ,                     pure  :       false};                                   const i                                   = t +r.
         map ( (       e=> e.v       === u ?       "?"   :       String ( e.v))).join(              "," ) ;let l=n.calls.              get(i);
         if(!l){       const t       =   new       Map (c.       params.map(((e,n)=>[e              ,r[n]?.v??u])));l=v(e              , n ,c.
         from,c.       to,t,m+       1)??{v:       u,pure:       false};n.calls.set(i,              l)}return{v:l.v,pure:              s && l.
         pure}};       const x       =(e,n,r       = 0)=>{                     if(r===                                   i     .       length)
         { const       t=w;w=e       ; const       r =g();                     const s                                   = r &&w       ===n;w=
         t     ;       return s      ?r:null       }let o=                     -1;for(                                   let u=e       ; u <n;
         u++){if       (t[k[u]       .v]){u=       s(k,u);                     continue}                                 if (u>e       &&i[r].
         has(k[u       ].v)&&!       l.has(k       [u-1].v                     ) &&!f.                                   has(k[u       -1].v))
         o=u}if(       o < 0 )       return x      (e,n,r+                     1  )  ;                                   const c       =k[o].v
                ; const       v=x(e,o                     ,r);if(!v)return null              ; if (c==="&&"&&v.v===false)              return v ; if(c==="||"&&v.v===true)
                return v      ; const                     d=x(o+1,n,r+1);if(!d)              return null;const p=v.pure&&              d.pure;if(c==="&&"||c==="||"){const
                e =c===       "&&"  ?                     false:true;if(v.v!==u              ) return{ v:d.v===u?u:!!d.v,              pure:p};return{v:d.v===e&&v.pure?e:



         u,pure:                     p  }  }              return{v:v.v===u||d.v                     ===u?u:a(c,v.v,d.v),pure:p}}       ;/*e */
         return x                    ( r,h)}              function  d (e,n){if(                     "ret"in n)return n.ret;const       t=e.tk;
         n .ret=                     null  ;              const r=n.body;if(t[r                     +1]?.v==="return"){const e=o       (t,r+2,
         [";"]);                     if (e+1       === n .                     end ) {       const u                                   =o(t,n.
         decl+2,                     ["("]),       c = [];                     for(let       e=u+1;e                                   <s(t,u)
         ;e++)if                     ( t[e].       id&&t[e                     + 1]?.v       === ":"                                   &&t[e-1
         ] .v!==                     ":" )c.       push(t[                                   e].v);n                                   . ret={
         params:                     c,from:       r+2,to:                                   e } } }                                   return n
         . ret }                     function      p(e,n,t                                   ,r){if(                                   n     .
         values.       has(t))       return n      .values       . get ( t);const s=e.              byName.get(t);if(!s||              s .kind
         !==/**/       "const"       &&  s .       kind!==       "override" || r > 20)              return u;n.values.set              ( t,u);
         const c       =e.tk,i       =o(c,s.       decl+1,       ["=",";"]);let l=c[i]              .v==="="?v(e,n,i+1,s.              end,new
         Map,r+1       )?.v??u       :u;if(s       .  kind                     ===/**/                                   "override"    &&  n .
         given .       has(t))       { l =n.       given .                     get(t);                                   if(c[o(       c , s .
         decl+1,       [ ":" ,       "=",";"       ])+1]?.                     v   ===                                   "bool")       l=!!l}n
         .values       .set(t,       l  )  ;       return l                    }/* m*/                                   function      h(e,n,t
         ) { e .       stmts         ??= new       Map   ;                     const r                                   =n*1e7+       t;if(e.
         stmts .       has(r))       return e      .stmts.                     get(r);                                   const u       = [];e.
                stmts .       set(r,u                     ) ;for(let r=n;r<t;){              const  n=e[r].v;if(n===";"){              r++;continue}if(n==="{"){const n=s(
                e,r);u.       push ({                     kind:"block",s:r,e:n,              body : [ r + 1 , n]});r=n+1;              continue} if (n==="if"){const n=[];
                let t=r       ,c=null                     ;for(;;){const r=o(e,              t+1,["{"]),u=s(e,r);n.push({              cond :[t+1,r],body:[r+1,u]});t=u+1;



         if(e[t]                     ?. v!==              "else")break;if(e[t+1                     ] . v ==="if"){t++;continue}       const i
         =s(e,t+                     1);c=[t              + 2,i];t=i+1;break}u.                     push ( {kind:"if",s:r,e:t-1,       branches
         :  n  ,                     elseBody             :c});r=t;continue}if(                     n==="for"||n==="while"||n===       "loop"
         || n===                     "continuing"  ){const                     n=o(e,r       +1,["{"                                   ]),t=s(
         e,n);u.                     push ({       kind  :                     "loop",       s:r,e:t                                   ,head:[
         r , n],                     body:[n       +1,t]})                     ;r=t+1;       continue}                                 if(n===
         "switch"                    ){const       n=o(e,r                                   +1,["{"                                   ]),t=s(
         e,n);u.                     push ({       kind  :                                   "plain"                                   ,s:r,e:
         t});r=t                     +  1  ;       continue}                                 const t                                   =o(e,r,
         [";"]);       u.push(       {kind:n       ===/**/       "return" ? "return" :              "plain",s:r,e:t});r=t              +  1  }
         return u      }/*ak*/       function      b(e,n,t       ,r,s){const{tk:o,src:              c}=e;const i=(e,n)=>(              s.push(
         e,n),c.       slice(o       [e].s,o       [n].e))       ;let l="",f=false;for              (const c of h(o,t,r))              { if(c.
         kind===       "plain"       ){l+=i(       c.s,c.e                     )+"\n";                                   continue}     if ( c.
         kind===       "return"      ){l+=i(       c.s,c.e                     )+"\n";                                   f=true;       break}
         if ( c.       kind===       "block"       ){const                     t=b(e,n                                   , ...c.       body,s)
         ;  l +=       `{\n${t.text}}\n`;if(       t     .                     returns                                   ) { f =       true  ;
         break}        continue}     if ( c.       kind===                     "loop")                                   {  l +=       (`${i(c.head[0],c.head[1]-1)} `+
         `{\n${b(e,n,...c.body,s).text}}\n`)       ;/*e */                     continue}                                 const t       =[];let
                r = c .       elseBody                    ; for ( const s of c.              branches ){const o=n.cut&&s.              cond[1]>s.cond[0]?v(e,n,s.cond[0],s
                .cond[1       ] , new                     Map):null;const c=o?o              . v:u;if(c===false)continue;              if(c===true){r=s.body;break}t.push(
                s)}if(!       t     .                     length &&!r)continue;              if(!t.length){const t=b(e,n,              ... r,s);l+=`{\n${t.text}}\n`;if(t.



         returns                     ) { f =              true ;break}continue}                     let o=!!r;t.forEach(((t,r)=>       { const
         u=b(e,n                     , ...t.              body,s);o&&=u.returns                     ;            l            +=       (`${r?" else if":"if"} `+
         `${i(t.cond[0],t.cond[1]-1)} `+                  `{\n${u.text}}`) }));                     if(r){const t=b(e,n,...r,s);       o &&=t.
         returns                     ;  l +=       ` else {\n${t.text}}`       }  l +=       "\n";if                                   ( o){f=
         true  ;                     break}}       return{                     text:l,       returns                                   : f } }
         function                    m(e,n,t       , r ) {                     const s       =e.tk,o                                   = s[n];
         return o                    .id&&o.       v!==t&&                                   s [n-1]                                   ?. v!==
         "."&&s[                     n+1]?.v       !== ":"                                   &&(!r?.                                   has(o.v
         )||s[n+                     1 ] ?.v       ==="(")                                   &&  e .                                   byName.
         has(o.v       )     }       function      k(e,n){       if ( n.info)return n.              info;const t=e.tk,r=[              ],s=new
         Set,o=[       ];const       u =(e,n       )=>{for       (const s of h(t,e,n))              { if (s.kind==="if"){              for   (
         const e       of  s .       branches      ) { r .       push (e.cond);u(...e.              body)}if(s.elseBody)u              ( ...s.
         elseBody      ) }else       if ( s.       kind===                     "block"                                   ||  s .       kind===
         "loop")       u(...s.       body)}}       ; u (n.                     body+1,                                   n.end);       for(let
         e = n .       body;e<       n .end;       e++)if(                     t[e].id                                   &&    [       "let" ,
         "var" ,       "const"       ]     .       includes                    (t[e-1]                                   . v))s.       add(t[e
         ] . v);       for(let       t = n .       start;t                     <n.end;                                   t++)if(       m(e,t,n
         .name,s       ) ) o .       push(t)       ;/*it*/                     return n                                  .info={       conds:r
                ,names:       o,cuts:                     new Map}}function w(e              ,n,t,r){const s=[[t.start,t.              body]];for(let e=0;e<r.length;e+=2)
                s.push(       [r[e],r                     [e+1]]);return[...new              Set ( n .names.filter((e=>s.              some((([n,t])=>e>=n&&e<=t)))).map((
                n=>e.tk       [n].v))                     ) ] } export function              specialise (e,n,t={},{cut:r=              true,open:s=[]}={}){const c=n.join(



         "," ) +                     JSON  .              stringify ( t)+(r?"":                     " whole" )+s.join(",");if(e.       cache .
         has(c))                     return e             .cache.get(c);const i                     = { given : new  Map(Object.       entries
         (t).map                     ((([e,n              ] )=> [ e,typeof n===                     "boolean" ? n:Number(n)]))),       values:
         new Map                     (s.map(       (e=>[e,                     u ]))),       calls :                                   new Map
         ,cut:r}                     ;const{       tk : l,                     src:f}=       e;const                                   a =(e,n
         )=> f .                     slice(l       [e].s,l                     [n].e);       const d                                   =   new
         Map,h=[                     ... n];       const g                                   =(n,t,r                                   )=>{for
         (let s=                     n ;s<t;       s++)if(                                   m(e,s,r                                   , null)
         && ! d.                     has(l[s       ].v))h.                                   push(l[                                   s].v)};
         while(h       .length       ){const       n=h.pop       ( ) ; if ( d .has(n))              continue; const  t=e.              byName.
         get(n);       if (!t)       throw new     Error (       `wgsl.js: no ${n}` );              let  r ; if(t.kind===              "fn" ){
         const n       =k(e,t)       ; const       s = !i.       cut?"-":n.conds.map((              ([n,t])=>{const r=v(e              ,i,n,t,
         new Map       ) ?. v;       return r      ===true                     ? "T":r                                   ===/**/       false ?
         "F":"U"       } ) ) .       join(""       );let o                     =n.cuts                                   .get(s)       ;if(!o)
         { const       r = [];       const u       =b(e,i,                     t.body+                                   1,t.end       ,r);o={
         code  :       (`${a(t.start,t.body-1)} `+ `{\n${u.text}}`)            ,uses:w                                   (e,n,t,       r )};n.
         cuts  .       set(s,o       ) }r=o.       code  ;                     for   (                                   const e       of  o .
         uses)if       (!d.has       ( e))h.       push(e)                     }  else                                   if ( t.       kind===
                "override"    ){const                     s=p(e,i,n,0);const c=              o(l,t.decl+1,[":","=",";"]);              const f=l[c].v===":"?a(c+1,o(l,c+1,
                [ "=" ,       ";"])-1                     ):null;if(s===u||!f){              r=a(t.start,t.end);g(t.start              ,  t  .  end  ,  n  )  }  else  r =
                (`const ${n}: ${f} = `+                   `${f==="bool"?!!s:f==="u32"?`${s>>>0}u`:f==="i32"?`${s|0}i`:`${s}`};`)       }else{r=a(t.start,t.end);g(t.start,



         t.end,n                     )}d.set              (n,r)}const y=e.items                     .filter((e=>e.name&&d.has(e.       name)))
         . map((                     e=> d .              get ( e.name))).join(                     "\n");const x={code:y,size:y       .length
         } ; e .                     cache .              set(c,x);return x}
