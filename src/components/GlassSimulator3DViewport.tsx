import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  GlassSpec,
  OutdoorConditions,
  SimulatedRoomMetrics,
  WeatherPresetId,
} from '../data/glassSimulatorData';

export interface ViewportRoomProps {
  glass: GlassSpec;
  metrics: SimulatedRoomMetrics;
}

interface GlassSimulator3DViewportProps {
  compareMode: boolean;
  weatherPreset: WeatherPresetId;
  outdoor: OutdoorConditions;
  roomA: ViewportRoomProps;
  roomB: ViewportRoomProps;
  resetCameraSignal: number;
}

// Reusable scratch colors to avoid per-frame allocations
const _tmpColor = new THREE.Color();
const _skinCool = new THREE.Color(0xdca88a);
const _skinWarm = new THREE.Color(0xe59c7e);
const _cheekFlush = new THREE.Color(0xe86b66);
const _cheekChill = new THREE.Color(0xcaa8a8);
const _cheekNormal = new THREE.Color(0xdf8f84);

interface HumanRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  chest: THREE.Mesh;
  neck: THREE.Mesh;
  head: THREE.Group;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  browL: THREE.Mesh;
  browR: THREE.Mesh;
  cheekL: THREE.Mesh;
  cheekR: THREE.Mesh;
  cheekMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  smileArc: THREE.Mesh;
  frownArc: THREE.Mesh;
  openMouth: THREE.Mesh;
  sweatDrops: THREE.Mesh[];
  breathPuff: THREE.Mesh;
  breathMat: THREE.MeshBasicMaterial;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  handFan: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
}

interface PetRig {
  root: THREE.Group;
  body: THREE.Group;
  chest: THREE.Mesh;
  head: THREE.Group;
  earL: THREE.Group;
  earR: THREE.Group;
  tailBase: THREE.Group;
  tailTip: THREE.Group;
  tongue: THREE.Mesh;
  legs: { hip: THREE.Group; knee: THREE.Group }[];
}

interface RoomSceneController {
  scene: THREE.Scene;
  skyBackdropMat: THREE.MeshBasicMaterial;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  indoorWarmLight: THREE.PointLight;
  lampShadeMat: THREE.MeshStandardMaterial;
  floorSunPatchMat: THREE.MeshBasicMaterial;
  floorSunPatch: THREE.Mesh;
  glassPanes: THREE.Mesh[];
  glassMaterial: THREE.MeshStandardMaterial;
  frostMaterial: THREE.MeshBasicMaterial;
  sunIncomingGroup: THREE.Group;
  sunReflectedGroup: THREE.Group;
  sunPenetratingGroup: THREE.Group;
  rainLines: THREE.LineSegments;
  rainPositions: Float32Array;
  puddleRipples: THREE.Mesh[];
  outerNoiseRings: THREE.Mesh[];
  innerNoiseRings: THREE.Mesh[];
  human: HumanRig;
  pet: PetRig;
  update: (
    time: number,
    delta: number,
    room: ViewportRoomProps,
    weather: WeatherPresetId,
    outdoor: OutdoorConditions
  ) => void;
  dispose: () => void;
}

function createHumanRig(): HumanRig {
  const root = new THREE.Group();
  root.scale.setScalar(1.16); // Prominent human presence in room

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdca88a,
    roughness: 0.62,
    metalness: 0.02,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xdf8f84,
    roughness: 0.72,
    metalness: 0.0,
    transparent: true,
    opacity: 0.35,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xc86446, // Warm terracotta linen shirt
    roughness: 0.82,
    metalness: 0.03,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xeee8dc,
    roughness: 0.75,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x2a3b47, // Deep slate indigo trousers
    roughness: 0.86,
    metalness: 0.04,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xf2eee6,
    roughness: 0.6,
    metalness: 0.05,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x6b4b35,
    roughness: 0.85,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x2b1e19,
    roughness: 0.78,
    metalness: 0.04,
  });
  const featureMat = new THREE.MeshBasicMaterial({ color: 0x1a1c19 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x3b2820 });
  const mouthInteriorMat = new THREE.MeshBasicMaterial({ color: 0x7c2d2d });
  const sweatMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85,
  });
  const breathMat = new THREE.MeshBasicMaterial({
    color: 0xeaf4fb,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  // Pelvis anchor (y = 0.68)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.68, 0);
  root.add(pelvis);

  const hipMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.12, 6, 12), pantsMat);
  hipMesh.rotation.z = Math.PI / 2;
  pelvis.add(hipMesh);

  // Articulated Legs (Hip -> Thigh -> Knee -> Shin -> Sneaker)
  const thighGeo = new THREE.CapsuleGeometry(0.068, 0.2, 6, 10);
  const shinGeo = new THREE.CapsuleGeometry(0.056, 0.22, 6, 10);
  const shoeGeo = new THREE.BoxGeometry(0.115, 0.075, 0.22);
  const soleGeo = new THREE.BoxGeometry(0.12, 0.022, 0.23);

  const createLeg = (xOffset: number) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, -0.02, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.15;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.32, 0);
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.position.y = -0.16;
    knee.add(shin);

    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.315, 0.045);
    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.set(0, -0.042, 0);
    shoe.add(sole);
    knee.add(shoe);

    hip.add(knee);
    pelvis.add(hip);
    return { hip, knee };
  };

  const leftLeg = createLeg(-0.095);
  const rightLeg = createLeg(0.095);

  // Upper Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.05, 0);
  pelvis.add(torso);

  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.25, 8, 14), shirtMat);
  chest.scale.set(1.12, 1, 0.72);
  chest.position.y = 0.21;
  torso.add(chest);

  // Crisp shirt collar & button placket
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.02, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.42, 0.01);
  torso.add(collar);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.11, 10), skinMat);
  neck.position.set(0, 0.45, 0);
  torso.add(neck);

  // Expressive Head
  const head = new THREE.Group();
  head.position.set(0, 0.61, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), skinMat);
  skull.scale.set(0.95, 1.06, 0.98);
  head.add(skull);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.scale.set(0.55, 1.05, 0.75);
  earL.position.set(-0.148, -0.005, 0);
  const earR = earL.clone();
  earR.position.x = 0.148;
  head.add(earL, earR);

  // Sculpted Hair
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.163, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCrown.position.set(0, 0.02, -0.012);
  hairCrown.rotation.x = -0.22;
  head.add(hairCrown);

  const hairFront = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.14, 6, 10), hairMat);
  hairFront.rotation.z = Math.PI / 2 + 0.18;
  hairFront.position.set(-0.02, 0.118, 0.095);
  head.add(hairFront);

  // Nose
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.032, 6, 8), skinMat);
  nose.rotation.x = -0.28;
  nose.position.set(0, -0.01, 0.152);
  head.add(nose);

  // Eyes (sclera + iris + blinking eyelid)
  const createEye = (x: number) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeWhiteMat);
    sclera.scale.set(1.05, 0.9, 0.55);
    sclera.position.set(x, 0.022, 0.136);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), irisMat);
    iris.position.set(x, 0.022, 0.144);
    const eyelid = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.044, 0.022), skinMat);
    eyelid.position.set(x, 0.022, 0.142);
    eyelid.scale.y = 0.05;
    head.add(sclera, iris, eyelid);
    return eyelid;
  };
  const eyelidL = createEye(-0.052);
  const eyelidR = createEye(0.052);

  // Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.008, 0.038, 4, 6);
  const browL = new THREE.Mesh(browGeo, hairMat);
  browL.rotation.z = Math.PI / 2;
  browL.position.set(-0.052, 0.058, 0.138);
  const browR = new THREE.Mesh(browGeo, hairMat);
  browR.rotation.z = Math.PI / 2;
  browR.position.set(0.052, 0.058, 0.138);
  head.add(browL, browR);

  // Cheeks (blush in comfort, flushed red in heat)
  const cheekGeo = new THREE.SphereGeometry(0.028, 8, 8);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.scale.set(1.2, 0.8, 0.35);
  cheekL.position.set(-0.082, -0.025, 0.128);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.scale.set(1.2, 0.8, 0.35);
  cheekR.position.set(0.082, -0.025, 0.128);
  head.add(cheekL, cheekR);

  // Mouth states
  const smileGeo = new THREE.TorusGeometry(0.036, 0.007, 6, 12, Math.PI);
  const smileArc = new THREE.Mesh(smileGeo, featureMat);
  smileArc.position.set(0, -0.048, 0.144);
  smileArc.rotation.z = Math.PI;
  const frownArc = new THREE.Mesh(smileGeo, featureMat);
  frownArc.position.set(0, -0.075, 0.142);
  const openMouth = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mouthInteriorMat);
  openMouth.scale.set(1.1, 0.75, 0.45);
  openMouth.position.set(0, -0.062, 0.143);
  openMouth.visible = false;
  head.add(smileArc, frownArc, openMouth);

  // Sweat droplets for overheated state
  const sweatDrops = [0, 1].map((idx) => {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), sweatMat);
    drop.scale.set(0.75, 1.35, 0.75);
    drop.position.set(idx === 0 ? 0.115 : -0.11, 0.045, 0.105);
    drop.visible = false;
    head.add(drop);
    return drop;
  });

  // Cold breath vapour puff
  const breathPuff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), breathMat);
  breathPuff.position.set(0, -0.06, 0.22);
  head.add(breathPuff);

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  const upperArmGeo = new THREE.CapsuleGeometry(0.048, 0.16, 6, 8);
  const forearmGeo = new THREE.CapsuleGeometry(0.041, 0.16, 6, 8);
  const handGeo = new THREE.SphereGeometry(0.044, 8, 8);

  const createArm = (xOffset: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 0.37, 0);
    const upperArm = new THREE.Mesh(upperArmGeo, shirtMat);
    upperArm.position.y = -0.11;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.23, 0);
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.11;
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.scale.set(0.95, 1.15, 0.75);
    hand.position.y = -0.235;
    elbow.add(forearm, hand);

    shoulder.add(elbow);
    torso.add(shoulder);
    return { shoulder, elbow, hand };
  };

  const leftArm = createArm(-0.215);
  const rightArm = createArm(0.215);

  // Colourful Paper Hand Fan held in Right Hand during Hot weather
  const handFan = new THREE.Group();
  handFan.position.set(0, -0.24, 0.03);
  const fanRibMat = new THREE.MeshStandardMaterial({ color: 0x8f5b34, roughness: 0.7 });
  const fanLeafMat = new THREE.MeshStandardMaterial({
    color: 0xe68a2e, // Warm saffron-amber hand fan
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const fanLeaf = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 12, Math.PI * 0.18, Math.PI * 0.64),
    fanLeafMat
  );
  fanLeaf.position.y = 0.02;
  const fanStick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.012), fanRibMat);
  fanStick.position.y = -0.015;
  handFan.add(fanLeaf, fanStick);
  handFan.visible = false;
  rightArm.elbow.add(handFan);

  return {
    root,
    pelvis,
    torso,
    chest,
    neck,
    head,
    eyelidL,
    eyelidR,
    browL,
    browR,
    cheekL,
    cheekR,
    cheekMat,
    skinMat,
    smileArc,
    frownArc,
    openMouth,
    sweatDrops,
    breathPuff,
    breathMat,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    handFan,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
  };
}

function createPetRig(): PetRig {
  const root = new THREE.Group();
  root.scale.setScalar(1.22); // Larger, lifelike companion dog

  const furMat = new THREE.MeshStandardMaterial({
    color: 0xd99b52, // Warm golden fur
    roughness: 0.82,
    metalness: 0.02,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xf4dec0, // Soft cream chest/muzzle
    roughness: 0.85,
  });
  const earMat = new THREE.MeshStandardMaterial({
    color: 0x8f5629,
    roughness: 0.86,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x9b2028,
    roughness: 0.45,
    metalness: 0.12,
  });
  const tagMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.75,
  });
  const noseMat = new THREE.MeshBasicMaterial({ color: 0x181c19 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tongueMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

  const body = new THREE.Group();
  body.position.set(0, 0.24, 0);
  root.add(body);

  // Organic rounded capsule body
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.26, 8, 12), furMat);
  torso.rotation.x = Math.PI / 2;
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), bellyMat);
  chest.scale.set(0.92, 0.96, 0.95);
  chest.position.set(0, -0.01, 0.14);
  body.add(chest);

  // Red collar + gold tag
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 8, 14), collarMat);
  collar.position.set(0, 0.04, 0.175);
  collar.rotation.x = 0.65;
  const tag = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), tagMat);
  tag.position.set(0, -0.055, 0.23);
  body.add(collar, tag);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.155, 0.23);
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), furMat);
  skull.scale.set(1.02, 0.95, 1.04);
  head.add(skull);

  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.055, 6, 10), bellyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.028, 0.1);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), noseMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.012, 0.156);
  head.add(nose);

  const createDogEye = (x: number) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), noseMat);
    eye.position.set(x, 0.032, 0.096);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), eyeWhiteMat);
    glint.position.set(x + 0.005, 0.038, 0.111);
    head.add(eye, glint);
  };
  createDogEye(-0.048);
  createDogEye(0.048);

  // Floppy Articulated Ears
  const earGeo = new THREE.CapsuleGeometry(0.03, 0.08, 6, 8);
  const earL = new THREE.Group();
  earL.position.set(-0.105, 0.045, -0.01);
  const earMeshL = new THREE.Mesh(earGeo, earMat);
  earMeshL.position.set(-0.01, -0.045, 0);
  earMeshL.rotation.z = 0.25;
  earL.add(earMeshL);

  const earR = new THREE.Group();
  earR.position.set(0.105, 0.045, -0.01);
  const earMeshR = new THREE.Mesh(earGeo, earMat);
  earMeshR.position.set(0.01, -0.045, 0);
  earMeshR.rotation.z = -0.25;
  earR.add(earMeshR);
  head.add(earL, earR);

  // Panting Tongue
  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.04, 4, 8), tongueMat);
  tongue.position.set(0, -0.072, 0.128);
  tongue.rotation.x = 0.3;
  tongue.visible = false;
  head.add(tongue);

  // Two-segment articulated wagging tail
  const tailBase = new THREE.Group();
  tailBase.position.set(0, 0.07, -0.19);
  const tailSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 6, 8), earMat);
  tailSeg1.position.set(0, 0.055, -0.035);
  tailSeg1.rotation.x = -0.55;
  tailBase.add(tailSeg1);

  const tailTip = new THREE.Group();
  tailTip.position.set(0, 0.105, -0.07);
  const tailSeg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.09, 6, 8), furMat);
  tailSeg2.position.set(0, 0.045, -0.02);
  tailSeg2.rotation.x = -0.35;
  tailTip.add(tailSeg2);
  tailBase.add(tailTip);
  body.add(tailBase);

  // 4 Articulated Legs with Paws
  const legOffsets: [number, number, number][] = [
    [-0.072, -0.08, 0.13],
    [0.072, -0.08, 0.13],
    [-0.072, -0.08, -0.13],
    [0.072, -0.08, -0.13],
  ];
  const upperGeo = new THREE.CapsuleGeometry(0.031, 0.07, 6, 8);
  const lowerGeo = new THREE.CapsuleGeometry(0.025, 0.065, 6, 8);
  const pawGeo = new THREE.SphereGeometry(0.032, 8, 8);

  const legs = legOffsets.map(([x, y, z]) => {
    const hip = new THREE.Group();
    hip.position.set(x, y, z);
    const upper = new THREE.Mesh(upperGeo, furMat);
    upper.position.y = -0.04;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.085, 0);
    const lower = new THREE.Mesh(lowerGeo, bellyMat);
    lower.position.y = -0.04;
    const paw = new THREE.Mesh(pawGeo, bellyMat);
    paw.scale.set(1, 0.65, 1.25);
    paw.position.set(0, -0.082, 0.014);
    knee.add(lower, paw);

    hip.add(knee);
    body.add(hip);
    return { hip, knee };
  });

  return { root, body, chest, head, earL, earR, tailBase, tailTip, tongue, legs };
}

function createRoomScene(): RoomSceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xebf2f7);
  scene.fog = new THREE.Fog(0xebf2f7, 13, 28);

  const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0xd8c3a5, 1.15);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.55);
  keyLight.position.set(4.2, 6.4, 5.2);
  scene.add(keyLight);

  const indoorWarmLight = new THREE.PointLight(0xffdfb0, 0.85, 10);
  indoorWarmLight.position.set(-1.35, 2.25, -1.1);
  scene.add(indoorWarmLight);

  // Colourful exterior sky backdrop behind the terrace view
  const skyBackdropMat = new THREE.MeshBasicMaterial({
    color: 0x87c5eb,
    side: THREE.DoubleSide,
  });
  const skyWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), skyBackdropMat);
  skyWall.position.set(0, 2.4, 5.8);
  scene.add(skyWall);

  // Architectural Room Cutaway
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  // Warm Honey-Teak Oak Floor
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xd5b185,
    roughness: 0.68,
    metalness: 0.04,
  });
  const indoorFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 3.5), floorMat);
  indoorFloor.position.set(0, -0.07, -0.45);
  roomGroup.add(indoorFloor);

  // Subtle floorboard groove lines for realism
  const plankMat = new THREE.MeshBasicMaterial({
    color: 0xb78f63,
    transparent: true,
    opacity: 0.45,
  });
  [-1.6, -0.9, -0.2, 0.5, 1.2, 1.8].forEach((px) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.004, 3.45), plankMat);
    line.position.set(px, 0.002, -0.45);
    roomGroup.add(line);
  });

  // Colourful Botanical Sage & Terracotta Border Rug
  const rugBaseMat = new THREE.MeshStandardMaterial({
    color: 0xc5d6c7, // Rich botanical sage
    roughness: 0.95,
  });
  const rugBorderMat = new THREE.MeshStandardMaterial({
    color: 0xc86d51, // Terracotta accent border
    roughness: 0.92,
  });
  const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.018, 1.9), rugBorderMat);
  rugBorder.position.set(-0.15, 0.009, -0.35);
  const rugInner = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.022, 1.6), rugBaseMat);
  rugInner.position.set(-0.15, 0.011, -0.35);
  roomGroup.add(rugBorder, rugInner);

  // Floor Sunlight Heat Patch (glows bright amber on high-SHGC glass!)
  const floorSunPatchMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const floorSunPatch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.85), floorSunPatchMat);
  floorSunPatch.rotation.x = -Math.PI / 2;
  floorSunPatch.position.set(0, 0.025, 0.15);
  roomGroup.add(floorSunPatch);

  // Exterior Timber Deck + Lawn Garden Edge beyond the glass
  const terraceMat = new THREE.MeshStandardMaterial({
    color: 0xb99d7c,
    roughness: 0.84,
  });
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.55), terraceMat);
  terrace.position.set(0, -0.08, 2.08);
  roomGroup.add(terrace);

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x5c8d58, // Vibrant garden grass strip outside deck
    roughness: 0.92,
  });
  const gardenStrip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 1.3), grassMat);
  gardenStrip.position.set(0, -0.1, 3.4);
  roomGroup.add(gardenStrip);

  // Exterior Lush Bushes / Palms on Terrace Edge
  const bushMat1 = new THREE.MeshStandardMaterial({ color: 0x457d4d, roughness: 0.78 });
  const bushMat2 = new THREE.MeshStandardMaterial({ color: 0x6ba368, roughness: 0.75 });
  const outdoorPotMat = new THREE.MeshStandardMaterial({ color: 0xb45d3f, roughness: 0.72 });
  [
    { x: -1.75, z: 2.55, s: 1.0 },
    { x: 1.75, z: 2.48, s: 0.92 },
  ].forEach((b) => {
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * b.s, 0.17 * b.s, 0.34, 10), outdoorPotMat);
    planter.position.set(b.x, 0.17, b.z);
    const foliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * b.s, 1), bushMat1);
    foliage1.position.set(b.x, 0.52, b.z);
    const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 * b.s, 1), bushMat2);
    foliage2.position.set(b.x + 0.12, 0.68, b.z - 0.06);
    roomGroup.add(planter, foliage1, foliage2);
  });

  // Warm Plaster Walls (Back + Left Cutaway)
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf6f3ec,
    roughness: 0.88,
  });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 0.14), wallMat);
  backWall.position.set(0, 1.4, -2.13);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 3.5), wallMat);
  leftWall.position.set(-2.13, 1.4, -0.45);
  roomGroup.add(backWall, leftWall);

  // Framed Colourful Architectural Artwork on Back Wall
  const frameArt = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.75, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x252a26, roughness: 0.5 })
  );
  frameArt.position.set(-0.65, 1.68, -2.04);
  const canvasArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xf5f1e6, roughness: 0.9 })
  );
  canvasArt.position.set(-0.65, 1.68, -2.015);
  const artCircle = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 18),
    new THREE.MeshStandardMaterial({ color: 0xc86446, roughness: 0.85 })
  );
  artCircle.position.set(-0.78, 1.72, -2.01);
  const artRect = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x4b6e58, roughness: 0.85 })
  );
  artRect.position.set(-0.46, 1.62, -2.01);
  roomGroup.add(frameArt, canvasArt, artCircle, artRect);

  // Colourful Mid-Century Sofa with Mustard & Terracotta Throw Pillows
  const sofaFabric = new THREE.MeshStandardMaterial({ color: 0x4a5d52, roughness: 0.88 }); // Deep sage-olive sofa
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.68, 0, -1.52);
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.3, 0.76), sofaFabric);
  sofaBase.position.y = 0.24;
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.18), sofaFabric);
  sofaBack.position.set(0, 0.52, -0.29);
  const sofaArmL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.76), sofaFabric);
  sofaArmL.position.set(-0.8, 0.38, 0);
  const sofaArmR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.76), sofaFabric);
  sofaArmR.position.set(0.8, 0.38, 0);
  const sofaLegMat = new THREE.MeshStandardMaterial({ color: 0x704a2b, roughness: 0.7 });
  [
    [-0.78, 0.05, 0.3],
    [0.78, 0.05, 0.3],
    [-0.78, 0.05, -0.3],
    [0.78, 0.05, -0.3],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.12, 8), sofaLegMat);
    leg.position.set(lx, ly, lz);
    sofaGroup.add(leg);
  });

  // Vibrant throw pillows
  const pillow1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.26, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xe3a73b, roughness: 0.85 }) // Mustard gold
  );
  pillow1.position.set(-0.56, 0.49, -0.14);
  pillow1.rotation.set(-0.22, 0.2, 0.12);
  const pillow2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.24, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xbe523b, roughness: 0.85 }) // Warm terracotta
  );
  pillow2.position.set(0.55, 0.48, -0.14);
  pillow2.rotation.set(-0.2, -0.25, -0.1);

  sofaGroup.add(sofaBase, sofaBack, sofaArmL, sofaArmR, pillow1, pillow2);
  roomGroup.add(sofaGroup);

  // Brass Floor Lamp next to Sofa (Glows warmly in Winter / Monsoon)
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a255,
    roughness: 0.35,
    metalness: 0.78,
  });
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfef3d6,
    emissive: 0xffc870,
    emissiveIntensity: 0.35,
    roughness: 0.8,
  });
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.76, 0, -1.68);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 14), brassMat);
  lampBase.position.y = 0.02;
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 8), brassMat);
  lampPole.position.y = 0.88;
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.26, 0.34, 14), lampShadeMat);
  lampShade.position.y = 1.76;
  lampGroup.add(lampBase, lampPole, lampShade);
  roomGroup.add(lampGroup);

  // Lush Indoor Terracotta Plant in right-back corner
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb95f42, roughness: 0.72 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x346b46, roughness: 0.6 });
  const leafBright = new THREE.MeshStandardMaterial({ color: 0x57925b, roughness: 0.58 });
  const planter = new THREE.Group();
  planter.position.set(1.58, 0, -1.58);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.38, 12), potMat);
  pot.position.y = 0.19;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.72, 6), new THREE.MeshStandardMaterial({ color: 0x5c4632 }));
  stem.position.y = 0.62;
  [
    { pos: [0, 1.02, 0], rot: [0.2, 0, 0.1], s: 1.0, mat: leafDark },
    { pos: [-0.18, 0.84, 0.1], rot: [0.4, 0.4, 0.6], s: 0.85, mat: leafBright },
    { pos: [0.18, 0.88, -0.06], rot: [-0.3, -0.2, -0.55], s: 0.88, mat: leafBright },
    { pos: [0.06, 0.72, 0.18], rot: [0.55, 0.1, -0.15], s: 0.78, mat: leafDark },
  ].forEach((l) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18 * l.s, 8, 8), l.mat);
    leaf.scale.set(1.15, 0.28, 1.45);
    leaf.position.set(l.pos[0], l.pos[1], l.pos[2]);
    leaf.rotation.set(l.rot[0], l.rot[1], l.rot[2]);
    planter.add(leaf);
  });
  planter.add(pot, stem);
  roomGroup.add(planter);

  // Architectural Aluminium Window Assembly at z = 1.28
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x252a26,
    roughness: 0.32,
    metalness: 0.76,
  });
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, 0, 1.28);
  roomGroup.add(windowGroup);

  const bottomSill = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.11, 0.18), frameMat);
  bottomSill.position.y = 0.055;
  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.11, 0.18), frameMat);
  topHeader.position.y = 2.68;
  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.74, 0.18), frameMat);
  leftJamb.position.set(-2.14, 1.37, 0);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.74, 0.18), frameMat);
  rightJamb.position.set(2.14, 1.37, 0);
  const centerMullion = new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.55, 0.15), frameMat);
  centerMullion.position.set(0, 1.37, 0);
  windowGroup.add(bottomSill, topHeader, leftJamb, rightJamb, centerMullion);

  // Multi-pane Glazing Stack
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0xc6ddd4,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const paneGeo = new THREE.PlaneGeometry(4.16, 2.52);
  const glassPanes = [-0.048, 0, 0.048].map((zPos) => {
    const pane = new THREE.Mesh(paneGeo, glassMaterial);
    pane.position.set(0, 1.37, zPos);
    pane.renderOrder = 2;
    windowGroup.add(pane);
    return pane;
  });

  // Frost Overlay for Winter condensation
  const frostMaterial = new THREE.MeshBasicMaterial({
    color: 0xeaf4fa,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const frostOverlay = new THREE.Mesh(paneGeo, frostMaterial);
  frostOverlay.position.set(0, 1.37, -0.065);
  frostOverlay.renderOrder = 3;
  windowGroup.add(frostOverlay);

  // --- Weather & Glazing Physics Effects ---
  // 1. Vivid Sun Rays (Incoming golden rays, reflected rays, penetrating heat rays)
  const rayGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.75, 8);
  const sunRayMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.88 });
  const reflectRayMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92 });
  const indoorRayMat = new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.55 });

  const sunIncomingGroup = new THREE.Group();
  const sunReflectedGroup = new THREE.Group();
  const sunPenetratingGroup = new THREE.Group();
  [-1.05, 0.0, 1.05].forEach((xOff, idx) => {
    const yBase = 1.65 + (idx % 2) * 0.22;
    const inc = new THREE.Mesh(rayGeo, sunRayMat);
    inc.position.set(xOff, yBase + 0.35, 2.08);
    inc.rotation.x = Math.PI * 0.32;
    sunIncomingGroup.add(inc);

    const ref = new THREE.Mesh(rayGeo, reflectRayMat);
    ref.position.set(xOff, yBase + 0.4, 2.1);
    ref.rotation.x = -Math.PI * 0.32;
    sunReflectedGroup.add(ref);

    const pen = new THREE.Mesh(rayGeo, indoorRayMat);
    pen.position.set(xOff, yBase - 0.5, 0.48);
    pen.rotation.x = Math.PI * 0.32;
    sunPenetratingGroup.add(pen);
  });
  scene.add(sunIncomingGroup, sunReflectedGroup, sunPenetratingGroup);

  // 2. Monsoon Rain Streaks & Deck Puddle Ripples
  const rainCount = 95;
  const rainPositions = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 4.8;
    const ry = Math.random() * 3.1;
    const rz = 1.5 + Math.random() * 1.6;
    rainPositions[i * 6] = rx;
    rainPositions[i * 6 + 1] = ry;
    rainPositions[i * 6 + 2] = rz;
    rainPositions[i * 6 + 3] = rx - 0.06;
    rainPositions[i * 6 + 4] = ry - 0.26;
    rainPositions[i * 6 + 5] = rz - 0.05;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.8 });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  scene.add(rainLines);

  const rippleGeo = new THREE.RingGeometry(0.08, 0.11, 20);
  const puddleRipples = [
    [-1.1, 1.95],
    [0.2, 2.2],
    [1.15, 1.85],
  ].map(([rx, rz]) => {
    const rMesh = new THREE.Mesh(
      rippleGeo,
      new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.set(rx, 0.005, rz);
    rMesh.visible = false;
    scene.add(rMesh);
    return rMesh;
  });

  // 3. Acoustic Sound Wave Rings
  const ringGeo = new THREE.RingGeometry(0.2, 0.255, 28);
  const outerNoiseRings = [0, 1, 2].map(() => {
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xb91c1c,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      })
    );
    ring.position.set(0, 1.38, 2.45);
    scene.add(ring);
    return ring;
  });
  const innerNoiseRings = [0, 1].map(() => {
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0x9b2028,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      })
    );
    ring.position.set(0, 1.38, 0.78);
    scene.add(ring);
    return ring;
  });

  // Articulated Human & Lifelike Pet
  const human = createHumanRig();
  human.root.position.set(0.55, 0, -0.15);
  scene.add(human.root);

  const pet = createPetRig();
  pet.root.position.set(-0.62, 0, 0.25);
  scene.add(pet.root);

  // Ground Contact Shadow Discs
  const shadowDiscMat = new THREE.MeshBasicMaterial({
    color: 0x252a26,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const humanShadow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 18), shadowDiscMat);
  humanShadow.rotation.x = -Math.PI / 2;
  humanShadow.position.y = 0.026;
  human.root.add(humanShadow);

  const petShadow = new THREE.Mesh(new THREE.CircleGeometry(0.28, 18), shadowDiscMat);
  petShadow.rotation.x = -Math.PI / 2;
  petShadow.position.y = 0.026;
  pet.root.add(petShadow);

  const update = (
    time: number,
    delta: number,
    room: ViewportRoomProps,
    weather: WeatherPresetId,
    outdoor: OutdoorConditions
  ) => {
    const { glass, metrics } = room;

    // 1. Update Glass Colour, Reflectivity & Pane Depth
    _tmpColor.set(glass.tintHex);
    glassMaterial.color.copy(_tmpColor);
    glassMaterial.opacity = 0.22 + glass.reflectivity * 0.26;
    glassMaterial.metalness = 0.12 + glass.reflectivity * 0.48;

    glassPanes[0].visible = glass.paneCount >= 2;
    glassPanes[1].visible = true;
    glassPanes[2].visible = glass.paneCount === 3;

    // 2. Sky, Lighting & Floor Lamp Mood by Weather
    if (weather === 'winter') {
      _tmpColor.setHex(0xdce8f2);
      scene.background = _tmpColor.clone();
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(_tmpColor);
      skyBackdropMat.color.setHex(0xb6cde0);
      keyLight.color.setHex(0xeaf4ff);
      keyLight.intensity = 1.15;
      lampShadeMat.emissiveIntensity = 0.85;
      indoorWarmLight.intensity = 1.25;
      frostMaterial.opacity =
        outdoor.tempC < 16 ? (1 - glass.thermalIsolationFactor) * 0.48 : 0;
    } else if (weather === 'monsoon') {
      _tmpColor.setHex(0xd2dce2);
      scene.background = _tmpColor.clone();
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(_tmpColor);
      skyBackdropMat.color.setHex(0x7c92a6);
      keyLight.color.setHex(0xdbeafe);
      keyLight.intensity = 1.0;
      lampShadeMat.emissiveIntensity = 0.78;
      indoorWarmLight.intensity = 1.15;
      frostMaterial.opacity = 0;
    } else {
      _tmpColor.setHex(0xf2efe8);
      scene.background = _tmpColor.clone();
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(_tmpColor);
      skyBackdropMat.color.setHex(weather === 'summer' ? 0x67b7e8 : 0x8cc6e8);
      keyLight.color.setHex(weather === 'summer' ? 0xffe0a8 : 0xfff3de);
      keyLight.intensity = weather === 'summer' ? 1.9 : 1.48;
      lampShadeMat.emissiveIntensity = 0.25;
      indoorWarmLight.intensity = 0.7;
      frostMaterial.opacity = 0;
    }

    // 3. Sunbeams & Floor Heat Patch
    const showSun = weather === 'summer' || (weather !== 'monsoon' && outdoor.tempC >= 30);
    sunIncomingGroup.visible = showSun;
    sunReflectedGroup.visible = showSun && glass.reflectivity >= 0.42;
    sunPenetratingGroup.visible = showSun;
    floorSunPatch.visible = showSun;

    if (showSun) {
      const pulse = Math.sin(time * 3.0) * 0.08;
      sunIncomingGroup.position.z = pulse;
      sunReflectedGroup.position.z = -pulse;
      sunReflectedGroup.scale.setScalar(0.68 + glass.reflectivity * 0.55);
      sunPenetratingGroup.scale.setScalar(0.32 + glass.shgc * 0.85);
      indoorRayMat.opacity = 0.12 + glass.shgc * 0.68;
      floorSunPatchMat.opacity = 0.06 + glass.shgc * 0.34;
    }

    // 4. Monsoon Rain Streaks & Deck Ripples
    const isMonsoon = weather === 'monsoon';
    rainLines.visible = isMonsoon;
    if (isMonsoon) {
      const speed = delta * 5.8;
      for (let i = 0; i < rainCount; i++) {
        rainPositions[i * 6 + 1] -= speed;
        rainPositions[i * 6 + 4] -= speed;
        if (rainPositions[i * 6 + 1] < 0) {
          const ny = 2.95 + Math.random() * 0.5;
          rainPositions[i * 6 + 1] = ny;
          rainPositions[i * 6 + 4] = ny - 0.26;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;
    }
    puddleRipples.forEach((r, idx) => {
      r.visible = isMonsoon;
      if (isMonsoon) {
        const phase = (time * 1.15 + idx * 0.33) % 1;
        const sc = 0.5 + phase * 2.4;
        r.scale.set(sc, sc, 1);
        (r.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.65;
      }
    });

    // 5. Sound Wave Pulses
    const showNoise = weather === 'traffic' || outdoor.noiseDb >= 72;
    outerNoiseRings.forEach((ring, idx) => {
      ring.visible = showNoise;
      if (showNoise) {
        const phase = (time * 0.88 + idx * 0.33) % 1;
        const scale = 0.5 + phase * 3.3;
        ring.scale.set(scale, scale, 1);
        ring.position.z = 2.55 - phase * 1.2;
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.7;
      }
    });

    const indoorLeakFactor = Math.max(0.06, (metrics.indoorNoiseDb - 30) / 45);
    innerNoiseRings.forEach((ring, idx) => {
      ring.visible = showNoise;
      if (showNoise) {
        const phase = (time * 0.88 + idx * 0.5) % 1;
        const maxScale = 0.4 + indoorLeakFactor * 2.3;
        const scale = 0.4 + phase * maxScale;
        ring.scale.set(scale, scale, 1);
        ring.position.z = 1.05 - phase * (0.35 + indoorLeakFactor * 1.15);
        (ring.material as THREE.MeshBasicMaterial).opacity =
          (1 - phase) * (0.08 + indoorLeakFactor * 0.68);
      }
    });

    // 6. Natural Blinking & Subtle Breathing (Human)
    const blinkCycle = time % 3.8;
    const isBlinking = blinkCycle > 3.62 && blinkCycle < 3.75;
    const lidScale = isBlinking ? 1.0 : 0.05;
    human.eyelidL.scale.y = lidScale;
    human.eyelidR.scale.y = lidScale;

    const breathScale = 1 + Math.sin(time * 2.6) * 0.022;
    human.chest.scale.set(1.12 * breathScale, 1, 0.72 * breathScale);

    // 7. Expressive Human & Lifelike Pet Animations by Thermal State
    const state = metrics.comfortState;

    if (state === 'hot') {
      // OVERHEATED: Flushed cheeks, holding saffron hand-fan and fanning face, dabbing brow
      human.skinMat.color.lerp(_skinWarm, 0.12);
      human.cheekMat.color.lerp(_cheekFlush, 0.15);
      human.cheekMat.opacity = 0.72;

      human.root.position.set(0.55, 0, -0.1);
      human.root.rotation.y = 0.22 + Math.sin(time * 0.9) * 0.06;
      human.pelvis.position.y = 0.665 + Math.sin(time * 2.2) * 0.008;
      human.torso.rotation.set(-0.07, Math.sin(time * 1.1) * 0.04, 0);
      human.torso.position.x = 0;

      // Head looks slightly up/sideways tiredly
      human.head.rotation.set(0.06, Math.sin(time * 1.6) * 0.16, Math.sin(time * 1.2) * 0.04);
      human.browL.rotation.z = Math.PI / 2 - 0.18;
      human.browR.rotation.z = Math.PI / 2 + 0.18;

      // Left arm rests on hip or occasionally wipes forehead
      const wipeWave = Math.max(0, Math.sin(time * 0.95));
      human.leftShoulder.rotation.set(-0.45 - wipeWave * 1.1, 0, 0.28);
      human.leftElbow.rotation.set(-0.75 - wipeWave * 0.85, 0.3, 0);

      // Right arm holds & waves colourful saffron fan rapidly near face
      human.handFan.visible = true;
      human.rightShoulder.rotation.set(-1.15, 0.25, -0.32);
      human.rightElbow.rotation.set(-1.15 + Math.sin(time * 11) * 0.32, 0.2, 0);
      human.handFan.rotation.y = Math.sin(time * 11) * 0.48;

      human.leftHip.rotation.set(-0.06, 0, 0.04);
      human.leftKnee.rotation.set(0.1, 0, 0);
      human.rightHip.rotation.set(0.06, 0, -0.04);
      human.rightKnee.rotation.set(0.08, 0, 0);

      human.smileArc.visible = false;
      human.frownArc.visible = true;
      human.openMouth.visible = true;
      human.breathMat.opacity = 0;
      human.sweatDrops.forEach((drop, idx) => {
        drop.visible = true;
        drop.position.y = 0.055 - (((time * 0.55 + idx * 0.5) % 1) * 0.085);
      });

      // Pet sprawls low on cool floor panting deeply
      pet.root.position.set(-0.6, 0, 0.3);
      pet.root.rotation.y = 0.45;
      pet.body.position.set(0, 0.115, 0);
      pet.body.scale.set(1.1, 0.72 + Math.sin(time * 8.5) * 0.045, 1.08);
      pet.head.position.set(0, 0.055, 0.25);
      pet.head.rotation.set(0.18, Math.sin(time * 1.4) * 0.08, 0);
      pet.earL.rotation.z = 0.12;
      pet.earR.rotation.z = -0.12;
      pet.tailBase.rotation.set(0.35, 0, 0);
      pet.tailTip.rotation.z = 0;
      pet.tongue.visible = true;
      pet.tongue.scale.y = 0.85 + Math.sin(time * 12) * 0.25;
      pet.legs.forEach((leg, i) => {
        leg.hip.rotation.x = i < 2 ? -0.95 : 0.95;
        leg.knee.rotation.x = 0.2;
      });
    } else if (state === 'cold') {
      // CHILLY: Crosses arms hugging chest, shoulders hunched, shivers, cold breath puffs
      human.skinMat.color.lerp(_skinCool, 0.12);
      human.cheekMat.color.lerp(_cheekChill, 0.12);
      human.cheekMat.opacity = 0.28;
      human.handFan.visible = false;

      const shiver = Math.sin(time * 28) * 0.011;
      human.root.position.set(0.58, 0, -0.35);
      human.root.rotation.y = -0.22;
      human.pelvis.position.y = 0.655;
      human.torso.position.x = shiver;
      human.torso.rotation.set(0.14, 0, shiver * 0.5);
      human.head.rotation.set(0.18, shiver * 2.5, 0);
      human.browL.rotation.z = Math.PI / 2 - 0.22;
      human.browR.rotation.z = Math.PI / 2 + 0.22;

      // Arms folded tightly across chest
      human.leftShoulder.rotation.set(-0.85, 0.55, 0.35);
      human.leftElbow.rotation.set(-1.35, 0.95, 0);
      human.rightShoulder.rotation.set(-0.85, -0.55, -0.35);
      human.rightElbow.rotation.set(-1.35, -0.95, 0);

      // Slight knee brace against chill
      human.leftHip.rotation.set(-0.12, 0, 0.02);
      human.leftKnee.rotation.set(0.22, 0, 0);
      human.rightHip.rotation.set(-0.12, 0, -0.02);
      human.rightKnee.rotation.set(0.22, 0, 0);

      human.smileArc.visible = false;
      human.frownArc.visible = true;
      human.openMouth.visible = false;
      human.sweatDrops.forEach((d) => {
        d.visible = false;
      });

      // Cold breath vapour cycle
      const breathPhase = (time * 0.55) % 1;
      human.breathPuff.position.set(0, -0.06 + breathPhase * 0.05, 0.19 + breathPhase * 0.18);
      human.breathPuff.scale.setScalar(0.55 + breathPhase * 1.15);
      human.breathMat.opacity = Math.sin(breathPhase * Math.PI) * 0.42;

      // Pet curls tightly onto warm sage rug
      pet.root.position.set(-0.85, 0, -0.55);
      pet.root.rotation.y = 1.05;
      pet.body.position.set(Math.sin(time * 24) * 0.006, 0.135, 0);
      pet.body.scale.set(0.95, 0.85, 0.78);
      pet.head.position.set(0.06, 0.075, 0.16);
      pet.head.rotation.set(0.32, -0.58, 0.12);
      pet.earL.rotation.z = 0.05;
      pet.earR.rotation.z = -0.05;
      pet.tailBase.rotation.set(-0.1, 0, 0.55);
      pet.tailTip.rotation.z = 0.35;
      pet.tongue.visible = false;
      pet.legs.forEach((leg) => {
        leg.hip.rotation.x = 0.65;
        leg.knee.rotation.x = -0.7;
      });
    } else {
      // COMFORTABLE (22-26°C): Natural relaxed walk with real knee/elbow bend, cheerful smile, admiring room
      human.skinMat.color.lerp(_skinCool, 0.12);
      human.cheekMat.color.lerp(_cheekNormal, 0.12);
      human.cheekMat.opacity = 0.45;
      human.handFan.visible = false;
      human.breathMat.opacity = 0;

      const walkCycle = time * 2.6;
      const pathAngle = time * 0.68;
      const walkX = 0.45 + Math.sin(pathAngle) * 0.38;
      const walkZ = -0.1 + Math.cos(pathAngle) * 0.22;
      const dx = Math.cos(pathAngle) * 0.38 * 0.68;
      const dz = -Math.sin(pathAngle) * 0.22 * 0.68;

      human.root.position.set(walkX, 0, walkZ);
      human.root.rotation.y = Math.atan2(dx, dz) * 0.55;
      human.pelvis.position.y = 0.68 + Math.abs(Math.sin(walkCycle)) * 0.022;
      human.torso.position.x = 0;
      human.torso.rotation.set(0.02, Math.sin(walkCycle) * 0.06, 0);
      human.head.rotation.set(
        Math.sin(time * 1.5) * 0.05,
        Math.sin(time * 1.1) * 0.22,
        Math.sin(time * 0.9) * 0.03
      );
      human.browL.rotation.z = Math.PI / 2 + 0.06;
      human.browR.rotation.z = Math.PI / 2 - 0.06;

      // Natural leg stride + knee bend
      const stride = Math.sin(walkCycle) * 0.28;
      human.leftHip.rotation.set(stride, 0, 0);
      human.leftKnee.rotation.set(Math.max(0, -Math.cos(walkCycle) * 0.32), 0, 0);
      human.rightHip.rotation.set(-stride, 0, 0);
      human.rightKnee.rotation.set(Math.max(0, Math.cos(walkCycle) * 0.32), 0, 0);

      // Opposite relaxed arm swing + natural elbow bend
      human.leftShoulder.rotation.set(-stride * 0.72, 0, 0.12);
      human.leftElbow.rotation.set(-0.22 - Math.max(0, stride) * 0.25, 0, 0);
      human.rightShoulder.rotation.set(stride * 0.72, 0, -0.12);
      human.rightElbow.rotation.set(-0.22 - Math.max(0, -stride) * 0.25, 0, 0);

      human.smileArc.visible = true;
      human.frownArc.visible = false;
      human.openMouth.visible = false;
      human.sweatDrops.forEach((d) => {
        d.visible = false;
      });

      // Joyful Pet trotting around rug with bouncing ears & double-jointed tail wag
      const petAngle = time * 0.95;
      const px = -0.58 + Math.cos(petAngle) * 0.42;
      const pz = 0.18 + Math.sin(petAngle) * 0.28;
      pet.root.position.set(px, 0, pz);
      pet.root.rotation.y = -petAngle + Math.PI * 0.05;
      const hop = Math.abs(Math.sin(time * 5.2));
      pet.body.position.set(0, 0.24 + hop * 0.042, 0);
      pet.body.scale.set(1, 1, 1);
      pet.head.position.set(0, 0.155, 0.23);
      pet.head.rotation.set(-0.1, Math.sin(time * 2.4) * 0.22, Math.sin(time * 3.1) * 0.08);
      pet.earL.rotation.z = 0.12 + hop * 0.24;
      pet.earR.rotation.z = -0.12 - hop * 0.24;
      pet.tailBase.rotation.set(0.15, 0, Math.sin(time * 10.5) * 0.55);
      pet.tailTip.rotation.z = Math.sin(time * 10.5 - 0.5) * 0.4;
      pet.tongue.visible = false;

      const dogStride = Math.sin(time * 5.2) * 0.36;
      pet.legs.forEach((leg, i) => {
        const phase = i === 0 || i === 3 ? dogStride : -dogStride;
        leg.hip.rotation.x = phase;
        leg.knee.rotation.x = Math.max(0, -phase * 0.55);
      });
    }
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    scene,
    skyBackdropMat,
    keyLight,
    hemiLight,
    indoorWarmLight,
    lampShadeMat,
    floorSunPatchMat,
    floorSunPatch,
    glassPanes,
    glassMaterial,
    frostMaterial,
    sunIncomingGroup,
    sunReflectedGroup,
    sunPenetratingGroup,
    rainLines,
    rainPositions,
    puddleRipples,
    outerNoiseRings,
    innerNoiseRings,
    human,
    pet,
    update,
    dispose,
  };
}

export const GlassSimulator3DViewport: React.FC<GlassSimulator3DViewportProps> = ({
  compareMode,
  weatherPreset,
  outdoor,
  roomA,
  roomB,
  resetCameraSignal,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const simStateRef = useRef({
    compareMode,
    weatherPreset,
    outdoor,
    roomA,
    roomB,
  });

  useEffect(() => {
    simStateRef.current = {
      compareMode,
      weatherPreset,
      outdoor,
      roomA,
      roomB,
    };
  }, [compareMode, weatherPreset, outdoor, roomA, roomB]);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    if (resetCameraSignal > 0 && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(3.25, 2.35, 3.9);
      controlsRef.current.target.set(0, 0.92, 0.08);
      controlsRef.current.update();
    }
  }, [resetCameraSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const roomCtrlA = createRoomScene();
    const roomCtrlB = createRoomScene();
    roomCtrlA.scene.environment = envTexture;
    roomCtrlB.scene.environment = envTexture;

    // Closer architectural camera so human, pet & colourful room fill the viewport
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
    camera.position.set(3.25, 2.35, 3.9);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.92, 0.08);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.18;
    controls.update();
    controlsRef.current = controls;

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 540;
    renderer.setSize(width, height, false);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, Math.floor(entry.contentRect.width));
        const h = Math.max(100, Math.floor(entry.contentRect.height));
        width = w;
        height = h;
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(roomCtrlA.scene, camera);
      renderer.compile(roomCtrlB.scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const state = simStateRef.current;

      controls.update();

      if (!state.compareMode) {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        roomCtrlA.update(elapsed, delta, state.roomA, state.weatherPreset, state.outdoor);
        renderer.render(roomCtrlA.scene, camera);
      } else {
        renderer.setScissorTest(true);
        roomCtrlA.update(elapsed, delta, state.roomA, state.weatherPreset, state.outdoor);
        roomCtrlB.update(elapsed, delta, state.roomB, state.weatherPreset, state.outdoor);

        const isPortraitMobile = width < 640;
        if (isPortraitMobile) {
          const halfH = Math.floor(height / 2);
          camera.aspect = width / Math.max(1, halfH);
          camera.updateProjectionMatrix();

          renderer.setViewport(0, halfH, width, height - halfH);
          renderer.setScissor(0, halfH, width, height - halfH);
          renderer.render(roomCtrlA.scene, camera);

          renderer.setViewport(0, 0, width, halfH);
          renderer.setScissor(0, 0, width, halfH);
          renderer.render(roomCtrlB.scene, camera);
        } else {
          const halfW = Math.floor(width / 2);
          camera.aspect = Math.max(1, halfW) / height;
          camera.updateProjectionMatrix();

          renderer.setViewport(0, 0, halfW, height);
          renderer.setScissor(0, 0, halfW, height);
          renderer.render(roomCtrlA.scene, camera);

          renderer.setViewport(halfW, 0, width - halfW, height);
          renderer.setScissor(halfW, 0, width - halfW, height);
          renderer.render(roomCtrlB.scene, camera);
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      roomCtrlA.dispose();
      roomCtrlB.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F5F5F2] p-8 text-center">
        <p className="micro-label text-[#9B2028] mb-2">3D VIEWPORT UNAVAILABLE</p>
        <p className="text-[14px] text-[#252A26] max-w-md">
          WebGL graphics context is unavailable on this browser. All indoor thermal, acoustic, and INR bill savings meters remain active below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#F2EFE8]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {compareMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-0 hidden sm:block"
        >
          <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-[#252A26]/25" />
        </div>
      )}
      {compareMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 sm:hidden"
        >
          <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-[#252A26]/25" />
        </div>
      )}
    </div>
  );
};
