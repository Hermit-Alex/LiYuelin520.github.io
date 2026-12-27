// Batch the outdoor furnishings, chairs, flower beds and iridescent bubbles.
function makeParty(T,scene,screen) {
  const group=new T.Group(), V=T.Vector3;
  let seed=520;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const pick=list=>list[Math.floor(random()*list.length)];
  const ball=new T.SphereGeometry(1,14,10), box=new T.BoxGeometry();
  const rod=new T.CylinderGeometry(1,1,1,12);
  const batches=new Map(), up=new V(0,1,0);
  const white=0xfffbf4;
  function local(p,x,y,z,ry=0,scale=1) {
    const g=new T.Group();
    p.add(g);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(scale);
    return g;
  }
  function piece(p,geo,c,x,y,z,w,h,d,rz=0) {
    const o=new T.Object3D();
    o.position.set(x,y,z);o.rotation.z=rz;o.scale.set(w,h,d);p.add(o);
    if(!batches.has(geo))batches.set(geo,[]);
    batches.get(geo).push([o,c]);return o;
  }
  const oval=(p,c,x,y,z,w,h=w,d=w,a=0)=>piece(p,ball,c,x,y,z,w,h,d,a);
  const block=(p,c,x,y,z,w,h,d,a=0)=>piece(p,box,c,x,y,z,w,h,d,a);
  function line(p,c,r,start,end){
    const a=new V(...start),b=new V(...end),dir=b.clone().sub(a);
    const m=piece(p,rod,c,...a.lerp(b,.5).toArray(),r,dir.length(),r);
    m.quaternion.setFromUnitVectors(up,dir.normalize());
  }
  function bend(points,r) {
    return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(pt=>new V(...pt))),22,r,7);
  }
  const black=0x242431;
  const wood=0xb57039, seat=0xe3ac68;
  const backrest=bend([[-1.06,1.99,1.004],[-1.06,3.75,1.182],[-.828,4.227,1.214],[0,4.473,1.239],[.828,4.227,1.214],[1.06,3.75,1.182],[1.06,1.99,1.004]],.104);
  function chair(x,z,bow) {
    const p=local(group,x,.4,z,x*.007,.975);
    p.screen=screen(x,z,1.49,5.076);
    piece(p,rod,wood,0,2.01,0,1.279,.217,1.279);
    piece(p,rod,seat,0,2.14,0,1.18,.104,1.18);
    for(const i of [-1,1])for(const j of [-1,1])
      line(p,wood,.098,[i*.94,0,j*.94],[i*.737,2,j*.737]);
    piece(p,backrest,wood,0,0,0,1,1,1);
    piece(p,backrest,wood,0,.04,.35,.598,.875,.729);
    if(bow){
      for(const s of [-1,1]){
        oval(p,white,s*.284,4.14,1.34,.36,.224,.141,.477*s);
        block(p,white,s*.222,3.48,1.285,.33,1.374,.089,.22*s);
      }
      oval(p,white,0,4.108,1.418,.169);
    }
  }
  for(const s of [-1,1]){
    for(let r=0;r<5;r++)for(let i=0;i<5;i++)
      chair(s*(10.68+3.62*i),.1+4.807*r+(i-2)**2*.138,i===0||i===4||r===4&&i===2);
    const speaker=local(group,s*26.873,.426,-10.73,-s*.206);
    speaker.screen=screen(speaker.position.x,speaker.position.z,1.265,8.4);
    line(speaker,black,.11,[0,0,0],[0,5.4,0]);
    for(let i=0;i<3;i++)line(speaker,black,.095,[0,1.778,0],[Math.cos(i*2.094)*1.508,0,Math.sin(i*2.094)*1.508]);
    block(speaker,0x242631,0,6.085,0,2.241,3.57,1.59);
    for(const [y,r] of [[5.611,.811],[7.042,.414]]){
      piece(speaker,rod,0x131622,0,y,.81,r,.089,r).rotation.x=Math.PI/2;
      oval(speaker,0x393b49,0,y,.846,r*.485,r*.485,.11);
    }
  }

  // A backdrop of leafy trees, pale yellow blooms and petals down the aisle.
  const leaves=[0x315940,0x497436,0x689449,0x376846,0x799e42,0x5c813b];
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const tree=local(group,s*(5.2+i*7.689),.34,-29.47+random()*2);
      const height=15.51+i*.438+random()*3;
      line(tree,0x794633,.65,[0,0,0],[0,height,0]);
      for(let j=0;j<11;j++){
        const x=random()*8-4,y=height+random()*6-2,z=random()*4-2;
        line(tree,0x70422f,.28,[0,height*.501,0],[x,y,z]);
        const c=pick(leaves),r=2.2+random()*1.8;
        oval(tree,c,x,y,z,r,r*.746,r*.924);
        for(let k=0;k<3;k++)piece(tree,rod,c,x+k-1,y+r*.718,z,.379,.32,.379);
      }
    }
  }
  function flower(x,y,z,r,c){
    const p=local(group,x,y,z,(random()-.5)*2,r);
    p.rotation.x=.79+random()*.61;
    for(let i=0;i<5;i++){
      const a=2*pi*i/5;
      oval(p,c,.59*Math.sin(a),.59*Math.cos(a),0,.438,.487,.226,-a);
    }
    oval(p,0xfcb63e,0,0,.179,.314,.314,.198);
  }
  const pi=Math.PI;
  for(const s of [-1,1]){
    for(let i=0;i<185;i++){
      const arch=i<80;
      const x=s*(arch?7.695+random()*3.366:4.35+random()*3.72);
      const z=arch?-24.498+random()*1.93:-5+random()*34;
      const y=arch?random()*16+1.54:.682+random()*1.987;
      const leaf=pick(leaves);
      line(group,leaf,.054,[x,.26,z],[x,y,z]);
      oval(group,leaf,x,y-.296,z,.236,.533,.185,random()*2-1);
      if(i%3!==1)flower(x,y,z,.215+random()*.264,i%4===0?0xffd045:white);
    }
    for(let i=0;i<184;i++){
      const x=s*(random()*3.982),z=-6.34+random()*36.88;
      oval(group,white,x,.418,z,.09+random()*.103,.037,.234).rotation.y=random()*pi;
    }
  }

  // Low branches leave small openings for the sky above the guests.
  // Each cluster has a stud, like the leaf plates in the original garden.
  const foliage=new T.SphereGeometry(1,9,6);
  const needle=(p,c,x,y,z,a,w,h)=>{
    const o=piece(p,foliage,c,x,y,z,w,h,.118,a);
    o.rotation.x=.247;
    return o;
  };
  function cluster(parent,x,y,z,size,angle,tint){
    const p=local(parent,x,y,z,0,size);
    p.rotation.z=angle;
    const dark=0x3d7049;
    line(p,dark,.072,[0,-.018,0],[0,1.582,.019]);
    for(let i=0;i<3;i++){
      const s=i===0?-.367:i===1?.279:0;
      const h=i===0?.42:i===1?.785:1.374;
      needle(p,tint,s,h,.023,s*-1.98,.322,.704);
      piece(p,rod,tint,s,h+.045,.123,.151,.116,.151).rotation.x=1.326;
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const anchor=s*(5.37+i*7.629);
      const tree=local(group,anchor,.28,-29.47);
      for(let k=0;k<8;k++){
        const angle=k*2.39996;
        const x=Math.sin(angle)*(1.98+random()*2.7),z=Math.cos(angle)*1.837;
        const y=6.752+random()*5.489;
        const r=1.824+random()*1.914;
        const leaf=pick([0x4f7c4e,0x5e8245,0x386743,0x60804c,0x7a994f]);
        line(tree,0x754831,.237,[0,3.07,0],[x,y,z]);
        oval(tree,leaf,x,y,z,r,r*.723,r*.846);
        for(let j=0;j<3;j++){
          const a=(j-1)*.978;
          const px=x+.66*r*Math.sin(a),py=y+r*(.077+random()*.467),pz=z+r*.697;
          cluster(tree,px,py,pz,.631+random()*.698,-a,pick(leaves));
        }
      }
    }
    // Small stems beside the aisle make the base of the flower clusters less bare.
    for(let i=0;i<49;i++){
      const x=s*(4.05+random()*2.548),z=-5.635+random()*32.137;
      const p=local(group,x,.377,z,random()*Math.PI);
      const tilt=(random()-.5)*1.92;
      cluster(p,0,0,0,.357+.29*random(),tilt,pick(leaves));
      if(i%3===0)flower(x,.785+.418*random(),z,.181+.096*random(),i%4===0?0xffda76:white);
    }
    for(let i=0;i<16;i++){
      const y=4.124+i*.805;
      const x=s*(7.502+random()*2.029);
      const z=-23.833+.707*random();
      cluster(group,x,y,z,.911+random()*.48,s*(random()*2-1),pick(leaves));
      if(i%3===1){
        const reach=s*(.595+random()*1.219);
        line(group,0x86a953,.049,[x,y,z],[x+reach,y+.749,z]);
        flower(x+reach,y+.749,z,.476,i%2?white:0xffd652);
      }
    }
  }

  // Static iridescent bubbles and their reflected highlights.
  const bubble=new T.SphereGeometry(1,14,10);
  for(let i=0;i<112;i++){
    const x=(random()-.5)*17,y=7.897+random()*8.49,z=-17.38+random()*10.805;
    const r=.076+random()*.22;
    oval(group,white,x-r*.42,y+r*.56,z+r*.726,.166*r);
    piece(group,bubble,0xffeffd,x,y,z,r,r,r);
  }
  group.updateMatrixWorld(true);
  const matte=new T.MeshStandardMaterial({roughness:.56});
  const glass=new T.MeshStandardMaterial({transparent:true,opacity:.285,roughness:.143,depthWrite:false});
  for(const [shape,objects] of batches) {
    const batch=new T.InstancedMesh(shape,shape===bubble?glass:matte,objects.length);
    objects.forEach(([o,c],i)=>{
      batch.setMatrixAt(i,o.matrixWorld);
      if(o.parent.screen)o.parent.screen.parts.push([batch,i,o.matrixWorld.elements[13]]);
      batch.setColorAt(i,new T.Color(c));
    });
    batch.castShadow=batch.receiveShadow=shape!==bubble;
    scene.add(batch);
  }
}
