import { IMAGES } from './mindlyftData';

import rndAiCoreImg from '../assets/images/rnd_3d_ai_core_1796560469646.jpg';
import rndRoboticsArmImg from '../assets/images/rnd_3d_robotics_arm_1796560470144.jpg';
import rndDroneImg from '../assets/images/rnd_3d_autonomous_drone_1796560469909.jpg';
import rndPrototypingPcbImg from '../assets/images/rnd_3d_prototyping_pcb_1796560471391.jpg';
import rndVrSpatialImg from '../assets/images/rnd_3d_vr_spatial_1796560471332.jpg';
import rndSoftwareCloudImg from '../assets/images/rnd_3d_software_cloud_1796560471769.jpg';

export const LAB_3D_MEDIA: Record<string, string> = {
  'ai-lab': rndAiCoreImg,
  robotics: rndRoboticsArmImg,
  drones: rndDroneImg,
  'app-development': IMAGES.appDev,
  'software-development': rndSoftwareCloudImg,
  prototyping: rndPrototypingPcbImg,
  'vr-spatial-computing': rndVrSpatialImg,
};

export const LAB_STAGE_TITLES: Record<string, string> = {
  'ai-lab': 'NEURAL AI LAB',
  robotics: 'AUTONOMOUS ROBOTICS',
  drones: 'AERIAL DRONE LAB',
  'app-development': 'MOBILE AI STUDIO',
  'software-development': 'CLOUD SYSTEMS LAB',
  prototyping: 'SILICON & PROTOTYPING',
  'vr-spatial-computing': 'VR & SPATIAL LAB',
};

export interface LabDetailThemeCopy {
  heroKicker: string;
  techHeadlineLead: string;
  techHeadlineAccent: string;
  techDescription: string;
  stackTags: string[];
  horizonKicker: string;
  horizonTitle: string;
  horizonCaption: string;
  ctaTitleLead: string;
  ctaTitleAccent: string;
}

export const LAB_DETAIL_COPY: Record<string, LabDetailThemeCopy> = {
  'ai-lab': {
    heroKicker: '01 · Applied Intelligence & Neural Engineering',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Neural Core',
    techDescription:
      'Production-grade machine learning, private RAG pipelines, agentic orchestration, and real-time computer vision engineered for enterprise reliability.',
    stackTags: ['Predictive ML', 'Private RAG', 'Agentic Workflows', 'Computer Vision'],
    horizonKicker: 'Autonomous Reasoning & Edge Inference',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'Deterministic guardrails paired with multi-modal perception across cloud and edge nodes.',
    ctaTitleLead: 'Your Next AI Architecture',
    ctaTitleAccent: 'Starts Here.',
  },
  robotics: {
    heroKicker: '02 · Autonomous Mechatronics & Kinematics',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Kinematics',
    techDescription:
      'Closed-loop robotic manipulation, tactile sensor arrays, embedded firmware, and simulation-to-hardware bridges designed for physical precision.',
    stackTags: ['6-DOF Actuation', 'LiDAR Fusion', 'ROS Telemetry', 'Safety Interlocks'],
    horizonKicker: 'Real-Time Motion & Sensor Telemetry',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'Sub-millisecond closed-loop actuation synchronized with digital twin diagnostics.',
    ctaTitleLead: 'Your Next Robotic System',
    ctaTitleAccent: 'Starts Here.',
  },
  drones: {
    heroKicker: '03 · Autonomous UAV & Aerial Intelligence',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Flight Tech',
    techDescription:
      'Custom UAV airframes, obstacle-aware autonomous navigation, onboard edge vision inference, and high-precision aerial mapping platforms.',
    stackTags: ['Autonomous Flight', 'Edge Vision', 'LiDAR Payloads', 'Fleet Ground Control'],
    horizonKicker: 'Autonomous Flight & Spatial Scan',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'All-weather aerial telemetry transforming raw flight streams into instant spatial insights.',
    ctaTitleLead: 'Your Next Aerial Mission',
    ctaTitleAccent: 'Starts Here.',
  },
  'app-development': {
    heroKicker: '04 · Native iOS, Android & Mobile AI UX',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Mobile Craft',
    techDescription:
      'Responsive 60fps iOS, Android, and cross-platform experiences engineered with offline-first sync and embedded voice or vision intelligence.',
    stackTags: ['Native iOS & Android', 'On-Device AI', 'Offline Sync', 'Field Companion UX'],
    horizonKicker: 'Connected Mobile Ecosystems',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'Zero-friction mobile interfaces linking field operators directly with enterprise AI clouds.',
    ctaTitleLead: 'Your Next Mobile Experience',
    ctaTitleAccent: 'Starts Here.',
  },
  'software-development': {
    heroKicker: '05 · Distributed Cloud & Enterprise Platforms',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Cloud Scale',
    techDescription:
      'Zero-trust enterprise web systems, resilient microservices, event-driven APIs, and unified operational portals engineered for long-term clarity.',
    stackTags: ['Cloud Native', 'Event APIs', 'Zero-Trust Auth', 'Observability'],
    horizonKicker: 'High-Availability Enterprise Fabric',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'Cohesive TypeScript and cloud architectures turning fragmented workflows into real-time clarity.',
    ctaTitleLead: 'Your Next Platform',
    ctaTitleAccent: 'Starts Here.',
  },
  prototyping: {
    heroKicker: '06 · Rapid Silicon, CAD & Hardware PoC',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Hardware Lab',
    techDescription:
      'Rapid mechanical CAD, custom multi-layer PCBs, embedded microcontrollers, and testable proof-of-concept builds validated in weeks.',
    stackTags: ['Custom PCB', '3D CAD', 'Embedded Firmware', 'Rapid PoC'],
    horizonKicker: 'Concept-to-Hardware Acceleration',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'De-risking bold physical inventions through rapid iterative hardware-to-cloud testbeds.',
    ctaTitleLead: 'Your Next Hardware Prototype',
    ctaTitleAccent: 'Starts Here.',
  },
  'vr-spatial-computing': {
    heroKicker: '07 · Immersive XR & Real-Time Digital Twins',
    techHeadlineLead: 'Intelligent',
    techHeadlineAccent: 'Spatial Twins',
    techDescription:
      '90fps virtual reality training simulators, telemetry-linked 3D factory digital twins, and multi-user spatial collaboration environments.',
    stackTags: ['90fps XR', 'Digital Twins', 'WebSocket Telemetry', 'Spatial Training'],
    horizonKicker: 'Immersive Simulation & Live Sync',
    horizonTitle: 'Beyond The Horizon',
    horizonCaption:
      'Interactive 3D worlds synchronized directly with live robotics and IoT sensor feeds.',
    ctaTitleLead: 'Your Next Spatial World',
    ctaTitleAccent: 'Starts Here.',
  },
};
