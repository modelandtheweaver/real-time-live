// Real Time: scenes/starlings.js laid out as art, spelling MURMUR. The same code to read: plain/scenes/starlings.js

  import              {/**/     finish              as t}     from  "../jobs.js" ;          const               o=(t,     o , n               )=>t+     (o-t)*n;const n=t=>(
  )=>{t               |=0;t     = t +               1831565813|0;let o=Math.imul(t          ^t>>>               15,1|     t);o=               o   +     Math.imul(o^o>>>7,61
  | o ) ^ o;     return((o^     o >>>               14  )     >>>0)               /         4294967296     } ; export     function            */**/     murmurationSteps    ({n:t
  ,from:s,to     :a,rate:r=     30  ,               seed:     e=11,               roost     :c,spread:     l  =  9  ,     predator            : h=(     )=>                 null,
  flee:     i =6,     floor     :f=9,               speed     : M=[               4.5 ,     8.5],     swirl     : m=(     )=>                 null}     )   {               const
  u=n(e     )   ;     const     p   =               Math.     ceil(               (a-s)     *r)+1     ,y=1/     r   ;     const               A=new     Float32Array        (p*t*
  3 ) ;     const     w=new     Uint8Array          (p*t)     ;   let    d  =  new          Float32Array(t)     , F =     new                 Float32Array( t);const x=Math.
  exp(-     y/.35     ) ,I=     .93 ;               const     g = t=> typeof  t===          "function"? t:(     )=>t;     const               P=g(l     ),b=g(f);const q=new
  Float32Array        (t*3)     , v =               new       Float32Array(t*               3),j=               new       Float32Array        (t*3)     ;/**/     const
  k=c(s               ),S=u     ()*2*               Math.     PI  ;     for (               let o               =0;o<     t;o++               )   {     const     t=u()
  * 2 *               Math.     PI,n=               u()*2     -1,a=          P(s)*          Math.               cbrt(     u());               const     r   =          Math.
  sqrt(               1-n*n     );q[o               *3]=k     [0]+a          * r *          Math.               cos(t     );q[o               *3+1]     =k[1]          +a*n*
  .35;q               [o*3+          2 ] = k[2]+a*r*          Math.               sin(t     )   ;               const          e=S+(u()-.5)*.8          ;v[o*               3 ] =
  Math.               cos(e          )*6;v[o*3+1]=(u          ()-.5               )*.5;     v[o*3               + 2]=          Math .sin(e)*6}          const               U=.95



  , z =               16384     ;/**/               const     B = ( t,o,n)=>(Math.          imul(               Math.     floor               (t/U)     ,73856093)^Math.imul
  (Math               ./**/     floor               (o/U)     ,19349663)^Math.imul          (Math               ./**/     floor               (n/U)     ,83492791))>>>0&z-1;
  const  C =     new/*mak*/     Int32Array          (t),D     = new               Int32Array( t),E=new     Int32Array     (z+1)               ;/**/     const               G=new
  Float32Array   (t).map(((     )=>u(               )-.5)     ) ,H=               new       Float32Array   (t).map(((     )=>.8               +.4*u     ()));               const
  J=new     Float32Array(t)     .map(               (()=>     u ()-               .5));     const     K=7,L     = new     Float32Array        (K),N     = new               Int32Array
  ( K);     const     O=.45     , Q={               sep :     14  ,               align     :2.6,     coh :     1.1 ,     home:               2.2 ,     carry               :1.3,
  flee:     60  ,     level     :1.4,               ring:     7 };for(let n=0;n<p;          n++){     yield;    const     a=s+n               *y;E.     fill(0);for(let o=0;
  o <t;     o++){     C[o]=     B(q[o               *3],q     [o*3+1],q[o*3+2]);E[          C[o]+     1]++}     for (     let t               =0;t<     z ;t++)E[t+1]+=E[t];
  const               r =E.     slice               (0,z)     ;for(     let o               =0;o<               t;o++     )D[r[               C [o]     ]++]=     o   ;
  const               e=c(a     ),l=c               (a+y)     ,f=h(     a),u=               P(a),               p=b(a     ),g=m               (a);[     d,F]=     [F,d]
  ;/**/               const     k=[(l               [0]-e     [0])/          y,(l[          1]-e[               1])/y     ,(l[2               ]-e[2     ])/y]          ;for(
  let n               =0;n<     t;n++               )   {     const          t=q[n          *3],s               =q[n*     3+1],               a=q[n     *3+2]          ; let
  r =0;               for (          let t=0;t<K;t++          )L[t]               =/**/     Infinity            ; let          c = 0 ,l=0,h=0;          const               M=t/U
  ,m=s/               U,y=a          /U,A=Math.floor          (M),w               =Math     ./**/               floor          ( m ) , P=Math.          floor               ( y);



  const               b=M-A     <.5?-               1:0,S     = m-w<.5?-1:0,B=y-P<          .5?-1               : 0 ;     for (               let o     = b ;o<=b+1;o++)for(
  let e               = S;e     <=S+1               ;e++)     for (let i=B;i<=B+1;          i++){               const     f = (               Math.     imul (A+o,73856093)^
  Math.imul(     w  +  e  ,     19349663            )   ^     Math.               imul(     P  +  i  ,     83492791))     >>>0&               z -1;     for (               let o
  =E[f];o<E[     f+1];o++){     const               e=D[o     ];if(               e===n     )continue;     const i=q[     e*3]-               t,f=q     [e*3+               1]-s,
  M=q[e     *3+2]     -a,m=     i*i+f               *f+M*     M;if(               m<O*O     && m>     1e-8)     {/**/     const               t   =     Math.               sqrt(
  m),o=     (O-t)     /(O*t     );c-=               i*o;l     -=f*o               ;h-=M     *o}if     (m<L[     K-1])     { let               t=K-1     ;/**/               while
  ( t>0     &&L[t     -1]>m     ){L[t               ]=L[t     -1];N[t]=N[t-1];t--}          L[t]=     m;N[t     ]=e;r     =Math               .min(     K ,r+1)}}}let C=c*Q.
  sep,R     =l*Q.     sep,T     =h*Q.               sep ;     let V=F[n]*x;for(let          t=0;t     < r ;     t++)V     =Math               .max(     V,F[N[t]]*I);const W
  =g?g.               k :0;     if(r)               { let     o=0,e     =0,c=               0,l=0               ,h=0,     i =0;               for (     let t     =0;t<
  r;t++               )   {     const               n=N[t     ];o+=     v[n*3               ];e+=               v[n*3     +1];c               +=v[n     *3+2]     ;l+=q
  [n*3]               ;h+=q     [n*3+               1 ];i     +=q[n          *3+2]          }/**/               const     f =Q.               align     * (1-          .6*W)
  ;C+=(               o/r-v     [n*3]               )*f;R     +=(e/          r-v[n          *3+1]               )*f;T     +=(c/               r-v[n     *3+2]          ) *f;
  const               M =Q.          coh *(1-.7*W);C          +=(l/               r-t)*     M;R+=               (h/r-          s)*M;T+=(i/r-a)          * M }               let X
  =k;if               (W>0)          { const  r = g.          angle               + g .     span*               G[n],          e=Math.cos(r),c          =Math               .sin(



  r),l=               g.r*H     [ n];               const     h = g .at[1]+g.tilt*          Math.               sin(r     - g .               phase     )+1.2*J[n];const i=Q
  .ring               * W;C     +=(g.               at[0]     +e*l-t)*i;R+=(h-s)*i          ;T+=(               g.at[     2]+c*               l-a)*     i;const f=g.speed*H[
  n];X=[o(k[     0],k[0]-c*     f,W),               k[1],     o(k[2               ],k[2     ]+e*f,W)]}     const Y=Q.     carry               *.3*(     1+2*W               );C+=
  (X[0]-v[n*     3])*Y;R+=(     X[1]-               v[n*3     +1])*               Y;T+=     (X[2]-v[n*     3 + 2])*Y;     const               Z=e[0     ]-t,$               =e[1]
  -s,_=     e[2]-     a,tt=     Math.               hypot     (Z,$*               1.7,_     );if(     tt>u*     .5&&W     < 1){               const     t =Q.               home*
  (1-W)     *(tt-     u*.5)     /tt;C               +=Z*t     ;R+=$               * t *     1.7;T     +=_*t     }if(f     )   {               const     o=t-f               [0],n
  =s-f[     1],r=     a-f[2     ],e=o               *o+n*     n + r * r;if(e<i*i){          const     t   =     Math.     sqrt(               e)+.3     ,s=Q.flee*(i-t)/(i*t
  );C+=     o*s;R     +=n*s     *.6+s               *.8;T     += r*s;V=Math.max(V,          Math.     min(1     ,1.6*     (1-t/               i)))}     }d[n]=V;R-=v[n*3+1]*
  Q   .               level     ;if(s               < p)R     +=(p-     s)*6;               j[n*3               ]=C;j     [n*3+               1]=R;     j[n*3     +2]=T
  }for(               let o     =0;o<               t;o++     ){let     t=v[o               *3]+j               [o*3]     *y,n=               v[o*3     +1]+j     [o*3+
  1]*y,               s=v[o     *3+2]               +j[o*     3+2]*          y   ;          const               a   =     Math.               hypot     (t,n,          s),r=
  Math.               max(M     [ 0],               Math.     min(M          [1]*(          1+.8*               d[o])     ,a))/               (a||1     );t*=          r;n*=
  r;s*=               r;v[o          *3]=t;v[o*3+1]=          n;v[o               *3+2]     =s;q[               o *3]          += t*y;q[o*3+1]          +=n*y               ;q[o*
  3 +2]               +=s*y          }A.set(q,n*t*3)          ;for(               let o     =0;o<               t;o++          )w[n*t+o]=Math.          round               (d[o]



  *255)               }/**/     return{             n :t,     from :s,to:a,rate:r,          steps               :p,P:     A,A:w               }   }     export         const
  simulateMurmuration =o=>t     (/**/               murmurationSteps( o ) );export          function            murmurationAt(t               ,o,n,     {each:s=4,span:a=.11
  ,dark:r=.9     ,fade:e=1,     vee:c               =/**/     false               ,hide     :l=true}={     }){const{n     : h ,               from:     i   ,               rate:
  f,steps:M,     P:m,A:u}=t     ;if(o               <i||e     <= 0)               return 0  ; const p=     Math.min(M     -/**/               1.001     ,(o-i               )*f),
  y   =     Math.     floor     (p),A               =p-y;     const               w=y*h     *3,d=     (y+1)     *h*3;     let F               = 0 ;     for (               let t
  =0;t<     h;t++     )   {     const               i=m[w     +t*3]               +(m[d     +t*3]     -m[w+     t*3])     * A ;               const     f=m[w               +t*3+
  1]+(m     [d+t*     3+1]-     m[w+t               *3+1]     )*A;const M=m[w+t*3+          2]+(m     [d+t*     3+2]-     m[w+t               *3+2]     )*A;let p=m[d+t*3]-m
  [w+t*     3],x=     m[d+t     *3+2]               -m[w+     t*3+2];const I=Math.          hypot     (p,x)     ||1;p     /=I;x               /= I;     const g=(u[y*h+t]+(u
  [(y+1               )*h+t     ]-u[y               *h+t]     )*A)/     255 ;               const               P =1+     .6*g,               b=r*e     * (1+     .7*g)
  ;for(               let r     =0;r<               s;r++     )   {     const               s=t*7               +r*13     ;/**/               const     e   =     Math.
  sin(s               */**/     12.9898             )   *     43758.5453     , h =          Math.               sin(s     */**/               78.233    )   *          43758.5453
  , m =               Math.     sin(s               */**/     39.425         )   *          43758.5453          ;/**/     const               u =e-     Math.          floor
  ( e)-               .5,y=          h-Math.floor(h)          -.5,A               = m -     Math.               floor          (m)-.5;const w=          r ?u*               .9:0,
  d=r?y               *.9:0          , I=r?A*.5+.08*          Math.               sin(o     *1.3+               s):0;          const q=i+p*w-x          *d,v=               f+I,j



  =M+x*               w+p*d     ;if(c               )   {     const t=o*(13+9*g)+s          *.37,               r=a*P     ,e=r*               .75 *     Math.sin(t);const c=
  [q+p*               r*.12     ,v,j+               x *r*     .12];for(const t of[          -1,1]               )   {     const               o =F*     12;n[o]=c[0];n[o+1]=
  c[1];n[o+2     ]=c[2];n[o     + 3]=               .02;n     [o+4]               =q+t*     x*r;n[o+5]     =v+e;n[o+6     ]=j-t               *p*r;     n[o+7               ]=0;n
  [o+8]=-b;n     [o+9]=-b;n     [o+10               ]=-b;     n [o+               11]=l     ? 1:0;F++}     continue}      const               k   =     Math.               abs (
  Math.     sin(o     *(13+     9*g)+               s*.37     )),S=               a*P*(     .35 +     .65*k     ),U=a     *.35*               (k-.5     )   ;               const
  z =F*     12;n[     z]=q-     x*S;n               [z+1]     =v+U;               n[z+2     ]=j+p     *S;n[     z+3]=     .022;               n[z+4     ]=q+x               *S;n[
  z+5]=     v+U;n     [z+6]     =j-p*               S;n[z     +7]=0;n[z+8]=-b;n[z+          9]=-b     ;n[z+     10]=-     b;n[z               +11]=     l?1:0;F++}}return F}
