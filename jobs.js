// Real Time: jobs.js laid out as art, spelling JOBS. The same code to read: plain/jobs.js

                       const  e = [ ];export              function job(n){let o              =null,t,r=false;const u=()=>                     {o??=n();const e=o.next();if
                       ( e.done){r=true;t=e.              value;o=null}return r              };const c={get(){while(!r)u(                     );return t},step:u,get done(
                       ){return r}};e.push(c              ) ; return c } export              function  finish(e){for(;;){                     const  n=e.next();if(n.done)
                              return n             .value}                     }export       function                    work(n)       { const
                              o     =              performance                 .now()+       n ;for(                     const n       of  e )
                              while(!              n .done                     &&/*m*/       performance                 .now()<       o ) n .
                              step();              return e                    .every(       ( e=>e.                     done))}
