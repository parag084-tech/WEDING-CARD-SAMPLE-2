export interface WeddingEvent {
  title: string;
  time: string;
  venue: string;
}

export interface KankotriConfig {
  shloka: string;
  familyTitle: string;
  welcomeLine: string;
  kuldeviLine: string;
  groomParents: string;
  brideParents: string;
  groomName: string;
  brideName: string;
  weddingDateText: string;
  weddingDateISO: string;
  ganeshDateTime: string;
  ganeshVenue: string;
  ganeshNote: string;
  haldiDateTime: string;
  haldiVenue: string;
  haldiDress: string;
  garbaDateTime: string;
  garbaVenue: string;
  garbaDress: string;
  jamnvarDateTime: string;
  jamnvarVenue: string;
  jamnvarNote: string;
  whatsapp: string;
  callGroom: string;
  callBride: string;
  events: WeddingEvent[];
}

export interface InvitationAssets {
  cover: string;
  vivah: string;
  ganesh: string;
  haldi: string;
  garba: string;
  jamnvar: string;
  lagan: string;
  audio: string;
}

export interface InvitationState {
  showWatermark: boolean;
  blendGarba: boolean;
  blendLagan: boolean;
  config: KankotriConfig;
  assets: InvitationAssets;
}

export interface CountdownValues {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isComplete: boolean;
  isInvalid: boolean;
}

export interface RsvpFormData {
  name: string;
  attendance: string;
  guests: string;
}

export type StudioTab = 'media' | 'details' | 'events' | 'export';

export type AssetKey = keyof InvitationAssets;

export type SlideAudioSource = 'file' | 'url';

export interface SlideTrack {
  slideId: number;
  name: string;
  source: SlideAudioSource;
  url: string;
  sizeBytes?: number;
}

