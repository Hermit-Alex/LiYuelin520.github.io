'use strict';
const canvas=document.querySelector('#scene');
const statusBox=document.querySelector('#status');
const back=document.querySelector('#back');
const fromLetter=['../','../index.html','../preview.html'].some(path=>
  document.referrer && new URL(path,location.href).href===document.referrer.split('?')[0]
);
if(fromLetter && history.length>1) {
  back.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    e.preventDefault();
    history.back();
  });
}
try {
  startWedding(THREE,garden);
} catch(error) {
  console.error(error);
  statusBox.hidden=false;
  statusBox.textContent='婚礼场景加载失败，请用支持 WebGL 2 的浏览器打开。';
}

function startWedding(T,model) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(34,1,.08,460);
  const controls=new T.OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.rotateSpeed=.55;
  controls.zoomSpeed=.86;
  controls.minPolarAngle=.06;
  controls.maxPolarAngle=1.52;
  controls.minDistance=3;
  controls.maxDistance=360;
  const sky=new T.HemisphereLight(0xfffcf5,0xffe4db,1.64);
  const sun=new T.DirectionalLight(0xfff1dc,1.94);
  sun.position.set(-32,60,36);
  sun.castShadow=true;
  const rim=new T.DirectionalLight(0xf8faff,1.35);
  rim.position.set(14,24,-38);
  scene.add(sky,sun,rim);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const shadow=sun.shadow;
  shadow.mapSize.setScalar(innerWidth<650?2048:Math.min(4096,renderer.capabilities.maxTextureSize));
  Object.assign(shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:5,far:151});
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias=.028;
  shadow.bias=-.00012;
  shadow.radius=2;
  const ground=new T.Mesh(new T.PlaneGeometry(190,190),new T.ShadowMaterial({color:0x512525,opacity:.14}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.03;
  ground.receiveShadow=true;
  scene.add(ground);

  const brick=new T.MeshStandardMaterial({roughness:.46});
  const clear=new T.MeshStandardMaterial({roughness:.25,transparent:true,opacity:.19,depthWrite:false});
  const attach=(mesh,casts=true)=>{
    mesh.receiveShadow=true;
    mesh.castShadow=casts;
    scene.add(mesh);
  };
  // Treat each floral arrangement as one object. In a close-up the nearest
  // stems can cross the lens as the viewer orbits the pair.
  const foreground=[];
  function screen(x,z,radius,top){
    const item={x,z,radius,top,parts:[],hidden:false};
    foreground.push(item);
    return item;
  }
  const bouquets=[];
  for(const s of [-1,1]){
    bouquets.push(screen(s*(s<0?5.5:6.5),s<0?-4.5:-3.5,2.14,4.25),
      screen(6*s,s<0?5:4,2.825,7.034),screen(6*s,14,2.245,4.613),
      screen(6*s,22,2.893,7.317),screen(6*s,28,2.37,4.361));
  }
  // Studio is Y-down, with 20 LDraw units per stud. Face the aisle toward +Z.
  const world=new T.Matrix4().set(0,0,.05,28.5, 0,-.05,0,0, .05,0,0,12, 0,0,0,1);
  const local=new T.Matrix4();
  for(const [instances,shapes] of Object.values(model.parts)){
    for(const [color,[points,normals,indices]] of Object.entries(shapes)){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points.map(x=>x/1000),3));
      geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(normals),3,true));
      geo.setIndex(indices);
      for(const glass of [false,true]){
        const list=instances.filter(row=>(row[0]==='47')===glass);
        if(!list.length)continue;
        const mesh=new T.InstancedMesh(geo,glass?clear:brick,list.length);
        list.forEach(([c,x,y,z,a,b,d,e,f,g,h,i,j],n)=>{
          local.set(a,b,d,x,e,f,g,y,h,i,j,z,0,0,0,1);
          mesh.setMatrixAt(n,local.premultiply(world));
          const [px,py,pz]=local.elements.slice(12,15);
          if(Math.abs(px)>2.51&&Math.abs(px)<9.439&&pz>-7.7&&py>.41){
            const bush=bouquets.reduce((a,b)=>Math.hypot(px-a.x,pz-a.z)<Math.hypot(px-b.x,pz-b.z)?a:b);
            bush.parts.push([mesh,n,py]);
          }
          mesh.setColorAt(n,new T.Color(model.colors[color==='16'?c:color]));
        });
        attach(mesh,!glass);
      }
    }
  }
  // Generate the repeated 32x32 baseplate studs once, omitting hidden undersides.
  const lawn=new T.MeshStandardMaterial({color:model.colors[2],roughness:.58});
  const base=new T.RoundedBoxGeometry(31.99,.2,31.99,1,.055);
  const studs=new T.InstancedMesh(new T.CylinderGeometry(.29,.3,.2,16),lawn,4096);
  let index=0;
  for(const [,x,,z] of model.parts['3811.dat'][0]){
    const plate=new T.Mesh(base,lawn);
    plate.position.set((z+570)/20,.1,(x+240)/20);
    attach(plate);
    for(let i=0;i<32;i++)for(let j=0;j<32;j++)
      studs.setMatrixAt(index++,local.makeTranslation(plate.position.x-15.5+i,.3,plate.position.z-15.5+j));
  }
  attach(studs);
  const couple=makeCouple(T,weddingShading);
  couple.position.set(0,.395,-8);
  scene.add(couple);
  const guests=makeGuests(T,weddingShading);
  scene.add(guests);
  makeParty(T,scene,screen);
  // Diffuse contact under feet and skirt, even between the studs.
  const pad=document.createElement('canvas');
  pad.width=pad.height=128;
  const pen=pad.getContext('2d');
  const gradient=pen.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#211215c9');gradient.addColorStop(1,'#21121500');
  pen.fillStyle=gradient;pen.fillRect(0,0,128,128);
  const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[-1.13,-7.75,1.35,1.6],[-1.814,-7.985,1.35,1.6],[1.464,-8.25,4.54,4.42],[16.5,24.5,2,2]]){
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),contact);
    plane.rotation.x=-Math.PI/2;plane.position.set(x,.405,z);scene.add(plane);
  }

  // Camera framing: target, azimuth, elevation, vertical and horizontal space in studs.
  const views={
    couple:[[0,3.44,-8],-.023,.119,9.747,7.352],
    party:[[0,4.81,-11],0,.295,26,59.5],
    all:[[0,4,5],.395,.59,87,101],
    flowers:[[0,10.15,-25],-.055,.14,24,24],
    cat:[[16.5,1.59,24.5],-1.15,.26,5.4,5],
    record:[[-20.2,2.86,26.7],-.22,.48,10.9,11]
  };
  let current='couple',request=0,motion=null,selected=null;
  const tip=document.querySelector('#tip'), navigationHint=tip.textContent;
  const guestsInPhoto=guests.children.filter(o=>o.name.startsWith('guest'));
  const footprints=new T.InstancedMesh(new T.PlaneGeometry(1,1),contact,guestsInPhoto.length);
  const spot=new T.Object3D();
  spot.rotation.x=-Math.PI/2;
  guestsInPhoto.forEach((guest,i)=>{
    spot.position.copy(guest.position);
    spot.position.y+=.015;
    spot.scale.set(2.421*guest.scale.x,2.019*guest.scale.x,1);
    spot.updateMatrix();
    footprints.setMatrixAt(i,spot.matrix);
  });
  guests.add(footprints);
  const coupleSpot={x:0,y:views.couple[0][1],z:views.couple[0][2],scale:1.205};
  let focusZ=coupleSpot.z;
  const portrait=makePortraitPass(T,renderer,camera);
  const frameHeight=2*Math.tan(camera.fov*Math.PI/360);
  const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
  // Keep the baseplate intact. Only lift obstructions out of a portrait's
  // sightline, never out of the full scene or an exported group photo.
  function clearSightline(view,at,portraitView){
    const dx=view.position.x-at.x,dz=view.position.z-at.z;
    const range=Math.max(.01,Math.hypot(dx,dz));
    function inFront(x,z,radius,top){
      if(!portraitView)return false;
      const ahead=((x-at.x)*dx+(z-at.z)*dz)/range;
      if(ahead<1.756||ahead>range+radius)return false;
      const cross=Math.abs((x-at.x)*dz-(z-at.z)*dx)/range;
      const frac=Math.max(0,1-ahead/range);
      const low=at.y-2.452;
      return cross<radius+2.739*frac && top>low+(view.position.y-low)*(1-frac);
    }
    for(const item of foreground){
      const hidden=inFront(item.x,item.z,item.radius,item.top);
      if(item.hidden===hidden)continue;
      item.hidden=hidden;
      for(const [batch,i,y] of item.parts){
        batch.instanceMatrix.array[i*16+13]=hidden?-600:y;
        batch.instanceMatrix.needsUpdate=true;
      }
    }
    if(guests.visible)for(const guest of guestsInPhoto){
      const p=guest.position;
      guest.visible=!inFront(p.x,p.z,.894,p.y+4.983*guest.scale.y);
    }
  }
  const buttons=[...document.querySelectorAll('#views button')];
  const save=document.querySelector('#save');
  function draw(){
    request=0;
    const distance=camera.position.distanceTo(controls.target);
    const isCouple=current==='couple',party=current==='party';
    const peopleView=isCouple||party;
    // The same people and shadows stay in the scene throughout the pullback.
    // Measure the short edge in studs so portrait phones get the same focus ramp.
    const span=distance*frameHeight*Math.min(1,camera.aspect);
    const aperture=1-ease((span-10)/16);
    if(!motion && peopleView) {
      focusZ=(selected||coupleSpot).z;
      // At wide angles the centre of the group is behind the couple.
      // As the lens comes closer, follow the faces in the front row.
      const [x,y,z]=views.party[0];
      const at=selected||(isCouple?coupleSpot:
        {x,y:y+(coupleSpot.y-y)*aperture,z:z+(coupleSpot.z-z)*aperture,scale:coupleSpot.scale});
      const focus=at.y+1.237*at.scale*ease((16.41-distance*coupleSpot.scale/at.scale)/9.074);
      camera.position.sub(controls.target);
      controls.target.set(at.x,focus,at.z);
      camera.position.add(controls.target);
    }
    clearSightline(camera,controls.target,peopleView&&aperture>0&&distance<60);
    if(peopleView){
      // Framing moves towards the back rows, focus stays on the subjects.
      const depth=distance-(focusZ-controls.target.z)*(camera.position.z-controls.target.z)/distance;
      portrait(scene,depth,true,camera,aperture);
    }else if(!motion && distance<34)portrait(scene,distance,false);
    else renderer.render(scene,camera);
  }
  function schedule(){
    if(!request)request=requestAnimationFrame(draw);
  }
  controls.addEventListener('change',schedule);
  controls.addEventListener('start',()=>{motion=null;schedule()});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function go(name,animate=true,person=null){
    const pullback=(current==='couple'||current==='party')&&(name==='couple'||name==='party');
    current=name;
    selected=person;
    controls.minDistance=name==='couple'||(name==='party'&&(!person||person===coupleSpot))?
      Math.min(10,Math.max(6.45,3.32/camera.aspect)):person?4.02*person.scale:3;
    tip.textContent=name!=='party'?navigationHint:person?
      '点「合影」回到全体 · 拖动旋转':'点新人或宾客看近景 · 拖动旋转';
    save.hidden=name!=='party'&&name!=='couple';
    const caption=name==='couple'?'保存双人照':'保存合影';
    save.title=caption;
    save.setAttribute('aria-label',caption);
    save.querySelector('span').textContent=caption;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
    const [at,azimuth,elevation,height,width]=person===coupleSpot?
      views.couple:person?[
      [person.x,person.y,person.z],-.006*person.x,
      person.z< -17?.553:person.z< -12?.426:person.scale<.7?.288:.207,
      person.scale*7.86,person.scale*4.96
    ]:views[name];
    const target=new T.Vector3(...at);
    const distance=Math.min(355,Math.max(height,width/camera.aspect)/frameHeight);
    const to=new T.Spherical(distance,Math.PI/2-elevation,azimuth);
    const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const previous=controls.target.clone();
    const fromFocus=focusZ,toFocus=name==='party'?(person||coupleSpot).z:target.z;
    const start=performance.now();
    const id=motion={};
    const duration=animate&&!reduce.matches?(pullback?980:820):0;
    const offset=Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
    function move(time){
      if(id!==motion)return;
      const x=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
      const t=ease(x);
      controls.target.lerpVectors(previous,target,t);
      focusZ=fromFocus+(toFocus-fromFocus)*t;
      // Equal ratios of distance give an even change in apparent figure size.
      const radius=pullback&&x<1 ? from.radius*(distance/from.radius)**t :
        from.radius+(distance-from.radius)*t;
      camera.position.setFromSphericalCoords(radius,
        from.phi+(to.phi-from.phi)*t,from.theta+offset*t).add(controls.target);
      controls.update();
      if(x<1)requestAnimationFrame(move);
      else {motion=null;schedule()}
    }
    move(start);
  }
  let lastWidth=0,lastHeight=0;
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w===lastWidth && h===lastHeight){schedule();return}
    lastWidth=w;lastHeight=h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(3000000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    go(current,false,selected);
    schedule();
  }
  function adjust(zoom=1,theta=0,phi=0){
    motion=null;
    const view=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    view.radius*=zoom;
    view.theta+=theta;
    view.phi+=phi;
    camera.position.setFromSpherical(view).add(controls.target);
    controls.update();
  }
  // Detect a tap separately from OrbitControls' drag and two-finger gestures.
  let pointer=null;
  canvas.addEventListener('pointerdown',e=>{
    pointer=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointer && Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>6)pointer=null;
  });
  canvas.addEventListener('pointercancel',()=>pointer=null);
  canvas.addEventListener('click',e=>{
    if(current!=='party'||!pointer||motion)return;
    pointer=null;
    const bounds=canvas.getBoundingClientRect();
    const mouse=new T.Vector2(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height);
    const origin=camera.position;
    const direction=new T.Vector3(mouse.x,mouse.y,.5).unproject(camera).sub(origin).normalize();
    const cast={near:camera.near,far:camera.far,ray:{origin,direction}},hits=[];
    for(const mesh of [couple,...guestsInPhoto])if(mesh.visible)mesh.raycast(cast,hits);
    hits.sort((a,b)=>a.distance-b.distance);
    if(!hits.length)return;
    const index=guestsInPhoto.indexOf(hits[0].object);
    const person=index<0?coupleSpot:guests.userData.positions[index];
    go('party',true,person===selected?null:person);
  });
  canvas.addEventListener('keydown',e=>{
    if(current==='party' && e.key==='Enter'){
      e.preventDefault();
      const people=guests.userData.positions;
      go('party',true,people[(people.indexOf(selected)+1)%people.length]);
      return;
    }
    if(current==='party' && selected && e.key==='Escape'){
      go('party');return;
    }
    const keys={'=':[.8],'+':[.8],'-':[1.25],ArrowLeft:[1,-.15],ArrowRight:[1,.15],
      ArrowUp:[1,0,-.12],ArrowDown:[1,0,.12]};
    if(Object.hasOwn(keys,e.key)){
      e.preventDefault();
      adjust(...keys[e.key]);
    }
  });
  buttons.forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
  // A dedicated camera keeps saved photos consistent on desktop and portrait phones.
  save.onclick=()=>{
    const isPair=current==='couple';
    const label=isPair?'双人照':'合影';
    const [at,angle,elevation]=isPair?views.couple:views.party;
    const [w,h]=isPair?[1600,2000]:[2400,1350];
    const photo=new T.PerspectiveCamera(32,w/h,.1,260);
    const target=new T.Vector3(...at);
    const width=isPair?7.02:views.party[4];
    const distance=width/photo.aspect/(2*Math.tan(photo.fov*Math.PI/360));
    photo.position.setFromSphericalCoords(distance,Math.PI/2-elevation,angle).add(target);
    photo.lookAt(target);
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    const ctx=sheet.getContext('2d');
    const backdrop=ctx.createLinearGradient(0,0,0,h);
    backdrop.addColorStop(0,'#e7f2fa');backdrop.addColorStop(.6,'#fff5dd');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,w,h);
    const ratio=renderer.getPixelRatio();
    try {
      // Only the keepsake export is an isolated portrait of the two of them.
      if(isPair){
        guests.visible=false;
        renderer.shadowMap.needsUpdate=true;
      }
      clearSightline(photo,target,isPair);
      renderer.setPixelRatio(1);
      renderer.setSize(w,h,false);
      if(isPair)portrait(scene,distance,true,photo);
      else renderer.render(scene,photo);
      ctx.drawImage(canvas,0,0,w,h);
      sheet.toBlob(blob=>{
        if(!blob)return;
        const dialog=document.querySelector('dialog');
        const url=URL.createObjectURL(blob);
        const preview=document.querySelector('#print'),link=document.querySelector('#download');
        dialog.setAttribute('aria-label','我们的婚礼'+label);
        preview.alt='我们的积木婚礼'+label;
        preview.src=url;
        link.href=url;
        link.download='我们的积木婚礼-'+label+'.jpg';
        link.textContent='下载'+label;
        dialog.onclose=()=>URL.revokeObjectURL(url);
        dialog.showModal();
      },'image/jpeg',.94);
    } finally {
      if(isPair){
        guests.visible=true;
        renderer.shadowMap.needsUpdate=true;
      }
      renderer.setPixelRatio(ratio);
      renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      schedule();
    }
  };
  document.querySelector('#reset').onclick=()=>go(current);
  document.querySelectorAll('.zoom button').forEach((b,i)=>b.onclick=()=>adjust(i?1.25:.8));
  window.addEventListener('resize',size);
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;schedule()});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)size();
  });
  window.addEventListener('pageshow',schedule);
  size();
  requestAnimationFrame(()=>{statusBox.hidden=true});
}

// A depth-aware portrait lens keeps the couple in focus while softening the
// guests and trees. At zero aperture the group is sharp in the same pass.
function makePortraitPass(T,renderer,camera) {
  const lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2});
  const uniforms={
    image:{value:target.texture},depthMap:{value:target.depthTexture},focus:{value:12},
    isPortrait:{value:0},aperture:{value:1},pixel:{value:new T.Vector2()},near:{value:camera.near},far:{value:camera.far}
  };
  const mat=new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 v;
      void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`varying vec2 v;
      uniform sampler2D image,depthMap;
      uniform vec2 pixel;
      uniform float near,far,focus,isPortrait,aperture;
      void main(){
        float depth=texture2D(depthMap,v).x;
        float z=near*far/(far-depth*(far-near));
        float blur=smoothstep(.065,.49,abs(1.-focus/z));
        if(isPortrait>.5)blur=smoothstep(1.49,5.12,abs(z-focus));
        blur*=aperture;
        vec4 sum=texture2D(image,v);
        if(blur>.02){
          vec2 p=vec2(1.,0.);
          for(int i=0;i<40;i++){
            p=mat2(-.7374,.6755,-.6755,-.7374)*p;
            sum+=texture2D(image,v+pixel*p*blur*sqrt(.6*(float(i)+1.)));
          }
          sum/=41.;
          sum.rgb=mix(sum.rgb,vec3(.98,.824,.711)*sum.a,(.077+.03*isPortrait)*blur);
        }
        gl_FragColor=sum;
        #include <colorspace_fragment>
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  return (scene,distance,closeup,view=camera,aperture=1)=>{
    const {width,height}=renderer.domElement;
    target.setSize(width,height);
    uniforms.focus.value=distance-(closeup?.11:.275);
    uniforms.near.value=view.near;
    uniforms.far.value=view.far;
    uniforms.isPortrait.value=closeup?1:0;
    uniforms.aperture.value=aperture;
    const r=Math.min(width,height)/(closeup?328:520);
    uniforms.pixel.value.set(r/width,r/height);
    renderer.setRenderTarget(target);
    try { renderer.render(scene,view); }
    finally { renderer.setRenderTarget(null); }
    renderer.render(quad,lens);
  };
}
