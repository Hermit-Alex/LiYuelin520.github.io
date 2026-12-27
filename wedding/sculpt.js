// Shared surfaces and porcelain finishes for the wedding figurines.
// Each cast is merged after sculpting, including its small hand-painted details.
function sculptureTools(T,baked,miniature) {
  'use strict';
  const {sin,cos,abs,PI,exp,pow,sqrt,sign,max,min}=Math, tau=2*PI;
  const V=T.Vector3, vec=([x,y,z])=>new V(x,y,z);
  const clamp=x=>min(1,max(0,x));
  const round=(x,n)=>sign(x)*pow(abs(x),n);
  const bell=(x,center,width)=>exp(-(((x-center)/width)**2));
  function group(p,x=0,y=0,z=0,rz=0,ry=0,rx=0) {
    const g=new T.Group();
    g.position.set(x,y,z);
    g.rotation.set(rx,ry,rz,'YXZ');
    p?.add(g);
    return g;
  }
  const types={matte:0,skin:1,hair:2,glass:3,gold:4,satin:5,shine:6,bloom:7};
  const inks=new Map();
  function color(hex) {
    if(typeof hex!=='number')return hex;
    if(!inks.has(hex))inks.set(hex,new T.Color(hex));
    return inks.get(hex);
  }
  function form(p,geometry,c,type='matte',x=0,y=0,z=0) {
    const m=new T.Mesh(geometry,null);
    m.userData={tint:color(c),finish:types[type]};
    m.position.set(x,y,z);
    p.add(m);return m;
  }
  const spheres=new Map();
  function oval(p,c,x,y,z,w,h=w,d=w,a=0,type='matte',quality=0) {
    const n=quality|| (miniature?8:w>.45 || h>.48?36:w>.1 || h>.14?20:12);
    if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.round(n*.667)));
    const m=form(p,spheres.get(n),c,type,x,y,z);
    m.scale.set(w,h,d);
    m.rotation.z=a;
    return m;
  }
  // A sampled surface; by default its seam is welded around each section.
  function grid(p,c,type,rows,cols,fn,loop=true) {
    const pts=[],idx=[],tints=[];
    const stride=loop?cols:cols+1;
    for(let i=0;i<=rows;i++){
      for(let j=0;j<stride;j++){
        const [x,y,z,tint]=fn(i/rows,j/cols);
        pts.push(x,y,z);
        if(tint)tints.push(tint.r,tint.g,tint.b);
        if(i<rows && j<cols) {
          const a=i*stride+j,b=i*stride+(j+1)%stride;
          idx.push(a,b,b+stride,a,b+stride,a+stride);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    if(tints.length)geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    return form(p,geo,c,type);
  }
  // Uniform cubic interpolator with any number of channels, including radii and depth.
  function spline(knots,t) {
    const n=knots.length-1,u=clamp(t)*n,i=min(n-1,Math.floor(u)),s=u-i;
    const a=knots[max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[min(n,i+2)];
    return b.map((x,k)=>x+.5*s*(c[k]-a[k]+s*(2*a[k]-5*x+4*c[k]-d[k]+s*(3*(x-c[k])+d[k]-a[k]))));
  }
  function loft(p,c,rows,type='matte',deform=null,sides=48) {
    // each knot is height, half width, half depth, centre Z, centre X
    const knots=rows.map(([y,x,z=x,cz=0,cx=0])=>[y,x,z,cz,cx]);
    let row;
    return grid(p,c,type,(rows.length-1)*(miniature?2:4),miniature?min(sides,16):sides,(t,u)=>{
      if(!u)row=spline(knots,t);
      const [y,w,d,cz,cx]=row,a=tau*u;
      const x=max(.0001,w)*sin(a)+cx,z=max(.0001,d)*cos(a)+cz;
      return deform?deform(x,y,z,a,t):[x,y,z];
    });
  }
  function sweep(p,c,pts,type='matte',guide=[0,0,1],sides=12,steps=0) {
    const knots=pts.map(([x,y,z,w,d=w])=>[x,y,z,w,d]);
    const toward=vec(guide);
    let m,xAxis,zAxis,w,d;
    return grid(p,c,type,steps||max(8,(pts.length-1)*(miniature?3:5)),miniature?min(sides,10):sides,(t,u)=>{
      if(!u) {
        const s=spline(knots,t);
        m=vec(s);w=max(.0001,s[3]);d=max(.0001,s[4]);
        const tangent=vec(spline(knots,t+.0001)).sub(vec(spline(knots,t-.0001))).normalize();
        xAxis=new V().crossVectors(tangent,toward).normalize();
        zAxis=new V().crossVectors(xAxis,tangent);
      }
      const a=u*tau,dx=sin(a)*w,dz=cos(a)*d;
      return [m.x+dx*xAxis.x+dz*zAxis.x,m.y+dx*xAxis.y+dz*zAxis.y,m.z+dx*xAxis.z+dz*zAxis.z];
    });
  }
  const mirror=(pts,s)=>pts.map(([x,...rest])=>[x*s,...rest]);
  function thread(p,c,r,pts,type='matte',closed=false,sides=8) {
    const path=new T.CatmullRomCurve3(pts.map(vec),closed);
    return form(p,new T.TubeGeometry(path,miniature?max(6,pts.length):max(14,pts.length*3),r,miniature?min(6,sides):sides,closed),c,type);
  }
  // Lenticular ribbons for the thin raised seams on the suit and the veil.
  function petal(p,c,x,y,z,width,length,rz,ry,rx,type='satin') {
    const g=group(p,x,y,z,rz,ry,rx);
    sweep(g,c,[[0,0,0,.003,.006],[0,length*.4,.03,width*.76,width*.21],
      [0,length*.8,.047,width,width*.239],[0,length,.074,.006,.004]],type,[0,0,1],8,10);
  }  const clay=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec3 tint;
      attribute float finish;
      attribute float visibility;
      varying vec3 base, N, V;
      varying float style, ao;
      void main() {
        base=tint;
        style=finish;
        ao=visibility;
        vec4 p=modelMatrix*vec4(position,1.);
        N=mat3(modelMatrix)*normal;
        V=cameraPosition-p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 base, N, V;
      varying float style, ao;
      float gloss(vec3 n,vec3 h,float power) {
        return pow(max(0.,dot(n,h)),power);
      }
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.), eye=normalize(V);
        vec3 key=normalize(vec3(-.68,1.,.8)), back=normalize(vec3(.63,.74,-.9));
        vec3 soft=normalize(vec3(.87,.17,.54));
        float ndv=clamp(dot(n,eye),0.,1.);
        float edge=pow(1.-ndv,3.);
        float light=clamp((dot(n,key)+.45)/1.45,0.,1.);
        float warm=clamp(dot(n,back),0.,1.);
        float fill=clamp(dot(n,soft),0.,1.);
        float shade=clamp(ao,0.,1.);
        vec3 hemi=mix(vec3(.405,.31,.337),vec3(.48,.539,.62),n.y*.5+.5);
        vec3 diffuse=hemi+vec3(.698,.587,.469)*light+vec3(.167,.141,.155)*fill+vec3(.68,.48,.296)*warm;
        float smoothness=27.,power=.043,rim=.125;
        vec3 specular=vec3(1.,.932,.875);
        vec3 bounce=vec3(.23,.166,.135);
        if(abs(style-1.)<.1){ // peach porcelain
          smoothness=26.;power=.022;rim=.14;
          diffuse+=vec3(.085,.032,.029);
          bounce=vec3(.458,.224,.14);
        }else if(abs(style-2.)<.1){ // moulded hair
          smoothness=30.;power=.05;rim=.183;
          specular=vec3(.936,.758,.66);
        }else if(abs(style-3.)<.1){
          smoothness=112.;power=.187;rim=.05;
        }else if(abs(style-4.)<.1){ // polished gold
          smoothness=52.;power=.753;rim=.374;
          specular=vec3(1.,.84,.455);
          diffuse=vec3(.55)+vec3(1.15)*light;
        }else if(abs(style-5.)<.1){ // silk
          smoothness=23.;power=.078;rim=.19;
          diffuse*=.962;
        }else if(style>6.5){ // pale petals transmit light
          shade=.692+.308*shade;
          diffuse=diffuse*.77+vec3(.276,.246,.227);
          rim=.181;
        }else if(style>5.5){
          diffuse=vec3(1.15);shade=1.;power=.01;
        }
        vec3 result=base*diffuse*mix(bounce,vec3(1.),shade);
        float highlights=.81*gloss(n,normalize(key+eye),smoothness)
          +.316*gloss(n,normalize(soft+eye),smoothness*1.6)
          +1.231*gloss(n,normalize(back+eye),smoothness*.797);
        result+=specular*power*highlights*shade;
        result+=specular*rim*edge*(warm+.22)*shade;
        gl_FragColor=vec4(result,1.);
        #include <colorspace_fragment>
      }
    `
  });
  function combine(root,name){
    root.updateMatrixWorld(true);
    let count=0,size=0;
    root.traverse(m=>{
      if(!m.isMesh)return;
      count+=m.geometry.attributes.position.count;
      size+=m.geometry.index.count;
    });
    if(!count)throw Error("Empty sculpture "+name);
    const xyz=new Float32Array(3*count),norm=new Float32Array(3*count),rgb=new Float32Array(3*count);
    const kind=new Uint8Array(count),index=new Uint32Array(size);
    const v=new V();
    let first=0,at=0;
    root.traverse(m=>{
      if(!m.isMesh)return;
      const normalMatrix=m.matrixWorld.clone().invert().transpose();
      const {position,normal,color:paint}=m.geometry.attributes;
      const {tint,finish}=m.userData;
      for(let i=0;i<position.count;i++){
        const offset=(first+i)*3;
        v.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld).toArray(xyz,offset);
        v.fromBufferAttribute(normal,i).transformDirection(normalMatrix).toArray(norm,offset);
        if(paint)v.fromBufferAttribute(paint,i).toArray(rgb,offset);
        else tint.toArray(rgb,offset);
        kind[first+i]=finish;
      }
      for(const i of m.geometry.index.array)index[at++]=first+i;
      first+=position.count;
    });
    const mesh=new T.BufferGeometry();
    const bytes=new Uint8Array(count).fill(255);
    const encoded=baked?.[name];
    if(encoded) {
      const values=atob(encoded);
      if(miniature && values.length===Math.ceil(count/2)){
        for(let i=0;i<count;i++)bytes[i]=17*((values.charCodeAt(i>>1)>>(4*(i&1)))&15);
      }else if(values.length===count){
        for(let i=0;i<count;i++)bytes[i]=values.charCodeAt(i);
      }
    }
    mesh.setIndex(new T.BufferAttribute(index,1));
    for(const [key,arr] of Object.entries({position:xyz,normal:norm,tint:rgb}))
      mesh.setAttribute(key,new T.BufferAttribute(arr,3));
    mesh.setAttribute('finish',new T.BufferAttribute(kind,1));
    mesh.setAttribute('visibility',new T.BufferAttribute(bytes,1,true));
    const figure=new T.Mesh(mesh,clay);
    figure.name=name;figure.castShadow=true;
    return figure;
  }


  return {group,form,oval,grid,spline,loft,sweep,thread,petal,mirror,combine,color};
}
