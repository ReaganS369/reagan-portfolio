// Pose data for the v4 rig. Poses are authored as a few angles plus hand
// targets; a small forward-kinematics pass turns the targets into plain joint
// numbers, which is all that ends up in character-v4-poses.json.
import { r1, walk } from './lib.mjs';
import { PV } from './outfits.mjs';

// 2D affine [a b c d e f]
const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const rot = (deg, px, py) => {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py];
};
const tr = (x, y) => [1, 0, 0, 1, x, y];
const ap = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const inv = (m) => {
  const det = m[0] * m[3] - m[1] * m[2];
  return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
};
const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function buildPoses(tree) {
  // joint id -> { pivot, parent joint id }
  const J = {};
  walk(tree, (n, parents) => {
    if (!n.joint) return;
    const p = [...parents].reverse().find((q) => q.joint);
    J[n.attrs.id] = { pivot: n.pivot, parent: p ? p.attrs.id : null };
  });
  const local = (pose, id) => {
    const j = pose.joints[id] || {};
    const [px, py] = J[id].pivot;
    return mul(tr(j.x || 0, j.y || 0), rot(j.rotate || 0, px, py));
  };
  /** World matrix of a joint, including its own transform. */
  const world = (pose, id) => (id ? mul(world(pose, J[id].parent), local(pose, id)) : [1, 0, 0, 1, 0, 0]);
  const set = (pose, id, v) => {
    pose.joints[id] = { ...(pose.joints[id] || {}), ...v };
  };

  /**
   * Point an arm: elbow and wrist targets in character coordinates.
   * If the elbow target is closer to the shoulder than the upper arm is long,
   * the upper sleeve is foreshortened (scaleY about the shoulder) and the
   * elbow joint is slid up by the same amount.
   */
  const aimArm = (pose, side, elbowT, wristT) => {
    const sh = `joint-${side}-shoulder`;
    const elb = `joint-${side}-elbow`;
    const S = PV.shoulder[side];
    const e = PV.elbow[side];
    const w = PV.wrist[side];
    const Mp = world(pose, J[sh].parent);
    const El = ap(inv(Mp), elbowT);
    const dx = e[0] - S[0];
    const dy = e[1] - S[1];
    const d = dist(El, S);
    const k = Math.min(1, Math.sqrt(Math.max(d * d - dx * dx, 1)) / dy);
    const ek = [e[0], S[1] + dy * k];
    const t1 = wrap(ang(S, El) - ang(S, ek));
    set(pose, sh, { rotate: t1 });
    const slide = dy * (k - 1);
    if (k < 0.995) pose.segments[`${side}-sleeve-upper`] = { scaleY: k };
    set(pose, elb, k < 0.995 ? { y: slide } : {});
    const Me = mul(mul(Mp, local(pose, sh)), tr(0, k < 0.995 ? slide : 0));
    const Wl = ap(inv(Me), wristT);
    set(pose, elb, { rotate: wrap(ang(e, Wl) - ang(e, w)) });
  };

  /**
   * Two-bone leg: put the foot joint on a target (character coordinates).
   * knee = +1 bends the knee to the screen-right of the hip-foot line, -1 to the left.
   */
  const aimLeg = (pose, side, footT, knee = 1) => {
    const hip = `joint-${side}-hip`;
    const H = PV.hip[side];
    const K = PV.knee[side];
    const F = PV.foot[side];
    const Mp = world(pose, J[hip].parent);
    const T = ap(inv(Mp), footT);
    const l1 = dist(H, K);
    const l2 = dist(K, F);
    const d = Math.min(dist(H, T), l1 + l2 - 0.5);
    const a = (Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * 180) / Math.PI;
    const thigh = ang(H, T) - knee * a; // screen-right of a downward line is a smaller angle
    const t1 = wrap(thigh - ang(H, K));
    set(pose, hip, { rotate: t1 });
    const Kw = ap(rot(t1, H[0], H[1]), K);
    const t2 = wrap(ang(Kw, T) - ang(K, F) - t1);
    set(pose, `joint-${side}-knee`, { rotate: t2 });
  };

  /** Rotate the foot so it sits at a given world angle (0 = as drawn, flat). */
  const footWorld = (pose, side, deg) => {
    let total = 0;
    for (let id = `joint-${side}-ankle`; id; id = J[id].parent) total += pose.joints[id]?.rotate || 0;
    set(pose, `joint-${side}-foot`, { rotate: wrap(deg - total) });
  };

  const poses = {};
  const define = (name, hands, note, fn) => {
    const pose = { joints: {}, segments: {}, hands };
    fn(pose);
    const joints = {};
    for (const [id, v] of Object.entries(pose.joints)) {
      const o = {};
      if (v.rotate && Math.abs(v.rotate) >= 0.05) o.rotate = r1(v.rotate);
      if (v.x && Math.abs(v.x) >= 0.05) o.x = r1(v.x);
      if (v.y && Math.abs(v.y) >= 0.05) o.y = r1(v.y);
      if (Object.keys(o).length) joints[id] = o;
    }
    const segments = Object.fromEntries(Object.entries(pose.segments).map(([id, v]) => [id, { scaleY: Math.round(v.scaleY * 1000) / 1000 }]));
    poses[name] = { note, joints, segments, hands, ...(pose.anchors ? { anchors: pose.anchors } : {}) };
    if (process.env.DEBUG_POSE === name || process.env.DEBUG_POSE === 'all') {
      const p = { joints, segments, hands };
      console.log(`-- ${name}`);
      for (const id of Object.keys(J)) {
        if (!/shoulder|elbow|wrist|hip|knee|ankle|foot|head/.test(id) || /thumb|index|middle|ring|little/.test(id)) continue;
        const pt = ap(world(p, id), J[id].pivot);
        console.log(`   ${id.padEnd(22)} ${pt.map((v) => v.toFixed(0)).join(', ')}`);
      }
    }
  };

  define('idle', { left: 'pocket', right: 'pocket' }, 'Rest pose, exactly as the rig file is drawn: hands in the pockets.', () => {});

  define('thinking', { left: 'pocket', right: 'curl' }, 'Screen-right hand curled under the chin, elbow tucked in front of the ribs (upper sleeve foreshortened). Other hand stays in the pocket.', (p) => {
    set(p, 'joint-torso', { rotate: -1 });
    set(p, 'joint-neck', { rotate: 1.5 });
    set(p, 'joint-head', { rotate: 3.5 });
    aimArm(p, 'right', [372, 650], [318, 487]);
    set(p, 'joint-right-wrist', { rotate: 14 });
  });

  define('listening', { left: 'pocket', right: 'curl' }, 'Head tilted, weight eased onto one side, screen-right hand out of the pocket and hanging relaxed.', (p) => {
    set(p, 'joint-pelvis', { rotate: 1 });
    set(p, 'joint-torso', { rotate: 1.5 });
    set(p, 'joint-neck', { rotate: -3 });
    set(p, 'joint-head', { rotate: -5 });
    set(p, 'joint-left-hip', { rotate: -1 });
    set(p, 'joint-right-hip', { rotate: -1 });
    set(p, 'joint-right-shoulder', { rotate: 5 });
    set(p, 'joint-right-elbow', { rotate: -9 });
    set(p, 'joint-right-wrist', { rotate: -8 });
  });

  define('presenting', { left: 'open', right: 'pocket' }, 'Screen-left arm swung out and down with an open palm, as if offering what is beside him. Mirror the arm entries for the other side.', (p) => {
    set(p, 'joint-torso', { rotate: -1.5 });
    set(p, 'joint-neck', { rotate: -1 });
    set(p, 'joint-head', { rotate: -3 });
    set(p, 'joint-left-shoulder', { rotate: 16 });
    set(p, 'joint-left-elbow', { rotate: 36 });
    set(p, 'joint-left-wrist', { rotate: -18 });
    set(p, 'joint-left-thumb', { rotate: 14 });
    set(p, 'joint-left-index', { rotate: -5 });
    set(p, 'joint-left-ring', { rotate: 4 });
    set(p, 'joint-left-little', { rotate: 9 });
  });

  define('wave', { left: 'pocket', right: 'open' }, 'Screen-right forearm raised beside the head, palm forward. Swing joint-right-elbow by about plus or minus 10 degrees to wave.', (p) => {
    set(p, 'joint-torso', { rotate: 1 });
    set(p, 'joint-head', { rotate: 3 });
    set(p, 'joint-right-shoulder', { rotate: -34 });
    set(p, 'joint-right-elbow', { rotate: -141 });
    set(p, 'joint-right-wrist', { rotate: 8 });
    set(p, 'joint-right-thumb', { rotate: -16 });
    set(p, 'joint-right-index', { rotate: -7 });
    set(p, 'joint-right-ring', { rotate: 6 });
    set(p, 'joint-right-little', { rotate: 13 });
  });

  define('relaxed', { left: 'relaxed', right: 'relaxed' }, 'Calm, friendly stand: both arms hang loosely beside the thighs, clear of the pockets, with the elbows softly bent. Both hands use the relaxed side-view shape: palms towards the thighs, thumbs forward, fingers loosely open. No hand in a pocket.', (p) => {
    set(p, 'joint-torso', { rotate: 0.5 });
    set(p, 'joint-neck', { rotate: 1 });
    set(p, 'joint-head', { rotate: 2 });
    // upper arms eased a touch out, forearms hanging straight down from a soft bend at the elbow
    aimArm(p, 'left', [87, 741], [82, 912]);
    set(p, 'joint-left-wrist', { rotate: 3 });
    aimArm(p, 'right', [452, 742], [457, 912]);
    set(p, 'joint-right-wrist', { rotate: -3 });
  });

  define('t-pose', { left: 'open', right: 'open' }, 'T-pose for the /stats body explorer: both arms straight out to the sides at shoulder height, open hands, fingers pointing away from the body, palms forward. Head and legs as in idle.', (p) => {
    // straight arms: elbow and wrist on one horizontal line through the shoulder
    const [lx, ly] = PV.shoulder.left;
    const [rx, ry] = PV.shoulder.right;
    const up = { left: dist(PV.shoulder.left, PV.elbow.left), right: dist(PV.shoulder.right, PV.elbow.right) };
    const fo = { left: dist(PV.elbow.left, PV.wrist.left), right: dist(PV.elbow.right, PV.wrist.right) };
    aimArm(p, 'left', [lx - up.left, ly], [lx - up.left - fo.left, ly]);
    aimArm(p, 'right', [rx + up.right, ry], [rx + up.right + fo.right, ry]);
  });

  define(
    'leaning',
    { left: 'curl', right: 'pocket' },
    'Leaning to the screen-left: weight on the screen-left leg, screen-left elbow out at chest height on a ledge (the ledge top is at the underside of that elbow), forearm lying along it, screen-right leg crossed in front with the toe down.',
    (p) => {
      // the whole figure tips about the feet, so the ground contact stays put
      set(p, 'joint-pelvis', { rotate: -4.5, x: -62, y: 2 });
      set(p, 'joint-torso', { rotate: -2.5 });
      set(p, 'joint-neck', { rotate: 3 });
      set(p, 'joint-head', { rotate: 3.5 });
      // standing leg stays in line with the body, boot flat on the ground
      footWorld(p, 'left', 0);
      // crossing leg: swings across in front, knee soft, toe on the ground
      aimLeg(p, 'right', [116, 1662], 1);
      footWorld(p, 'right', 30);
      aimArm(p, 'left', [-150, 644], [20, 628]);
      set(p, 'joint-left-wrist', { rotate: 10 });
      // where the ledge meets the sleeve, in rig viewBox units (character origin is 192, 15;
      // the formal sleeve is 29 thick at the elbow, the bare casual arm about 3 less)
      p.anchors = { ledge: { x: -150 + 192, y: 644 + 29 + 15 } };
      set(p, 'joint-coat-tail-left', { rotate: 4 });
      set(p, 'joint-coat-tail-right', { rotate: 5 });
    },
  );

  return {
    version: 4,
    appliesTo: ['formal/character-v4-rig.svg', 'casual/character-v4-rig.svg'],
    format: {
      joints: 'Keyed by joint id. For each: transform = translate(x, y) then rotate(rotate) about the joint\'s data-pivot-x / data-pivot-y. Degrees, positive is clockwise on screen. x / y are rig px in the parent joint\'s space; unlisted joints stay at 0. Finger joint pivots are in hand-local units.',
      segments: 'Foreshortening for a sleeve leaf: scale its y by scaleY about its own data-pivot-y (the shoulder), in the shoulder joint\'s space. The matching slide is already in the child elbow joint\'s y.',
      hands: 'Hand shape per screen side: "pocket" shows #pocket-hand-{side}, "open" shows #hand-{side} (finger joints), "curl" shows #hand-{side}-curl, "relaxed" shows #hand-{side}-relaxed (side view, palm to the thigh). Hide the others with display="none".',
      sides: 'left / right are screen sides, as in the rig ids.',
      feet: 'Turn feet with joint-{side}-foot (the real ankle). joint-{side}-ankle is the v3 boot-top joint, kept for compatibility: leave it at 0.',
      anchors: 'Optional points in rig viewBox units to line a pose up with the page, e.g. leaning.anchors.ledge is where the top of the ledge touches the underside of the elbow.',
    },
    poses,
  };
}
