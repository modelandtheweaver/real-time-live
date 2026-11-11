// Real Time: sky_now.js laid out as art, spelling NOW. The same code to read: plain/sky_now.js

                      const a=                        Math.PI/                180   ;  const   t  =  {                "Europe/London"                 :[51.5,-
                      .1  ]  ,                        "Europe/Dublin"         :  [  53.3  ,  - 6.3 ] ,                "Europe/Lisbon"                 :[38.7,-
                      9.1  ] ,                        "Europe/Paris"          :  [  48.9  ,  2.4  ]  ,                "Europe/Madrid"                 :[40.4,-
                      3.7  ] ,                        "Europe/Berlin" : [52.5,                        13.4 ] ,        "Europe/Amsterdam"              : [52.4,
                      4.9  ] ,                        "Europe/Brussels":[50.8,                        4.4  ] ,        "Europe/Rome"                   : [41.9,
                      12.5 ] ,                        "Europe/Stockholm":[59.3                        , 18.1],        "Europe/Oslo"                   : [59.9,
                      10.8     ]     ,                "Europe/Copenhagen":   [                        55.7   ,        12.6 ] ,                        "Europe/Helsinki"
                      : [ 60.2 ,24.9],                "Europe/Warsaw" : [52.2,                        21  ]  ,        "Europe/Athens"                 : [ 38 ,
                      23.7     ]     ,                "Europe/Istanbul":[41,29                        ]      ,        "Europe/Moscow"                 : [55.8,
                      37.6 ] ,        "Europe/Zurich" : [47.4,        8.5  ] ,                        "Europe/Vienna" : [48.2,        16.4 ] ,        "Europe/Prague"
                      : [50.1,        14.4 ] ,        "America/New_York":[40.7                        , - 74],        "America/Chicago":[41.9,        - 87.6],
                      "America/Denver":[39.7,-        105  ] ,        "America/Los_Angeles"           :[34.1,-        118.2 ],        "America/Toronto":[43.7,
                      - 79.4],                "America/Vancouver"     :[49.3,-                        123.1 ],        "America/Mexico_City": [        19.4 , -
                      99.1 ] ,                "America/Sao_Paulo"     :[-23.6,                        - 46.6],        "America/Argentina/Buenos_Aires":[-34.6,
                      - 58.4],                "America/Phoenix"       :[33.4,-                        112.1 ],        "America/Anchorage":   [        61.2 , -
                      149.9 ],                        "Pacific/Honolulu":[21.3                        ,-157.9]        ,/*mak*/        "Asia/Tokyo"    : [35.7,
                      139.7 ],                        "Asia/Seoul"    : [37.6,                        127  ] ,        "Asia/Shanghai" : [31.2,        121.5 ],
                      "Asia/Hong_Kong"                : [22.3,        114.2 ],                        "Asia/Singapore": [ 1.3,        103.8 ],        "Asia/Kolkata"
                      : [22.6,                        88.4 ] ,                "Asia/Dubai":[25.2,55.3]                        ,/*e i*/        "Asia/Bangkok"
                      : [13.8,                        100.5 ],                "Asia/Jakarta" : [ -6.2,                        106.8 ],        "Australia/Sydney"
                      :[-33.9,                        151.2 ],                "Australia/Melbourne":[-                        37.8,145        ]      ,



                      "Australia/Perth"               :[-31.95                ,      115.9     ]     ,                "Pacific/Auckland"              :[-36.8,
                      174.8 ],                        "Africa/Johannesburg"   :  [  -  26.2  ,  28 ] ,                "Africa/Cairo"                  : [ 30 ,
                      31.2 ] ,                        "Africa/Lagos"          :   [  6.5  ,  3.4  ]  ,                "Africa/Nairobi"                : [-1.3,
                      36.8 ]};                        const o=        [/*t r*/                        "Australia/"    ,/*eal*/                        "Pacific/Auckland"
                      ,/* ti*/                        "America/Sao_Paulo",/**/                        "America/Argentina",/**/                        "America/Santiago"
                      ,/*me */                        "Africa/Johannesburg",                          "America/Lima"  ];export                        function
                      place ( a =Intl.                DateTimeFormat  (   )  .                        resolvedOptions (   )  .                        timeZone
                      ) { if ( t [ a])                return{         lat:t[a]                        [0],lon:        t[a][1],                        zone:a};
                      const  n = - new                Date ( (        new Date                        )      .        getFullYear                     (),0,1).
                      getTimezoneOffset( )/60;        const s=        o.some((                        t=> a ?.        startsWith      ( t)))?-        35 : 45;
                      return{         lat : s,        lon:n*15        ,zone:a}                        }const n        = a=> a/        864e5  +        2440587.5
                      -2451545        ;/* ma*/        function        s ( t ){                        const o=        (357.529        +/*ke */        .98560028
                      * t )*a;                const n=280.459+        .98564736                       *t;const        s = ( n+        1.915  *        Math.sin
                      (o)+.02*                Math.sin(2*o))*a        ;const e                        =(23.439        -36e-8*t        )  * a ;        return{
                      ra:Math.                atan2(Math.cos(e        ) *Math.                        sin (s),        Math.cos        (s)),dec        : Math .
                      asin   (                        Math.sin        (e)*Math                        .sin(s))        , L :s}}        function        e ( t ){
                      const o=                        (218.316        +/*it */                        13.176396       * t )*a;        const n=        (134.963
                      +/*rea*/                        13.064993       * t )*a;                        const s=        (93.272+        13.22935        * t )*a;
                      const e=                        (297.85+                12.190749*t)*a;const i=(                        357.529+        .98560028
                      * t )*a;                        const c=                o + ( 6.289*Math.sin(n)+                        1.274  *        Math.sin
                      (2*e-n)+                        .658   *                Math.sin(2*e)+.214*Math.                        sin(2*n)        - .186 *



                      Math.sin                        (i)-.114                * Math.sin(2*s))*a;const                r=5.128*                        Math.sin
                      ( s )*a;                        const h=                (23.439-36e-8*t)*a;const                M =Math.                        atan2  (
                      Math.sin                        (c)*Math                .cos(h)-Math.tan(r)*Math                .sin(h),                        Math.cos
                      ( c ) );                        const u=        Math   .                        asin   (        Math.sin                        (r)*Math
                      .cos(h)+                        Math.cos        (r)*Math                        .sin(h)*        Math.sin                        ( c ) );
                      return{                         ra:M,dec        :u,lon:c                        ,lat:r}}        function                        i({ra:t,
                      dec : o},n,s,e){                const i=        (/*l t*/                        280.46061837    +/*ime*/                        360.98564736629
                      *n)*a;const c=i+                e * a-t;        const r=                        s  * a ;        const h=                        Math   .
                      asin(Math.sin(r)                * Math .        sin (o)+                        Math.cos        (r)*Math                        .cos(o)*
                      Math.cos        ( c ) );        const M=        Math   .                        atan2 (-        Math.sin        (c)*Math        .cos(o),
                      Math.cos        (r)*Math        .sin(o)-        Math.sin                        (r)*Math        .cos(o)*        Math.cos        ( c ) );
                      return{         az:(M+2*        Math.PI)        %(2*Math                        .PI),el:        h   }  }        export          function
                      skyAt(a,                t=place()){const        o =n(a);                        const c=        s(o),r=e        (  o ) ;        const h=
                      i(c,o,t.                lat,t.lon),M=i(r        ,o,t.lat                        ,t.lon);        const u=        Math   .        acos   (
                      Math.cos                (r.lat)*Math.cos        (r.lon-c                        . L ) );        const A=        Math   .        atan2  (
                      1496e5 *                        Math.sin        (  u ) ,                        384400 -        1496e5 *        Math.cos        ( u ) );
                      return{                         sun : h,        moon :M,                        phase:A,        lit :(1+        Math.cos        ( A))/2,
                      where:t}                        }/*  m*/
