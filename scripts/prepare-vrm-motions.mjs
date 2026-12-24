// Convert the CMU BVH recordings into compact, normalized VRM quaternion clips.
// Input: BVH files in downloads/vrm. First frame is the reference T-pose.
import { readFileSync, writeFileSync } from "node:fs";
import { Vector3, Quaternion, AnimationMixer } from "three";
import { BVHLoader } from "three/addons/loaders/BVHLoader.js";

const excerpts = [
  ["even", "111_28", 13.85, 15.7, .35, 97],
  ["behind", "79_71", 4.55, 5.95, .35, 9],
  ["ahead", "111_28", 9.9, 12.95, .45, 97],
  ["good", "79_73", .55, 3.35, 0, -5],
  ["bad", "79_70", .62, 2.85, 0, -3],
  ["win", "79_69", .65, 2.65, 0, -5],
  ["lose", "79_71", .75, 3.62, 0, -4],
];
const bones = [
  ["hips", "Hips"], ["spine", "Spine", "hips"],
  ["chest", "Spine1", "spine"], ["neck", "Neck1", "chest"],
  ["head", "Head", "neck"],
  ...["left", "right"].flatMap(side => {
    const s = side[0].toUpperCase() + side.slice(1);
    return [
      [side+"Shoulder", s+"Shoulder", "chest"],
      [side+"UpperArm", s+"Arm", side+"Shoulder"],
      [side+"LowerArm", s+"ForeArm", side+"UpperArm"],
      [side+"Hand", s+"Hand", side+"LowerArm"],
      [side+"UpperLeg", s+"UpLeg", "hips"],
      [side+"LowerLeg", s+"Leg", side+"UpperLeg"],
      [side+"Foot", s+"Foot", side+"LowerLeg"],
    ];
  }),
];
const fps = 24, data = { fps, bones:bones.map(b=>b[0]), clips:{} };
for (const [name, file, from, to, seam, yaw] of excerpts) {
  const {skeleton, clip} = new BVHLoader().parse(readFileSync("downloads/vrm/"+file+".bvh","utf8"));
  const root = skeleton.bones[0], lookup = Object.fromEntries(skeleton.bones.map(b=>[b.name,b]));
  const mixer = new AnimationMixer(root);
  const action = mixer.clipAction(clip);
  action.play();
  mixer.setTime(0); root.updateMatrixWorld(true);
  const rest = Object.fromEntries(bones.map(([id,b])=>[id,lookup[b].getWorldQuaternion(new Quaternion()).invert()]));
  const orient = new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw*Math.PI/180);
  function sample(t) {
    mixer.setTime(t); root.updateMatrixWorld(true);
    const world = {};
    return bones.map(([id,b,parent]) => {
      const q = orient.clone().multiply(lookup[b].getWorldQuaternion(new Quaternion())).multiply(rest[id]);
      world[id] = q;
      return parent ? world[parent].clone().invert().multiply(q) : q;
    });
  }
  const duration = to-from-seam, frames=Math.ceil(duration*fps)+1;
  const packed = Buffer.alloc(frames*bones.length*8);
  const prev = [];
  for(let f=0;f<frames;f++) {
    const t=duration*f/(frames-1);
    let pose=sample(from+t);
    if(seam && t<seam) {
      const w=t/seam, tail=sample(to-seam+t);
      pose=tail.map((q,i)=>q.slerp(pose[i],w*w*(3-2*w)));
    }
    for(let i=0;i<bones.length;i++) {
      const q=pose[i];
      const sign=prev[i]&&q.dot(prev[i])<0?-1:1;
      q.set(q.x*sign,q.y*sign,q.z*sign,q.w*sign);
      q.toArray().forEach((v,c)=>packed.writeInt16LE(Math.round(v*32767),(f*bones.length+i)*8+c*2));
      prev[i]=q;
    }
  }
  // The final frame of a loop must match its first frame, including sign.
  if(seam) packed.copy(packed,(frames-1)*bones.length*8,0,bones.length*8);
  data.clips[name]={ duration, frames, rotations:packed.toString("base64") };
}
writeFileSync("app/vrm/motions.json",JSON.stringify(data)+"\n");
