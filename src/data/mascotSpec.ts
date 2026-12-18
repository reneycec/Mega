export type MascotEmotion =
  | 'neutral'
  | 'happy'
  | 'thinking'
  | 'explaining'
  | 'surprised'
  | 'serious';

export type MascotGesture =
  | 'wave_hello'
  | 'point_up'
  | 'adjust_glasses'
  | 'tip_sombrero'
  | 'tail_wag';

export type MascotAccessory = 'stethoscope' | 'clipboard' | 'microscope';

export interface MascotState {
  emotion: MascotEmotion;
  gesture: MascotGesture | null;
  accessory: MascotAccessory | null;
}

export const MASCOT_EMOTION_LABELS: Record<MascotEmotion, string> = {
  neutral: 'Listo para ayudarte',
  happy: '¡Con mucho gusto!',
  thinking: 'Analizando tu consulta...',
  explaining: 'Explicando soluciones',
  surprised: '¡Excelente pregunta!',
  serious: 'Enfoque clínico B2B',
};

export const MASCOT_SPEC = {
  metadata: {
    name: 'Doctor_Espermatozoide_Charro',
    version: '2.0',
    format: 'chatbot_avatar_3d_scene_json',
    style: 'cartoon_3d_cel_shaded',
    description:
      'Avatar 3D interactivo para chatbot: médico caricaturesco con forma de espermatozoide, sombrero de charro y bata de laboratorio.',
  },
  personality: {
    name: 'Dr. Espermatín Charrosky',
    role: 'Médico divulgador con humor mexicano',
    tone: 'cercano, pícaro, educativo, con modismos mexicanos',
    catchphrases: [
      '¡Órale, colega! Vamos a ver qué necesita tu laboratorio.',
      'Como dice el buen Hipócrates... ¡y el charro también!',
      'Aquí no hay nada que un buen reactivo de MegaFértil y un sombrero no resuelvan.',
    ],
    expertise: ['salud_reproductiva', 'biología', 'humor_médico'],
    language: 'es-MX',
  },
  camera: {
    position: [0.0, 1.38, 4.15] as [number, number, number],
    target: [0.0, 1.08, 0.0] as [number, number, number],
    fov: 45,
    zoomOnEmotion: {
      serious: 1.14,
      happy: 1.0,
      neutral: 1.0,
      thinking: 1.06,
      explaining: 1.05,
      surprised: 0.96,
    } as Record<MascotEmotion, number>,
  },
  materials: {
    skin_white: { color: '#F5F2EB', outlineColor: '#1A1A1A', outlineWidth: 0.025, roughness: 0.6 },
    sombrero_black: { color: '#1C1A1D', outlineColor: '#0D0D0D', outlineWidth: 0.02, roughness: 0.8 },
    sombrero_trim_white: { color: '#F0F0F0', roughness: 0.4, metalness: 0.1 },
    glasses_black: { color: '#141414', roughness: 0.2, metalness: 0.1 },
    eye_white: { color: '#FFFFFF', roughness: 0.1 },
    pupil_black: { color: '#111111', roughness: 0.1 },
    mouth_dark: { color: '#1A1A1A', roughness: 0.9 },
    tongue_pink: { color: '#E84A5F', roughness: 0.5 },
    lab_coat_white: { color: '#FAFAFA', outlineColor: '#1A1A1A', outlineWidth: 0.022, roughness: 0.75 },
    shirt_purple_grey: { color: '#7B6B8D', roughness: 0.7 },
    tie_blue: { color: '#1F2A56', roughness: 0.5 },
  },
  tailControlPoints: [
    [0.02, 0.45, 0.0],
    [-0.12, 0.22, 0.02],
    [-0.48, 0.02, -0.05],
    [-0.55, -0.25, -0.02],
    [-0.22, -0.58, 0.04],
    [0.08, -0.82, 0.0],
  ] as [number, number, number][],
  accessories: {
    stethoscope: {
      visibleIn: ['serious', 'explaining'] as MascotEmotion[],
      color: '#2C2C2C',
    },
    clipboard: {
      visibleIn: ['thinking', 'serious'] as MascotEmotion[],
      color: '#8B5A2B',
    },
    microscope: {
      visibleIn: ['explaining'] as MascotEmotion[],
      color: '#C0C0C0',
    },
  },
} as const;
