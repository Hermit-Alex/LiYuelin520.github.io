// Miniature portraits for the three rows on the lawn.
// Every guest uses the same finishes as the couple, with simpler surfaces.
function makeGuests(T,baked) {
  'use strict';
  const {sin,cos,sqrt,PI,abs,min,max,exp}=Math,tau=2*PI;
  const {group,oval,grid,loft,sweep,thread,mirror,combine,color}=sculptureTools(T,baked,true);
  const guests=new T.Group(),platforms=[],V=T.Vector3;
  const white=0xfff9ef,gilt=0xd99949,ink=0x302026;
  const cream=0xffe2c4,bordeaux=0x91263e,midnight=0x202536;
  const skinTones=[0xffc49f,0xf8b890,0xffd0b1,0xf6b18d,0xffcaab,0xf3b294];
  const hairTones=[0x291f24,0x251e25,0x4b3029,0x392123,0x372729,0x231f28,0x4b342f];
  const blend=(c,d,t)=>color(c).clone().lerp(color(d),t);
  const bell=(x,c,w)=>exp(-(((x-c)/w)**2));
  function portrait(face,skin,hair,type,feminine,kid,glasses,expression) {
    const open=expression!==0;
    const depth=.803,rx=feminine?.883:.91,ry=.866;
    function profile(y) {
      const r=sqrt(max(0,1-(y/ry)**2));
      return [rx*r*(1+.045*bell(y,-.315,.236)),depth*r];
    }
    function relief(x,y) {
      return .045*bell(abs(x),.532,.236)*bell(y,-.281,.181)
        +.065*bell(x,0,.094)*bell(y,-.244,.087)+.045*bell(x,0,.28)*bell(y,-.46,.211);
    }
    function front(x,y) {
      const [w,d]=profile(y);
      return d*sqrt(max(0,1-(x/w)**2))+relief(x,y);
    }
    grid(face,skin,'skin',23,36,(t,u)=>{
      const a=u*tau,y=.86599*sin((t-.5)*PI);
      const [w,d]=profile(y),x=w*sin(a),z=d*cos(a);
      const rouge=z>0?.74*bell(abs(x),.53,.188)*bell(y,-.28,.113):0;
      return [x,y,z+(z>0?relief(x,y)*min(1,z*4):0),blend(skin,0xff8073,rouge)];
    });
    const onFace=(s,p,h=.012)=>p.map(([x,y,r])=>[s*x,y,front(x,y)+h,r]);
    const rim=type%3===1?0x7c4a2c:0x41282b;
    for(const s of [-1,1]) {
      oval(face,skin,s*.859,-.146,0,.128,.18,.124,0,'skin',10);
      if(feminine&&!kid)oval(face,white,s*.854,-.305,.292,.053,.071,.059,0,'satin');
      const y=-.096,x=s*.345;
      if(open) {
        const eye=group(face,x,y,front(x,y),.027*s,s*.339);
        oval(eye,0x321e21,0,0,0,.089,.123,.042,0,'glass',12);
        oval(eye,white,-.026,.046,.045,.024,.026,.008,0,'shine');
        if(feminine)sweep(face,ink,onFace(s,[[.27,-.033,.004],[.342,.024,.019],
          [.401,.013,.022],[.485,.041,.002]]));
      }else{
        sweep(face,ink,onFace(s,[[.223,-.131,.004],[.263,-.073,.021],
          [.346,-.045,.029],[.417,-.075,.025],[.468,-.138,.005]]));
      }
      sweep(face,hair,onFace(s,[[.19,.143,.004],[.258,.173,.022],
        [.398,.187,feminine?.021:.032],[.526,.153,.003]]));
      if(glasses) {
        const frame=group(face,s*.358,-.066,.824,0,.298*s);
        const loop=Array.from({length:22},(_,i)=>{
          const a=tau*i/22;
          return [.295*cos(a),.232*sin(a),0];
        });
        thread(frame,rim,.021,loop,'matte',true);
        thread(face,rim,.019,mirror([[.628,-.022,.742],[.789,-.036,.526],[.888,-.051,.105]],s));
      }
    }
    if(glasses)thread(face,rim,.02,[[-.093,-.039,.906],[0,-.013,.917],[.093,-.039,.906]]);
    const width=expression===2?.165:.186;
    function smile(c,start,end,half,layer) {
      grid(face,c,'matte',2,14,(t,u)=>{
        const q=(2*u-1)*half,x=width*q;
        const y=-.35-.04*(1-q*q)-(start+(end-start)*(1-t))*(1-(q/half)**2);
        return [x,y,front(x,y)+layer];
      },false);
    }
    smile(0x81362f,0,expression===2?.031:.116,1,.013);
    if(expression!==2)smile(0xfffcf5,.012,.058,.829,.022);
    // Hairlines wrap behind the ears. A side-part, fringe, bun, bob or
    // loose curls distinguish the figures even at the wide photo scale.
    const part=type%3===0?-.241:type%3===1?.125:-.018;
    grid(face,hair,'hair',14,26,(t,u)=>{
      const a=tau*u,fr=cos(a);
      const base=-.84+1.38*min(1,max(0,.435+.872*fr));
      const start=Math.asin((base-.119)/.96);
      const ang=start+(PI/2-.0001-start)*t;
      const radius=cos(ang)*(1+.021*cos(13*a+2*t)*sin(t*PI));
      return [radius*sin(a)*.97,.119+.96*sin(ang),radius*fr*.924-.076];
    });
    for(const s of [-1,1]){
      const lock=(knots,c=hair)=>sweep(face,c,mirror(knots,s),'hair');
      const off=part*s;
      lock([[off,.813,.394,.059],[off+.213,.763,.588,.212,.185],
        [.512+off*.475,.623,.609,.225,.202],[.728,.399,.49,.178,.177],
        [.879,.122,.203,.031]]);
      if(type%3===1 || s===1){
        lock([[off,.787,.471,.018],[off+.201,.638,.721,.094,.082],
          [.517+off*.42,.519,.677,.103,.093],[.81,.203,.442,.008]],blend(hair,0x9c6847,.053));
      }
      if(feminine){
        const length=type%4===0?.748:type%4===1?1.142:1.563;
        lock([[.551,.616,-.103,.091],[.756,.373,-.148,.181,.259],
          [.808,.052,-.085,.211,.354],[.816,-.446,-.196,.227,.357],
          [.738,-length*.882,-.374,.217,.332],[.653,-length,-.319,.059,.065],
          [.633,-length-.013,-.309,.003]]);
        if(type%2===0)lock([[.752,.493,.364,.039],[.846,.139,.346,.115],
          [.799,-.236,.387,.068],[.852,-.536,.271,.004]]);
      }else{
        lock([[.747,.52,.071,.109],[.86,.255,.16,.119],[.854,-.102,.192,.024]]);
      }
    }
    if(feminine){
      if(type%4===0 || kid) {
        for(const s of kid?[-1,1]:[1]){
          oval(face,hair,s*(kid?.69:.244),kid?.668:.902,-.48,.36,.332,.341,0,'hair',14);
          oval(face,kid?0xff9e9c:cream,s*(kid?.823:.412),kid?.594:.894,-.19,.094,.069,.05,.21,'satin');
        }
      }else{
        oval(face,hair,0,-.445,-.545,.929,type%4===1?.871:1.16,.473,0,'hair',22);
      }
    }else if(type%3===2) {
      for(let i=0;i<4;i++)oval(face,hair,-.475+.25*i,.729+.093*sin(i),.379,.254,.23,.212,.19,'hair',10);
    }
  }

  function hand(parent,skin,s,point,direction,gesture,twist) {
    const palm=group(parent,...point);
    const [dx,dy,dz]=direction.toArray();
    const wave=gesture==='high'||gesture==='wave'||gesture==='hello';
    const down=gesture==='rest'||gesture==='skirt'||gesture==='pocket';
    const grip=gesture==='flowers'||gesture==='sprig';
    const tilt=wave?twist:down?-.08*s:0;
    // The palm grows out of the wrist along the forearm. Turn the palm
    // toward the lens for a wave, toward the body for resting hands.
    palm.rotation.set(Math.asin(dz)*.63,(wave?.06:grip?.18:down?1.15:.581)*s,
      -Math.atan2(dx,dy)+tilt,'ZXY');
    loft(palm,skin,[[-.092,.046,.051],[-.055,.1,.087],[.011,.109,.096],
      [.125,.167,.103],[.209,.167,.097],[.251,.129,.068],[.267,.031,.024]],'skin',null,10);
    const curl=wave?.044:grip?.172:down?.131:.094;
    for(let j=0;j<4;j++){
      const x=s*(j-1.5)*.078;
      const len=wave?[.207,.243,.222,.178][j]:grip?.097:.147;
      const end=x*(wave?1.504:.912);
      sweep(palm,skin,[[x,.155,.012,.034],[x,.215,.014,.051],
        [end,.203+len*.77,curl*.446,.048],[end,.213+len,curl*.699,.037],
        [end,.232+len,curl*.757,.006]],'skin',[0,0,1],6,7);
    }
    sweep(palm,skin,mirror([[-.072,.054,.018,.036],[-.127,.099,.047,.073],
      [wave?-.205:-.166,.149,.084,.057],[wave?-.247:-.13,.196,.109,.047],
      [wave?-.265:-.096,.219,.116,.006]],s),'skin',[0,0,1],7,9);
  }
  function posy(parent,x,y,z,s,high,type) {
    const p=group(parent,x,y,z+.089,s*(high?-.335:.247),.11*s,.145);
    const green=0x426849;
    for(const side of [-1,1]){
      thread(p,green,.022,[[.048*side,-.31,0],[.03*side,0,.01],[.169*side,.453,.016]]);
      oval(p,0x699653,.182*side,.341,.044,.067,.214,.042,-side*.663,'matte',8);
      oval(p,green,.266*side,.418,.01,.071,.228,.048,-side*.898,'matte',8);
      oval(p,cream,.095*side,.08,.097,.103,.058,.044,.371*side,'satin');
    }
    for(let i=0;i<3;i++) {
      const c=i===1?(type%3?0xffcf66:0xff9391):white;
      const flower=group(p,(i-1)*.207,i===1?.645:.494,.04,.21*i,.41*(i-1));
      for(let j=0;j<5;j++){
        const a=tau*j/5;
        oval(flower,c,.084*sin(a),.084*cos(a),0,.088,.111,.07,-a,'satin',7);
      }
      oval(flower,0xffcf64,0,0,.057,.062,.06,.054);
    }
  }
  function sleeve(parent,skin,c,s,gesture,outfit,variant) {
    const suit=outfit==='suit',dress=outfit==='dress'||outfit==='long';
    const bare=dress&&outfit==='long'&&variant%3===1;
    const short=!suit && (bare||dress||variant%3===2);
    const size=bare?.148:suit?.207:dress?.176:.189;
    const lift=gesture==='high'||gesture==='sprig';
    const resting=gesture==='skirt'||gesture==='rest';
    const delta=.054*sin(variant*7.137+s);
    // Elbow, wrist. Coordinates are authored on the right, then mirrored.
    const landmarks={
      high:  [[.987,3.621,.403],[1.036+delta,4.486,.515]],
      wave:  [[.976,3.112,.36],[1.052+delta,3.88,.655]],
      hello: [[.902,2.394,.425],[.858+delta,3.069,.874]],
      sprig: [[.912,3.346,.37],[1.028,4.152,.611]],
      flowers:[[.801,2.163,.245],[.29,2.018,.54]],
      fold:  [[.756,2.12,.166],[.259,1.919+s*.061,.515]],
      clap:  [[.741,2.32,.314],[.312,2.558+s*.039,.702]],
      pocket:[[.81,2.143,.107],[.503,1.769,.403]],
      rest:  [[.772,2.092,.026],[.669+delta,1.554,.21]],
      skirt: [[.754,2.117,.019],[.697,1.598,.356]]
    };
    const [joint,wrist]=landmarks[gesture];
    const a=new V(.5,lift?2.835:2.711,.025),b=new V(...joint),cuff=new V(...wrist);
    const upper=b.clone().sub(a).normalize(),lower=cuff.clone().sub(b).normalize();
    const along=(p,dir,d,r)=>[...p.clone().addScaledVector(dir,d).toArray(),r];
    const inside=lift?2.697:2.746;
    const shoulder=[[.341,inside,0,.079],[.49,a.y,.026,size*.969],
      along(a,upper,.161,size*1.035)];
    const before=along(b,upper,-.224,size*.916),after=along(b,lower,.218,size*.903);
    // Round the elbow around the joint instead of forcing a sharp turn at it.
    const bend=b.clone().addScaledVector(upper,-.066).addScaledVector(lower,.066);
    const elbow=[...bend.toArray(),size*.929];
    const shift=suit?.064:.012;
    function sleeveForm(tint,coords,finish='matte',steps=17) {
      sweep(parent,tint,mirror(coords,s),finish,[0,0,1],10,steps);
    }
    if(short) {
      // Arms under a cap sleeve are a single skin surface through the bend.
      const start=bare?shoulder:[along(a,upper,.144,.109),along(a,upper,.223,.146)];
      sleeveForm(skin,[...start,[...before.slice(0,3),.131],[...bend.toArray(),.134],
        [...after.slice(0,3),.135],along(cuff,lower,-.112,.107),along(cuff,lower,.043,.09)],'skin');
      if(!bare){
        sleeveForm(c,[[.364,inside,.015,.061],along(a,upper,-.048,size*.801),
          along(a,upper,.043,size*.985),along(a,upper,.157,size*1.072),
          along(a,upper,.29,size*1.057),along(a,upper,.353,size*.993),
          along(a,upper,.365,.091)],dress?'satin':'matte',15);
      }
    }else{
      sleeveForm(c,[...shoulder,before,elbow,after,along(cuff,lower,resting?-.174:-.139-shift,size*.854),
        along(cuff,lower,-.044-shift,size*.832),along(cuff,lower,-.013-shift,size*.795),
        along(cuff,lower,-shift,.072)],dress?'satin':'matte',23);
      const trim=suit?white:blend(c,white,.076);
      sleeveForm(trim,[along(cuff,lower,-.105-shift,.106),along(cuff,lower,-.073-shift,.136),
        along(cuff,lower,.005,.133),along(cuff,lower,.014,.082)],'matte',8);
    }
    const dir=new V(s*lower.x,lower.y,lower.z).normalize();
    const location=[s*wrist[0],wrist[1],wrist[2]];
    hand(parent,skin,s,location,dir,gesture,delta*4-.136*s);
    if(gesture==='flowers'||gesture==='sprig'){
      const stem=new V(...location).addScaledVector(dir,.174);
      posy(parent,stem.x,stem.y,stem.z,s,lift,variant);
    }
  }

  function clothing(p,skin,c,outfit,variant,feminine) {
    const suit=outfit==='suit',bare=outfit==='long'&&variant%3===1;
    const pants=[0x242331,0x303749,0x705647,0x394458,0x333642,0x56434a][variant%6];
    if(!feminine) {
      for(const s of [-1,1]){
        const leg=group(p,s*.245,0,.024*s,.015*s,.079*s);
        loft(leg,suit?c:pants,[[.138,.173,.16],[.209,.226,.252],[.331,.22,.246],
          [.969,.233,.263],[1.531,.265,.294],[1.664,.226,.207]],'matte',null,12);
        loft(leg,0x2c2428,[[.001,.067,.111,.079],[.036,.238,.373,.093],
          [.133,.242,.39,.117],[.219,.226,.336,.067],[.275,.171,.226,.03],[.292,.044,.076]],'glass',null,12);
      }
    }else{
      const r=variant%3===1?.898:.77;
      const fluting=(x,y,z,a)=>{
        const f=1+.046*cos(10*a+.296*y)*max(0,1-y/2);
        return [x*f,y,z*f];
      };
      for(const s of [-1,1])oval(p,0x765643,s*.222,.101,.117,.18,.104,.33,.013,'glass',10);
      grid(p,c,'satin',12,32,(t,u)=>{
        const a=tau*u,y=.089+1.866*t,radius=.431+(r-.431)*((1-t)**.859);
        return fluting(radius*sin(a),y,radius*.851*cos(a),a);
      });
      loft(p,blend(c,0xffffda,.27),[[1.771,.412,.362],[1.809,.487,.404],
        [1.891,.487,.39],[1.915,.402,.331]],'satin');
    }
    oval(p,skin,0,2.957,.006,.235,.321,.231,0,'skin',12);
    const body=feminine?[[1.831,.398,.331],[1.94,.441,.359],[2.2,.483,.375],
      [2.467,.555,.416],[2.717,.545,.38],[2.851,.474,.319],[2.941,.231,.201],[2.951,.04,.04]]:
      [[1.301,.047,.066],[1.327,.536,.366],[1.432,.578,.409],[2.068,.552,.417],
        [2.537,.623,.422],[2.753,.608,.396],[2.866,.518,.338],[2.957,.247,.236],[2.961,.049,.059]];
    if(bare){
      loft(p,skin,[[2.348,.336,.259],[2.57,.492,.366],[2.756,.536,.344],
        [2.822,.49,.307],[2.938,.214,.196],[2.947,.066,.092]],'skin');
      loft(p,c,[...body.slice(0,3),[2.486,.548,.418],[2.593,.563,.416],
        [2.614,.542,.408],[2.615,.375,.269]],'satin',(x,y,z,a)=>
          [x,y+.054*min(1,max(0,(y-2.4)*6))*sin(2*a)**2,z]);
    }else loft(p,c,body,feminine?'satin':'matte');
    if(suit){
      grid(p,white,'matte',8,6,(t,u)=>{
        const x=(2*u-1)*(.025+.248*t);
        return [x,2.095+.82*t,.443-.045*t*t-.413*x*x];
      },false);
      const tie=variant%2?0x84333d:0x344c65;
      if(variant%4===1){
        for(const s of [-1,1])oval(p,tie,.103*s,2.718,.452,.113,.087,.044,.155*s,'satin');
      }else{
        sweep(p,tie,[[0,2.099,.459,.023,.018],[0,2.371,.451,.083,.036],
          [0,2.694,.398,.067,.026],[0,2.805,.393,.109,.024]],'satin');
      }
      for(const s of [-1,1]){
        sweep(p,blend(c,0x68738e,.19),mirror([[.01,2.023,.416,.008],[.178,2.418,.422,.072,.025],
          [.331,2.735,.335,.089,.042],[.259,2.881,.301,.057,.034]],s),'satin');
      }
      for(const y of [1.711,1.96])oval(p,ink,0,y,.418,.046,.046,.027,0,'glass');
    }else if(feminine){
      for(let i=-4;i<=4;i++){
        const a=.237*i;
        oval(p,white,.399*sin(a),2.713+.184*(1-cos(a)),(bare?.363:.385)*cos(a),.036,.036,.036,0,'satin',6);
      }
      oval(p,gilt,0,2.667,bare?.383:.424,.039,.041,.027,0,'gold');
      if(variant%2===0)for(const s of [-1,1])
        oval(p,blend(c,cream,.34),.235+s*.105,1.846,.366,.136,.077,.044,s*.365,'satin');
    }else{
      const trim=blend(c,0x8b899d,.109);
      for(const s of [-1,1])
        sweep(p,trim,mirror([[.095,2.945,.266,.038,.021],[.208,2.886,.361,.091,.033],
          [.157,2.755,.407,.093,.027],[.093,2.664,.411,.003,.003]],s),'matte');
      for(let i=0;i<3;i++)oval(p,0xe1cfba,0,2.06+i*.232,.417,.031,.031,.024,0,'satin');
      if(variant%4===0){
        for(let i=0;i<4;i++){
          const y=1.587+.216*i;
          thread(p,cream,.021,[[-.503,y,.192],[-.297,y,.358],[0,y,.421],[.288,y,.36],[.504,y,.191]]);
        }
      }
    }
  }

  const positions=[];
  function guest(x,y,z,scale,style,c,pose,id) {
    const child=style==='boy'||style==='girl';
    const feminine=style==='long'||style==='dress'||style==='girl';
    const skin=skinTones[(id*5+(feminine?2:0))%skinTones.length];
    const hair=[0,1,21,24,37].includes(id)?0x52403a:hairTones[(id*5+7)%hairTones.length];
    const body=group();
    const tilt=.123*sin(id*2.37+.7);
    const face=group(body,.035*sin(id*7),3.818,0,tilt,.132*cos(id*1.61),-.089+.045*sin(id));
    if(child)face.scale.setScalar(1.113);
    const glasses=[3,5,11,15,19,23,26,28,32,36,40,43,47].includes(id);
    portrait(face,skin,hair,id,feminine,child,glasses,id===9?1:(id+Math.floor(id/4))%3);
    clothing(body,skin,c,style,id,feminine);
    const primary=pose.startsWith('-')?-1:1;
    const action=pose.replace('-','');
    for(const s of [-1,1]){
      let side=feminine?'skirt':id%3===1?'pocket':'rest';
      if(s===primary||action==='fold'||action==='clap')side=action;
      else if(action==='flowers')side='fold';
      else if(action==='pocket')side='rest';
      sleeve(body,skin,c,s,side,style,id);
    }
    const mesh=combine(body,'guest'+id);
    mesh.position.set(x,.394+y,z);
    mesh.rotation.y=-x*.012+.098*sin(id*5.517);
    mesh.scale.setScalar(scale);
    guests.add(mesh);
    if(y)platforms.push([x,y,z]);
    positions.push({x,y:.394+y+scale*2.67,z,scale});
  }
  // Reading from the couple outwards, keep the family's dark suits,
  // wine-red dresses, champagne bridesmaids, and children in the front.
  const rows=[
    [
      [['suit',midnight,'-wave'],['dress',bordeaux,'-flowers'],['long',0xffecdf,'fold'],
        ['shirt',0x394e6b,'hello'],['shirt',0xe2322c,'-high'],['shirt',0x273749,'-hello'],
        ['long',0xc68773,'clap'],['dress',0x553741,'-hello'],['shirt',0x262839,'-wave']],
      [['dress',bordeaux,'wave'],['shirt',0x212533,'pocket'],['long',cream,'flowers'],
        ['long',0xffdecd,'clap'],['dress',cream,'hello'],['shirt',0x577a9b,'pocket'],
        ['shirt',0x719cc7,'-hello'],['long',0x7a3a44,'-flowers'],['shirt',0x33516a,'high']]
    ],
    [
      [['suit',0x394153,'-hello'],['long',0xe4a28a,'-high'],['suit',0x31354a,'-hello'],
        ['suit',0x25395b,'-sprig'],['long',0xf0d4b8,'-wave'],['suit',midnight,'-high'],
        ['long',0x9e4e67,'flowers'],['suit',midnight,'-wave'],['shirt',0x506371,'-high']],
      [['suit',midnight,'wave'],['long',0xecbb9e,'sprig'],['suit',0x384559,'hello'],
        ['suit',0x202a44,'high'],['long',cream,'-hello'],['suit',midnight,'wave'],
        ['shirt',0x4b6a81,'-high'],['dress',0xe1b2ab,'sprig'],['suit',0x393142,'wave']]
    ],
    [
      [['shirt',0x51647d,'-high'],['long',0xffd5bf,'sprig'],['shirt',0x7c9eba,'wave'],
        ['dress',0xf7e6c9,'-high'],['shirt',0x343247,'high']],
      [['shirt',0x9ba9bd,'wave'],['dress',0xf4e1cd,'high'],['suit',0x192942,'-sprig'],
        ['long',0xcc917c,'high'],['shirt',0x7890a7,'-wave']]
    ]
  ];
  let id=0;
  rows.forEach((sides,row)=>sides.forEach((list,j)=>{
    const s=j?1:-1;
    list.forEach(([style,c,pose],i)=>{
      const x=[4.39+i*2.339,3.64+i*2.376,5.227+i*4.623][row];
      const z=[-10.525+.028*i*i,-14.62+.022*i*i,-17.916][row]+.118*cos(3.37*id);
      const height=[0,1.26,2.79][row];
      const scale=[.972,1.062,1.088][row]+.056*sin(id*9.72+.66);
      guest(s*x,height,z,scale,style,c,pose,id++);
    });
  }));
  guest(-15.612,0,-6.165,.652,'girl',0xe898ac,'-wave',id++);
  guest(15.573,0,-6.157,.668,'boy',0xefb640,'hello',id++);
  const risers=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x60844a}),platforms.length);
  platforms.forEach(([x,h,z],i)=>{
    risers.setMatrixAt(i,new T.Matrix4().makeScale(2.347,h+.13,1.962).setPosition(x,.329+h/2,z));
  });
  risers.castShadow=risers.receiveShadow=true;
  guests.add(risers);
  guests.userData.positions=positions;
  return guests;
}
