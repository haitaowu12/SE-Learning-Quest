import * as T from 'three';
export function ocean() {
  const material = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, night: { value: 0 }, storm: { value: 0 } },
    vertexShader: `
    varying vec3 place;
    varying float depth;
    void main() {
      vec4 world=modelMatrix*vec4(position,1.);
      place=world.xyz;
      vec4 view=viewMatrix*world;
      depth=-view.z;
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader: `
    precision highp float;
    varying vec3 place;
    varying float depth;
    uniform float clock;
    uniform float night;
    uniform float storm;
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.71,47.23)))*43758.5453);}
    void main(){
      vec2 p=place.xz;
      float bands=sin(p.y*.38+p.x*.09+sin(p.x*.18+clock*.17)*1.1);
      float chop=sin(p.y*3.7+sin(p.x*.82+clock*.5)*1.7+p.x*.41-clock*1.6);
      float texture=sin(p.x*1.7+p.y*.76+clock*.6)*.5+.5;
      vec3 sea=mix(vec3(.153,.267,.448),vec3(.194,.327,.525),bands*.5+.5);
      sea+=vec3(.012,.017,.022)*chop;
      float sunlane=exp(-.007*pow(p.x+6.+sin(p.y*.24)*1.9,2.))*(1.-smoothstep(-22.,7.,p.y));
      float sparkle=smoothstep(.90,.99,chop)*smoothstep(.62,.87,texture);
      sea+=vec3(.075,.076,.074)*sparkle+vec3(.24,.13,.085)*sunlane*sparkle;
      float front=mix(50.,10.,storm);
      float rain=smoothstep(front-1.4,front+1.4,p.y+sin(p.x*.33+clock*.31)*1.45);
      sea=mix(sea,sea*vec3(.49,.50,.70),rain*.9);
      sea+=vec3(.07,.07,.10)*rain*smoothstep(.94,1.,sin(p.x*3.2+p.y*3.1+clock*5.));
      sea=mix(sea,sea*vec3(.55,.54,.83),night*.83);
      sea=mix(sea,vec3(.66,.57,.65),smoothstep(85.,225.,depth)*.79);
      gl_FragColor=vec4(sea,1.);
    }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(550, 550), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
export function sky() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { night: { value: 0 } },
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;uniform float night;void main(){vec3 d=normalize(dir);
    vec3 c=mix(vec3(.98,.69,.53),vec3(.50,.47,.72),smoothstep(-.08,.38,d.y));
    c=mix(c,vec3(.20,.26,.53),smoothstep(.28,.84,d.y));
    float glow=distance(d,normalize(vec3(-.28,.125,-1.)));
    c+=vec3(.26,.16,.09)*exp(-glow*8.);
    c=mix(c,vec3(1.,.90,.68),1.-smoothstep(.047,.050,glow));
    c=mix(c,c*vec3(.47,.45,.71),night*.8);
    gl_FragColor=vec4(c,1.);}`,
  });
  return new T.Mesh(new T.SphereGeometry(235, 36, 20), material);
}
