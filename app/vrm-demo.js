// Isolated, lazy-loaded VRM prototype; it never starts a shogi worker.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const MODEL = "https://raw.githubusercontent.com/pixiv/three-vrm/d381848d37a6342b9e4b0c1dc94a91e0d0b95648/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm";
const HASH = "12c2b97e95e700783a6a550dc0eee2d7880aeedccef9ae67bc4c5a2f0f2631a2";
const CACHE = "jyuku-vrm-model-v1";
const states = ["even", "behind", "ahead"];
const faces = {
  even: { relaxed: .18 },
  behind: { sad: .42, angry: .12 },
  ahead: { happy: .38 },
  good: { surprised: .90, sad: .15 },
  bad: { happy: .95 },
  win: { happy: 1 },
  lose: { sad: .85, angry: .09 },
};
const expressions = ["relaxed", "sad", "happy", "angry", "surprised", "blink"];
const ease = n => { n = Math.max(0, Math.min(1, n)); return n*n*(3-2*n); };

async function modelBytes(signal) {
  let cache;
  try { cache = await caches.open(CACHE); } catch {}
  async function verified(buffer) {
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)), n=>n.toString(16).padStart(2,"0")).join("") === HASH;
  }
  const cached = await cache?.match(MODEL);
  if (cached) {
    const buffer = await cached.arrayBuffer();
    if (await verified(buffer)) return buffer;
    await cache.delete(MODEL);
  }
  const response = await fetch(MODEL, { signal, credentials:"omit" });
  if (!response.ok) throw Error("VRM model download failed");
  const buffer = await response.arrayBuffer();
  if (!await verified(buffer)) throw Error("VRM model checksum mismatch");
  try { await cache?.put(MODEL, new Response(buffer)); } catch {}
  return buffer;
}

function clipsFor(vrm, data) {
  const result = {};
  for (const [name, clip] of Object.entries(data.clips)) {
    const bytes = Uint8Array.from(atob(clip.rotations), c => c.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const times = Array.from({length:clip.frames}, (_,f)=>clip.duration*f/(clip.frames-1));
    const tracks = [];
    data.bones.forEach((bone, i) => {
      const node = vrm.humanoid.getNormalizedBoneNode(bone);
      if (!node) return;
      const values = [];
      for (let f=0; f<clip.frames; f++) {
        const offset=(f*data.bones.length+i)*8;
        const q=new THREE.Quaternion(...[0,2,4,6].map(j=>view.getInt16(offset+j,true)/32767)).normalize();
        values.push(...q.toArray());
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(node.uuid+".quaternion",times,values));
    });
    result[name]=new THREE.AnimationClip(name,clip.duration,tracks);
  }
  return result;
}

export async function createPreview(stage, initial, signal) {
  let renderer, vrm, observer, disposed = false;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "vrm-canvas";
    const loader = new GLTFLoader();
    loader.register(parser => new VRMLoaderPlugin(parser));
    const [buffer,data] = await Promise.all([
      modelBytes(signal),
      fetch(new URL("./vrm/motions.json", import.meta.url), {signal}).then(r=>{if (!r.ok) throw Error("Motion download failed"); return r.json();}),
    ]);
    signal.throwIfAborted();
    const gltf = await loader.parseAsync(buffer,"");
    vrm = gltf.userData.vrm;
    if (!vrm) throw Error("VRM metadata missing");
    signal.throwIfAborted();
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.combineSkeletons(gltf.scene);
    VRMUtils.combineMorphs(vrm);
    vrm.scene.traverse(obj=>{obj.frustumCulled=false;});
    const scene=new THREE.Scene();
    scene.add(vrm.scene);
    scene.add(new THREE.HemisphereLight(0xffffff,0xc9beb1, 1.12));
    const key=new THREE.DirectionalLight(0xfff5e9,1.5);
    key.position.set(2,4,5); scene.add(key);
    const fill=new THREE.DirectionalLight(0xdde7ff,.55);
    fill.position.set(-3,2,1); scene.add(fill);
    const camera=new THREE.PerspectiveCamera(30,1,.01,20);
    const head=vrm.humanoid.getNormalizedBoneNode("head").getWorldPosition(new THREE.Vector3());
    const hips=vrm.humanoid.getNormalizedBoneNode("hips").getWorldPosition(new THREE.Vector3());
    const unit=(head.y-hips.y)/.55;
    const centerY=head.y-.29*unit;
    function resize() {
      if (disposed) return;
      const width=Math.max(1,stage.clientWidth), height=Math.max(1,stage.clientHeight);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      const visibleHeight=Math.max(1.40,1.16/camera.aspect)*unit;
      const distance=visibleHeight/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
      camera.position.set(0,centerY+.035*unit,distance);
      camera.lookAt(0,centerY,0);
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    }
    const clips=clipsFor(vrm,data);
    const mixer=new THREE.AnimationMixer(vrm.scene);
    const baseActions=states.map(name=>mixer.clipAction(clips[name]).setEffectiveTimeScale(name==="behind"?.60:1).play());
    let state=states.includes(initial)?initial:"even";
    let weights=states.map(s=>Number(s===state)), from=[...weights], elapsed=.50;
    let reactions=[], clock=0;
    const canvas=renderer.domElement;
    function update(dt) {
      if (disposed) return;
      clock+=dt; elapsed+=dt;
      weights=states.map((s,i)=>THREE.MathUtils.lerp(from[i],Number(s===state),ease(elapsed/.5)));
      for (const r of reactions) {
        r.age+=dt;
        r.weight=r.retired===null
          ? ease(r.age/.35)*ease((3-r.age)/.85)
          : r.stopWeight*(1-ease((clock-r.retired)/.35));
      }
      const sum=reactions.reduce((n,r)=>n+r.weight,0), total=Math.min(1,sum), scale=sum>1?1/sum:1;
      const facial={};
      function addFace(name,weight) {
        for(const [key,value] of Object.entries(faces[name]||{})) facial[key]=(facial[key]||0)+weight*value;
      }
      baseActions.forEach((a,i)=>{const w=weights[i]*(1-total);a.setEffectiveWeight(w);addFace(states[i],w);});
      for (const r of reactions) {
        r.action.setEffectiveWeight(r.weight*scale);
        addFace(r.name,r.weight*scale);
      }
      mixer.update(dt);
      reactions=reactions.filter(r=>{
        if (r.retired===null ? r.age<3 : clock-r.retired<.35) return true;
        r.action.stop();
        mixer.uncacheClip(r.clip);
        return false;
      });
      const blink=Math.max(0,1-Math.abs((clock+.45)%3.9-3.5)/.085);
      facial.blink=blink;
      for(const name of expressions) vrm.expressionManager?.setValue(name,facial[name]||0);
      vrm.update(Math.min(.067,dt));
      canvas.dataset.vrmState=state;
      canvas.dataset.vrmReaction=reactions.find(r=>r.retired===null)?.name||"";
      canvas.dataset.clock=clock.toFixed(3);
      renderer.render(scene,camera);
    }
    function setState(name, immediate=false) {
      if(!states.includes(name)||name===state) return;
      from=[...weights]; state=name; elapsed=0;
      if(immediate) elapsed=.50;
    }
    function react(name) {
      if (!clips[name] || states.includes(name)) return;
      for (const r of reactions) {
        if (r.retired!==null) continue;
        r.retired=clock; r.stopWeight=r.weight;
      }
      const clip=clips[name].clone();
      const action=mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce,1);
      action.clampWhenFinished=true;
      action.setEffectiveTimeScale(clip.duration/3).setEffectiveWeight(0).play();
      reactions.push({name,clip,action,age:0,weight:0,retired:null,stopWeight:0});
    }
    stage.replaceChildren(canvas);
    function dispose() {
      if(disposed) return;
      disposed=true;
      observer?.disconnect();
      mixer.stopAllAction(); mixer.uncacheRoot(vrm.scene);
      VRMUtils.deepDispose(vrm.scene);
      renderer.dispose(); renderer.forceContextLoss();
      canvas.remove();
    }
    observer=new ResizeObserver(resize);
    observer.observe(stage);
    // Initialize the pose before presenting the first frame.
    resize();
    update(0);
    canvas.dataset.vrm="ready";
    return {update,setState,react,dispose};
  } catch (error) {
    observer?.disconnect();
    if(vrm) VRMUtils.deepDispose(vrm.scene);
    renderer?.dispose(); renderer?.forceContextLoss();
    throw error;
  }
}
