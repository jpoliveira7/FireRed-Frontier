// Character Studio 38.1: optional, isolated 3D preview. No save or combat access.
import {loadFinal} from '../battle/final-models-v323.mjs';
const upstream='https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/';
export async function mountPreview(stage,{id,shiny,signal}){
 const status=stage.querySelector('.studioModelState381');
 const alive=()=>!signal.aborted&&stage.isConnected&&stage.closest('#overlay')?.classList.contains('on');
 if(!alive())return;
 let renderer,scene,model,mixer,frame=0,observer,disposed=false;
 const disposeModel=root=>{const seen=new Set();root?.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||seen.has(m))continue;seen.add(m);for(const v of Object.values(m))if(v?.isTexture&&!seen.has(v)){seen.add(v);v.dispose()}m.dispose()}})};
 const cleanup=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer?.disconnect();mixer?.stopAllAction();disposeModel(model);renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();stage.classList.remove('hasModel381');signal.removeEventListener('abort',cleanup)};
 signal.addEventListener('abort',cleanup,{once:true});
 try{
  if(!('WebGLRenderingContext' in window)&&!('WebGL2RenderingContext' in window))throw Error('WebGL unavailable');
  const [T,{GLTFLoader}]=await Promise.all([import('https://esm.sh/three@0.160.1'),import('https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js?deps=three@0.160.1')]);
  if(!alive())return cleanup();
  let bytes=null;
  if(window.ArenaRoster316?.permits(id,shiny))bytes=await loadFinal(id);
  if(!alive())return cleanup();
  const url=upstream+(shiny?'shiny/':'regular/')+id+'.glb';
  if(!bytes){const response=await fetch(url,{signal});if(!response.ok)throw Error('Model unavailable');bytes=await response.arrayBuffer()}
  const gltf=await new GLTFLoader().parseAsync(bytes,url.slice(0,url.lastIndexOf('/')+1));
  if(!alive()){disposeModel(gltf.scene);return cleanup()}
  model=gltf.scene;scene=new T.Scene();scene.add(new T.HemisphereLight(0xe4f6ff,0x697181,2.4));
  const key=new T.DirectionalLight(0xffe6c1,2.8);key.position.set(3,5,4);scene.add(key);
  const fill=new T.DirectionalLight(0x7ccaff,1.4);fill.position.set(-4,1,-2);scene.add(fill);
  const pivot=new T.Group();scene.add(pivot);pivot.add(model);
  model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const extent=Math.max(size.x,size.y,size.z);if(!Number.isFinite(extent)||extent<=0)throw Error('Empty model');
  const scale=2.3/extent;model.scale.multiplyScalar(scale);model.position.sub(center.multiplyScalar(scale));
  const camera=new T.PerspectiveCamera(36,1,.05,30);camera.position.set(0,.35,5.1);camera.lookAt(0,0,0);
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.domElement.className='studioCanvas381';renderer.domElement.setAttribute('aria-hidden','true');stage.prepend(renderer.domElement);
  const resize=()=>{const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);camera.aspect=w/h;camera.position.z=5.1*Math.max(1,1/camera.aspect);camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
  resize();if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(stage)}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!!stage.closest('#app.premiumQuiet');
  if(!reduced){const idle=gltf.animations.find(c=>/idle|hover|stand/i.test(c.name))||gltf.animations[0];if(idle){mixer=new T.AnimationMixer(model);mixer.clipAction(idle).play()}}
  renderer.render(scene,camera);stage.classList.add('hasModel381');if(status)status.textContent='MODELO 3D';
  let last=0,start=0;const tick=t=>{if(!alive())return cleanup();frame=requestAnimationFrame(tick);if(t-last<33||document.hidden)return;const dt=last?Math.min(.07,(t-last)/1000):0;last=t;start||=t;if(!reduced){mixer?.update(dt);pivot.rotation.y=Math.sin((t-start)/2100)*.20}renderer.render(scene,camera)};
  frame=requestAnimationFrame(tick);
 }catch(e){cleanup();if(alive()&&status)status.textContent='ILUSTRAÇÃO'}
}
