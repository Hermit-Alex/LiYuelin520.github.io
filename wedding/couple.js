// A single hand-in-hand pose shared by every view. Measurements are in studs, Y up, faces towards +Z.
function makeCouple(T, baked) {
  'use strict';
  const {sin,cos,abs,PI,exp,pow,sqrt,sign,max,min}=Math, tau=2*PI;
  const V=T.Vector3, vec=([x,y,z])=>new V(x,y,z);
  const clamp=x=>min(1,max(0,x));
  const round=(x,n)=>sign(x)*pow(abs(x),n);
  const bell=(x,center,width)=>exp(-(((x-center)/width)**2));
  const {group,oval,grid,spline,loft,sweep,thread,petal,mirror,combine,color}=sculptureTools(T,baked);
  const forms=group();
  const ivory=0xfffbf4, veil=0xf5f4ff, cream=0xffe6bd, pearl=0xfff3e0;
  const skin=0xffc39d, fair=0xffd2b3, rose=0xff8582;
  const navy=0x192841, lapel=0x283a58, trouser=0x19253e, shoe=0x211d25, merlot=0x72322c;
  const black=0x241c21, brown=0x572e22, honey=0xe4ac56;


  // Airbrushed cheeks, pearlescent highlights and a separate sculpted smile.
  function sculptFace(head,bride) {
    const frameGold=0xb6762c;
    const complexion=bride?fair:skin;
    const cheekColor=bride?0xff827d:0xf48070;
    const width=bride?1.135:1.163;
    function radii(y) {
      const r=pow(max(0,1-pow(abs(y/1.087),2.24)),.484);
      const jaw=1-(bride?.138:.085)*max(0,-y-.39);
      return [width*r*jaw*(1+.028*bell(y,-.39,.248)),1.012*r];
    }
    function relief(x,y) {
      x=abs(x);
      return .049*bell(x,.597,.354)*bell(y,-.355,.222)
        +.052*bell(x,0,.412)*bell(y,-.617,.25)
        +.052*bell(x,0,.106)*bell(y,-.269,.169)
        +.064*bell(x,0,.112)*bell(y,-.337,.072);
    }
    function front(x,y) {
      const [w,d]=radii(y);
      return d*pow(max(0,1-pow(abs(x)/w,2.17)),1/2.17)+relief(x,y);
    }
    grid(head,complexion,'skin',78,120,(t,u)=>{
      const a=tau*u,y=1.08699*sin((t-.5)*PI);
      const [w,d]=radii(y),x=round(sin(a),2/2.17)*w;
      let z=d*round(cos(a),2/2.17);
      const tint=color(complexion).clone();
      if(z>0) {
        z+=relief(x,y)*clamp(z*6);
        tint.lerp(color(cheekColor),.73*bell(abs(x),.674,.244)*bell(y,-.385,.139));
        tint.lerp(color(rose),.221*bell(x,0,.144)*bell(y,-.351,.083));
        tint.lerp(color(0xcc674a),.095*bell(abs(x),.439,.256)*bell(y,.022,.15));
      }
      tint.lerp(color(0xe49274),.15*bell(y,-1,.256));
      return [x,y,z,tint];
    });
    const onFace=(s,pts,offset=0)=>pts.map(([x,y,r,d=r])=>[s*x,y,front(x,y)+offset,r,d]);
    for(const s of [-1,1]){
      oval(head,complexion,s*1.101,-.221,0,.166,.239,.166,-s*.12,'skin');
      oval(head,0xf49b88,s*1.16,-.224,.128,.08,.121,.024,-s*.1,'skin');
      const brow=bride?
        [[.23,.16,.006],[.348,.199,.026],[.517,.228,.027],[.666,.201,.003]]:
        [[.214,.227,.008],[.313,.257,.039],[.523,.265,.044],[.693,.218,.004]];
      sweep(head,bride?0x6f4131:0x38232a,onFace(s,brow,.006));
      if(bride){
        const cx=s*.446,y=-.139,z=front(cx,y);
        const eye=group(head,cx,y,z-.008,.04*s,.32*s,.096);
        oval(eye,0x351c20,0,0,0,.135,.177,.05,0,'glass',36);
        oval(eye,0x804430,0,-.026,.016,.12,.148,.044,0,'glass',28);
        oval(eye,0x20141b,0,.013,.027,.099,.131,.043,0,'glass',28);
        oval(eye,0xffffff,-.044,.076,.072,.036,.04,.012,0,'shine');
        oval(eye,0xffe7b0,.054,-.066,.061,.016,.018,.009,0,'shine');
        sweep(head,0x321c23,onFace(s,[[.307,-.124,.001],[.35,-.035,.016],[.45,.022,.028],
          [.548,-.007,.03],[.611,-.036,.017],[.681,.025,.002]],.023));
        sweep(head,0x43232a,onFace(s,[[.545,-.036,.017],[.608,-.066,.014],[.672,-.039,.001]],.023));
        oval(head,honey,s*1.139,-.392,.186,.052,.052,.051,0,'gold');
        oval(head,pearl,s*1.135,-.505,.189,.074,.096,.075,0,'satin');
      }else{
        // The groom's slightly squinted eyes and brows follow the curve of his smile.
        sweep(head,0x352127,onFace(s,[[.254,-.182,.009],[.304,-.112,.029],[.423,-.063,.038],
          [.541,-.083,.036],[.617,-.145,.013],[.631,-.155,.003]],.01));
        const frame=group(head,s*.476,-.111,1.053,0,s*.289);
        const outline=Array.from({length:44},(_,i)=>{
          const a=tau*i/44;
          return [.405*round(cos(a),.765)*(1+.054*sin(a)),.31*round(sin(a),.777),0];
        });
        thread(frame,frameGold,.025,outline,'gold',true);
        oval(frame,frameGold,s*.405,.072,.001,.041,.035,.023,0,'gold');
        thread(head,frameGold,.022,mirror([[.857,-.045,.936],[1.017,-.034,.74],[1.142,-.068,.366],[1.178,-.087,.115]],s),'gold');
      }
    }
    if(!bride)thread(head,frameGold,.023,[[-.09,-.058,1.166],[0,-.027,1.178],[.09,-.058,1.166]],'gold');
    const mouthWidth=bride?.218:.285,sy=bride?-.461:-.469;
    const height=bride?.134:.172;
    function band(c,w,top,bottom,offset) {
      grid(head,c,'matte',6,32,(t,u)=>{
        const k=(2*u-1)*w,x=k*mouthWidth;
        const a=top(k),b=bottom(k);
        const y=sy+height*((1-t)*b+t*a);
        return [x,y,front(x,y)+offset];
      },false);
    }
    band(bride?0x9c3a3d:0x702c2a,1,k=>-.165*(1-k*k),k=>-1.075*(1-k*k),.009);
    band(0xfff7ed,.881,k=>-.25*(1-k*k),k=>-.25*(1-k*k)-.392*(1-(k/.881)**2),.016);
    band(0xf48174,.47,k=>-.792-.008*k*k,k=>-1+.746*k*k,.021);
    for(const s of [-1,1]){
      const x=s*mouthWidth*.972;
      oval(head,bride?0x9c3a3d:0x702c2a,x,sy-.006,front(x,sy)+.009,.015,.014,.012);
    }
  }

  function hairstyle(h,bride){
    const base=bride?0x45251e:0x201b20;
    // Wrap the crown around the cranium with a lower hairline behind the ears.
    grid(h,base,'hair',33,96,(t,u)=>{
      const a=u*tau,fr=cos(a),part=bride?0:.138;
      const edge=-.92+1.312*clamp(.52+fr*.91)+.338*max(fr,0);
      const latitude=Math.asin((edge-.144)/1.232);
      const theta=latitude+(PI/2-.0001-latitude)*t;
      const radius=cos(theta)*(1+.016*cos(15*a+.81*t)*sin(t*PI));
      let x=1.237*radius*sin(a);
      const separation=bell(x,part,.089)*clamp(fr*4);
      return [x,.144+1.232*sin(theta)-.045*separation,1.164*radius*fr-.082-.064*separation];
    });
    // The side locks are embedded into the cap so the part is visible from above.
    for(const s of [-1,1]){
      sweep(h,base,mirror([[.774,.831,.276,.223],[1.042,.512,.253,.199],
        [1.133,.126,.199,.101],[1.082,-.216,.344,.004]],s),'hair');
      for(let k=0;k<3;k++){
        const x=.469+.311*k,z=-1.06+.19*k;
        sweep(h,base,mirror([[x*.364,1.274,-.14,.094],[x*.862,.926,z*.704,.215,.198],
          [x,.289,z,.251,.192],[x*.99,-.129,z*.941,.199,.156],[x*.83,-.62,z*.694,.001]],s),'hair');
      }
      if(bride){
        const curl=(c,knots)=>sweep(h,c,mirror(knots,s),'hair',[0,0,1],18);
        curl(brown,[[.024,.958,.351,.059],[.275,1.032,.634,.267,.252],[.609,.823,.684,.312,.321],
          [.913,.576,.477,.328,.387],[1.069,.327,.066,.219,.253],[1.154,.077,-.296,.005]]);
        curl(0x5c3225,[[-.029,.877,.741,.021],[.244,.713,.915,.185,.162],
          [.527,.586,.891,.189,.164],[.858,.398,.693,.121,.123],[1.073,.108,.412,.014]]);
        curl(0x633828,[[.016,.922,.765,.006],[.257,.818,.981,.049,.061],
          [.622,.671,.966,.068,.056],[.914,.51,.718,.037],[1.102,.263,.442,.002]]);
        curl(0x522b1f,[[.848,.688,.611,.015],[1.012,.277,.407,.147,.125],
          [1.066,-.127,.437,.096],[.998,-.542,.502,.046],[1.041,-.799,.419,.001]]);
        curl(brown,[[.702,.78,-.441,.428],[.881,.244,-.542,.472,.513],
          [.985,-.524,-.494,.368,.545],[.915,-1.077,-.378,.366,.47],
          [1.091,-1.581,-.27,.26,.28],[1.017,s<0?-1.854:-2.023,-.382,.114],
          [.817,s<0?-1.979:-2.211,-.445,.003]]);
        curl(0x5a3023,[[1.05,.487,.03,.126],[1.181,.038,-.106,.159,.147],
          [1.18,-.572,-.015,.156],[1.027,-1.047,.092,.152,.139],[1.202,-1.56,.006,.115],
          [1.147,-1.858,-.071,.004]]);
        // A pair of folded white butterflies, with a tiny pearl spray.
        const comb=group(h,s*1.001,.627,.875,-s*.321,s*.65,-.24);
        for(const j of [-1,1]){
          const wing=group(comb,0,0,0,0,-j*.39);
          oval(wing,ivory,j*.113,.095,.002,.162,.088,.033,j*.755,'satin');
          oval(wing,veil,j*.098,-.048,.005,.107,.072,.028,-j*.446,'satin');
          thread(comb,cream,.009,[[0,.033,.066],[j*.028,.143,.101],[j*.064,.177,.119]],'gold');
          oval(comb,pearl,j*.064,.177,.119,.015);
        }
        oval(comb,pearl,0,.019,.077,.037,.095,.033,0,'satin');
        thread(comb,honey,.008,mirror([[.093,-.128,.057],[.223,-.194,.09],[.283,-.28,.018]],s),'gold');
        for(const [x,y,z,r] of [[.18,-.166,.082,.047],[.208,-.252,.065,.034],[.284,-.281,.027,.052],[.251,-.139,.064,.038]])
          oval(comb,ivory,s*x,y,z,r,r,r,0,'satin');
      }
    }
    if(bride){
      loft(h,base,[[-2.025,.064,.071,-.808],[-1.937,.84,.461,-.712],[-1.476,1.029,.604,-.684],[-.906,1.144,.59,-.651],
        [-.222,1.112,.687,-.522],[.774,.978,.66,-.296],[1.058,.22,.157,-.161]],'hair');
      for(let i=-3;i<=3;i++){
        const x=i*.302,z=-1.245+.045*i*i,l=-2.077+.057*i*i;
        sweep(h,i%2?brown:0x4e291f,[[.41*x,1.258,-.153,.065],[.785*x,.953,z*.581,.245],
          [x,.269,z*.89,.262,.23],[x-.088,-.54,z,.239,.191],
          [x+.066,-1.266,z-.028,.242,.183],[x-.036,l+.215,z+.087,.175,.148],[x+.133,l,z+.32,.003]],'hair');
      }
      // Her hair falls over one shoulder in the walking portrait.
      sweep(h,brown,[[-1.111,-.312,.121,.108],[-1.03,-.777,.222,.186],[-.784,-1.204,.505,.16],
        [-.575,-1.545,.552,.123],[-.59,-1.788,.505,.005]],'hair');
      sweep(h,0x67392a,[[-1.079,-.643,.399,.003],[-.896,-1.089,.536,.056],
        [-.586,-1.468,.638,.045],[-.59,-1.744,.522,.002]],'hair');
    }else{
      const lock=(c,knots)=>sweep(h,c,knots,'hair',[0,0,1],19);
      lock(black,[[.166,.952,.224,.089],[.034,1.146,.496,.226,.235],[-.38,1.121,.566,.312,.315],
        [-.806,.858,.478,.367,.427],[-1.041,.396,.282,.232,.33],[-1.102,.159,.052,.017]]);
      lock(0x2b2022,[[.142,.992,.547,.011],[.014,.811,.848,.188,.166],[-.367,.68,.875,.196,.182],
        [-.733,.548,.73,.131,.142],[-.967,.327,.545,.009]]);
      lock(0x332528,[[.104,1.021,.687,.012],[-.096,.915,.915,.114,.086],
        [-.484,.873,.886,.09,.105],[-.867,.655,.751,.092,.061],[-1.117,.384,.363,.001]]);
      lock(black,[[-.239,.79,.861,.013],[-.454,.638,.952,.113,.122],
        [-.63,.458,.881,.074,.059],[-.6,.324,.859,.018],[-.561,.297,.837,.001]]);
      lock(black,[[.074,.889,.334,.088],[.414,1.052,.486,.29,.283],
        [.812,.767,.467,.316,.38],[1.049,.471,.239,.237,.275],[1.104,.129,.028,.044]]);
      lock(0x2b1f23,[[.167,.927,.624,.021],[.334,.76,.83,.121,.124],
        [.601,.642,.806,.159,.16],[.82,.429,.674,.105],[1.02,.292,.458,.002]]);
      lock(0x35272a,[[.141,.983,.597,.008],[.373,.931,.819,.08,.073],
        [.687,.757,.837,.103,.072],[.934,.552,.683,.049],[1.119,.365,.321,.006]]);
      // Loose white petals, caught on the side part.
      for(const [x,y,z,rz,ry] of [[-.361,.81,1.086,.423,-.341],[.019,.964,1.032,-.246,.112],[.156,.892,1.015,-.898,.326]]){
        const flake=group(h,x,y,z,rz,ry,-.428);
        grid(flake,ivory,'satin',6,12,(v,u)=>{
          const a=(u-.5)*2,b=(v-.5)*2;
          return [a*(.127-.023*b*b),(.088-.021*a*a)*b,.029*a*a+.013*b*b+.014*a*b];
        },false);
      }
    }
  }

  // Bespoke short jacket, shirt, lapels and folded tie. Clothing edges follow
  // the curvature of the torso. The feet are offset as in the aisle photo.
  function suit(p){
    for(const s of [-1,1]){
      const leg=group(p,s*.336,0,s*.096,s*.027,s*.141);
      loft(leg,trouser,[[.163,.04,.071],[.208,.239,.249],[.317,.282,.311],[.432,.285,.317,.008],
        [.49,.274,.306],[.538,.279,.324],[.91,.282,.331],[1.046,.284,.348,.018],
        [1.302,.312,.32,-s*.087],[1.608,.332,.313,-s*.111],[1.81,.325,.309,-s*.112],[1.854,.026,.026]]);
      loft(leg,0x17121c,[[.001,.03,.04,.123],[.008,.286,.456,.124],[.046,.313,.483,.126],
        [.104,.311,.485,.131],[.135,.294,.449,.137],[.136,0,0,.14]],'matte');
      loft(leg,shoe,[[.084,.231,.366,.121],[.121,.31,.473,.127],[.223,.289,.456,.114],
        [.301,.249,.383,.067],[.321,.225,.337,.017],[.369,.212,.281,0],[.389,.071,.152]],'glass');
      thread(leg,0x473538,.01,[[-.223,.223,.36],[-.119,.283,.321],[0,.304,.312],[.119,.283,.321],[.223,.223,.36]]);
    }
    const body=[[1.471,0,0],[1.493,.659,.447],[1.537,.749,.492],[1.69,.775,.517],[2.184,.722,.496],
      [2.511,.718,.486],[3.029,.778,.486],[3.275,.777,.463],[3.39,.701,.428],[3.458,.434,.336],[3.522,.27,.253],[3.542,0,0]];
    const front=(x,y)=>{
      let i=1;
      while(i<body.length-1 && y>body[i][0])i++;
      const t=clamp((y-body[i-1][0])/(body[i][0]-body[i-1][0]));
      const [,w,d]=spline(body,(i-1+t)/(body.length-1));
      return d*sqrt(max(0,1-(x/max(w,.001))**2));
    };
    loft(p,navy,body,'matte',(x,y,z,a)=>{
      const bottom=.205*bell(x,0,.127)*clamp((1.94-y)/.424)*clamp(z*4);
      return [x,y+bottom,z];
    });
    function panel(c,profile,layer,type='matte') {
      // y, left, right, optional lift, bottom to top
      grid(p,c,type,24,15,(t,u)=>{
        const [y,a,b,lift]=spline(profile,t),x=a+(b-a)*u;
        return [x,y,front(x,y)+layer+lift+.014*sin(u*PI)];
      },false);
    }
    loft(p,ivory,[[3.356,.26,.281,.044],[3.471,.316,.309,.045],[3.551,.288,.282,.044],
      [3.568,.223,.203,.047]],'matte',null,32);
    panel(0xfffbf4,[[2.403,0,.002,0],[2.64,-.134,.134,0],[3.113,-.313,.313,.007],[3.376,-.345,.345,.03],[3.526,-.23,.23,.155]],.022);
    panel(merlot,[[2.362,0,.002,0],[2.706,-.132,.132,0],[3.179,-.075,.075,0],[3.216,-.059,.059,0]],.064,'satin');
    panel(merlot,[[3.157,-.066,.066,.002],[3.313,-.151,.151,.004],[3.396,-.12,.12,.023]],.083,'satin');
    for(const s of [-1,1]){
      const flipped=pts=>pts.map(([y,x1,x2,d])=>[y,s>0?x1:-x2,s>0?x2:-x1,d]);
      panel(lapel,flipped([[2.221,-.01,-.004,.001],[2.62,.089,.259,.009],
        [2.905,.19,.457,.021],[3.161,.267,.544,.015],[3.226,.293,.367,.013]]),.073,'satin');
      panel(0x273751,flipped([[3.16,.263,.351,.027],[3.202,.27,.497,.01],[3.247,.281,.583,.019],
        [3.436,.312,.423,.038],[3.466,.326,.336,.039]]),.084,'satin');
      // Keep the shirt points above the jacket, including at oblique angles.
      panel(0xfffcf8,flipped([[3.155,.227,.229,.012],[3.236,.145,.272,.018],[3.369,.046,.32,.027],
        [3.476,.123,.264,.073],[3.513,.216,.241,.101]]),.132);
      const flap=mirror([[.371,1.942,.461],[.519,1.951,.398],[.681,1.965,.246]],s);
      sweep(p,0x1c2c48,flap.map(([x,y,z])=>[x,y,z,.049,.024]));
    }
    thread(p,0x0f182a,.012,[[.009,1.68,.516],[.009,1.908,.521],[.009,2.177,.499]]);
    for(const y of [1.857,2.14]){
      oval(p,0x0a1526,0,y,.529,.061,.061,.032,0,'glass');
      oval(p,0x334059,-.014,y+.02,.559,.022,.014,.009);
    }
    // A miniature white boutonniere, matching the flowers along the aisle.
    const sprig=group(p,.481,2.906,.441,.258,.375);
    petal(sprig,0x517448,-.032,-.03,0,.057,.278,.316,.071,.16);
    petal(sprig,0x97ad65,.031,-.03,0,.061,.209,-.971,0,.15);
    thread(sprig,0x638451,.017,[[.004,-.161,0],[0,-.029,.01],[-.074,.14,.026]]);
    rosette(sprig,0,.043,.094,.114,ivory);
    oval(sprig,cream,-.086,.128,.083,.039);
  }
  function dressCouple(bride) {
    const side=bride?1:-1;
    const x=bride?1.464:-1.471;
    const torso=group(forms,x,0,0,0,-.055*side);
    const neck=bride?fair:skin;
    loft(torso,neck,[[3.084,.206,.194],[3.269,.248,.226,0,0],[3.542,.271,.26,.012,-.063*side],
      [3.878,.309,.319,.048,-.113*side],[3.914,.01]],'skin');
    if(bride)gown(torso);else suit(torso);
    arms(bride,x);
  }

  // Overlapping cupped petals form each little garden rose.
  function rosette(p,x,y,z,r,c) {
    const bud=group(p,x,y,z);
    bud.scale.setScalar(r);
    oval(bud,c,0,0,-.052,.679,.668,.492,0,'satin',12);
    for(let i=0;i<13;i++){
      const swirl=i*2.39996, k=i/13, radius=1.014-.854*k;
      const tint=color(c).clone().lerp(color(0xe3a85c),.26*k*k);
      grid(bud,tint,'bloom',5,9,(t,u)=>{
        const q=u*2-1;
        const a=swirl+q*(.981+k*.62)+.49*t;
        const d=radius*(.454+.548*t-.219*q*q*t+.125*q*t);
        const h=-.199+.526*k+.943*t-.328*t*q*q-.156*t*t*t*t;
        return [sin(a)*d,cos(a)*d,h];
      },false);
    }
  }
  function gown(p){
    // Rounded neckline and bare shoulders.
    loft(p,fair,[[2.351,.088],[2.413,.393,.357],[2.836,.566,.411],[3.053,.622,.398],
      [3.161,.63,.373],[3.242,.543,.331],[3.311,.381,.265,0,-.021],
      [3.39,.254,.228,0,-.044],[3.441,.093,.111,0,-.064]],'skin');
    const folds=(x,y,z,a)=>{
      const depth=clamp(1-y/2.166);
      const wave=a*14+.469*cos(a*3)+.274*y+.086*sin(5*a+y);
      const ripple=.064*cos(wave)+.026*cos(7*a+.24*y)-.013*cos(2*wave+.39);
      const radius=1+(.557+.469*depth)*ripple;
      return [x*radius+.065*depth,y+.032*depth*cos(7*a),
        z*radius-.216*depth-max(0,-cos(a))*.362*depth*depth];
    };
    loft(p,veil,[[.061,0],[.083,1.39,1.197],[.109,1.641,1.416],[.143,1.669,1.432],
      [.181,1.637,1.389],[.23,1.284,1.101],[.253,.055]],'satin',folds,144);
    loft(p,ivory,[[.133,.002],[.155,1.493,1.312],[.202,1.668,1.442],[.276,1.669,1.439],
      [.518,1.59,1.381],[.89,1.445,1.236],[1.281,1.257,1.038],[1.649,1.02,.828],
      [1.922,.776,.619],[2.123,.537,.413],[2.165,.37,.272],[2.167,.002]],'satin',folds,144);
    // A fine raised hem and dotted embroidery follow the individual skirt folds.
    const hem=[];
    for(let i=0;i<168;i++){
      const a=tau*i/168;
      hem.push(folds(1.649*sin(a),.327,1.428*cos(a),a));
      if(i%3===0){
        const point=folds(1.624*sin(a),.428+.019*Math.cos(a*14),1.406*cos(a),a);
        oval(p,pearl,...point,.024,.024,.024,0,'satin',8);
      }
    }
    thread(p,pearl,.014,hem,'satin',true,6);
    const line=a=>.082*Math.sin(3*a)**2+.038*sin(a)**2;
    loft(p,ivory,[[2,.391,.317],[2.12,.536,.426],[2.318,.494,.391],[2.51,.529,.418],
      [2.821,.628,.478],[2.936,.637,.474],[2.991,.625,.465],[3,.582,.412],[2.964,.036,.042]],
      'satin',(x,y,z,a)=>[x,y+(line(a)-.047)*clamp((y-2.624)*3.3),z]);
    for(let i=0;i<68;i++){
      const a=tau*i/68,r=i%2?.026:.035;
      oval(p,pearl,.629*sin(a),2.943+line(a),.464*cos(a),r,r,r,0,'satin',10);
    }
    // Satin sash gathered into a bow at the back.
    loft(p,0xffeccf,[[2.049,.363,.314],[2.081,.574,.454],[2.136,.562,.438],[2.201,.551,.43],[2.21,.293,.271]],'satin');
    for(const s of [-1,1]){
      const bow=group(p,0,2.148,-.475,0,-.152*s);
      oval(bow,ivory,s*.253,.039,-.024,.288,.167,.113,.244*s,'satin');
      oval(bow,pearl,s*.242,.041,-.134,.189,.064,.024,.253*s,'satin');
      sweep(p,ivory,mirror([[.05,2.122,-.538,.081,.03],[.155,1.939,-.68,.103,.027],
        [.258,1.659,-.909,.134,.03],[.319,1.413,-1.139,.124,.017],
        [.38,1.354,-1.121,.004,.005]],s),'satin');
    }
    oval(p,pearl,0,2.146,-.618,.138,.126,.087,0,'satin');
    for(let i=-9;i<=9;i++){
      const a=i*.127;
      oval(p,pearl,.467*sin(a),3.166+.119*(1-cos(a)),.377*cos(a),.025,.025,.025,0,'satin');
    }
    oval(p,honey,0,3.122,.399,.032,.034,.019,0,'gold');
    oval(p,ivory,0,3.08,.424,.041,.055,.037,0,'satin');
    for(let i=0;i<9;i++){
      const a=i*2.39996;
      oval(p,ivory,.324+.071*sin(a),2.142+.073*cos(a),.369,.046,.049,.029,0,'satin');
    }
    oval(p,honey,.324,2.14,.398,.041,.041,.037,0,'gold');
  }

  function bouquet() {
    const posy=group(forms,1.961,1.951,.922,-.198,.057,.552);
    for(let i=0;i<11;i++){
      const a=i*2.39996;
      const d=i/11;
      thread(posy,0x758353,.027,[[.122*sin(a),-.415,.113*cos(a)],[.077*sin(a),.079,.077*cos(a)],
        [.41*d*sin(a),.541,.423*d*cos(a)]]);
      const foliage=group(posy,0,.156,0,0,a,0);
      petal(foliage,i%2?0x305840:0x678d5c,.014,.056,.068,.121,.72,.263,0,.917);
      const leaf=group(foliage,0,.132,.107,0,.24,.905);
      oval(leaf,0x709264,0,.434,.044,.112,.227,.035,.256,'matte');
    }
    for(let i=0;i<7;i++) {
      const a=i*tau/7;
      const bud=group(posy,.389*sin(a),.561+.042*sin(3*a),.389*cos(a),0,a,-.688);
      rosette(bud,0,0,0,.216+.023*sin(4*a),i===1||i===5?0xffdc80:ivory);
      if(i%2){
        for(let j=0;j<3;j++){
          const drop=[.195+.043*j,.043*j,.029+j*.061];
          thread(bud,0x7c9754,.011,[[.048,-.159,-.113],[.173,-.039,-.002],drop],'matte',false,5);
          oval(bud,ivory,...drop,.046,.043,.045,0,'satin',8);
        }
      }
    }
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      const bud=group(posy,.155*sin(a),.728,.154*cos(a),0,a,-1.265);
      rosette(bud,0,0,0,.196,i?ivory:cream);
    }
    oval(posy,ivory,0,.065,0,.131,.162,.139,0,'satin');
    for(const s of [-1,1]){
      oval(posy,ivory,.107*s,.094,.139,.146,.077,.066,s*.302,'satin');
      sweep(posy,pearl,mirror([[.016,.076,.173,.058,.014],[.087,-.169,.234,.052,.018],
        [.165,-.371,.278,.071,.021],[.158,-.432,.299,.034,.011]],s),'satin');
    }
  }

  function arms(bride,x) {
    const s=bride?1:-1,outer=bride?fair:navy,hand=bride?ivory:skin,finish=bride?'skin':'matte';
    const sweepSide=(parent,c,pts,material)=>sweep(parent,c,mirror(pts,s),material,[0,0,1],18);
    function linkedHands(grp) {
      const y=2.578,z=.756;
      const elbow=[.427,2.373,.495];
      const reach=bride?.153:.213,shoulder=bride?.181:.256;
      const left=[abs(x)-.551,3.095,bride?.261:.038];
      const wrist=[.224,y-.061,z-.092];
      const mid=[.312,2.407,.617];
      const sleeve=[...mid,bride?.169:.198];
      sweepSide(grp,outer,[
        [left[0]+.178,3.138,left[2],.081],
        [...left,shoulder],
        [left[0]-.137,2.914,bride?.378:.186,shoulder],
        [elbow[0]+.087,elbow[1]+.137,elbow[2]-.047,reach],[...elbow,reach],[...mid,.083]
      ],finish);
      if(bride) {
        const cuff=[elbow[0]+.073,elbow[1]+.108,elbow[2]-.041,.177];
        sweepSide(grp,ivory,[cuff,[...elbow,.178],sleeve,[...wrist,.134],[.132,y,z,.116]],'satin');
        for(let j=0;j<10;j++){
          const a=j*tau/10;
          oval(grp,pearl,cuff[0]+.134*sin(a),cuff[1]-.016-.077*cos(a)+.055*sin(a),cuff[2]+.145*cos(a),.034);
        }
      } else {
        const dir=vec(wrist).sub(vec(mid)).normalize(),point=vec(wrist);
        const from=point.clone().addScaledVector(dir,-.184),to=point.clone().addScaledVector(dir,.048);
        sweepSide(grp,navy,[[...elbow,reach-.006],[...mid,.201],[...point.clone().addScaledVector(dir,-.064).toArray(),.196],[...point.clone().addScaledVector(dir,-.034).toArray(),.152]]);
        sweepSide(grp,ivory,[[...from.toArray(),.135],[...point.toArray(),.161],[...to.toArray(),.163]]);
      }
      // Palms, closed fingers and two thumbs wrap around a single shared grip.
      const hold=group(grp,.104*s,y,z+(bride?.053:-.043),s*.4);
      oval(hold,hand,0,0,0,.161,.192,.154,0,bride?'satin':'skin');
      if(!bride){
        for(let j=0;j<3;j++)oval(hold,skin,.174,.067-j*.087,.065,.119,.061,.08,-.103,'skin');
        oval(hold,skin,.098,.139,.099,.129,.066,.072,.139,'skin');
      } else {
        oval(hold,ivory,-.057,.074,.099,.071,.122,.073,-.726,'satin');
      }
    }
    linkedHands(forms);

    if(bride){
      // One arm folds around the bouquet.
      sweep(forms,fair,[[1.82,3.128,.01,.066],[2.015,3.102,.167,.172],[2.183,2.93,.331,.174],
        [2.345,2.531,.471,.142],[2.381,2.321,.509,.142],[2.324,2.168,.633,.133]],'skin');
      sweep(forms,ivory,[[2.388,2.349,.501,.174],[2.339,2.193,.62,.175],[2.232,2.053,.754,.159],
        [2.084,1.946,.887,.129],[1.982,1.915,.974,.101]],'satin');
      for(let j=0;j<11;j++){
        const a=tau*j/11;
        oval(forms,pearl,2.381+.158*sin(a),2.338+.097*cos(a),.518+.125*cos(a),.038);
      }
      oval(forms,ivory,2.023,1.948,1.007,.18,.18,.134,.332,'satin');
      for(let j=0;j<3;j++)oval(forms,ivory,1.928,1.965-j*.066,1.061,.105,.055,.079,.229,'satin');
      bouquet();
    }else{
      // Resting the free hand by his jacket pocket.
      sweep(forms,navy,[[-1.853,3.224,0,.137],[-2.132,3.178,.04,.246],[-2.289,2.986,.067,.263],
        [-2.411,2.627,.122,.233],[-2.479,2.377,.176,.218],[-2.401,2.227,.287,.218],
        [-2.228,2.044,.421,.208],[-2.123,1.986,.459,.196]]);
      sweep(forms,ivory,[[-2.242,2.064,.412,.156],[-2.136,1.998,.456,.172],[-2.071,1.951,.469,.158]]);
      oval(forms,skin,-2.011,1.923,.448,.162,.141,.14,.71,'skin');
      oval(forms,skin,-1.945,1.964,.542,.077,.128,.064,-.91,'skin');
      for(const delta of [0,.106])oval(forms,lapel,-2.365-delta,2.194+delta,.555-delta*.692,.033);
    }
  }
  for(const bride of [false,true]){
    const head=group(forms,bride?1.253:-1.298,bride?4.428:4.691,.11,bride?.117:-.136,bride?-.115:.106,-.067);
    head.scale.setScalar(bride?.964:1);
    sculptFace(head,bride);
    hairstyle(head,bride);
    dressCouple(bride);
  }
  return combine(forms,'couple');
}
