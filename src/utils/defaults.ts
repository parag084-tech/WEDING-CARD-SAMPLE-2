import type { InvitationState, KankotriConfig } from '../types/invitation';

export const SCENE_DURATIONS_MS = [8000, 8500, 8000, 8000, 8000, 8000, 10500] as const;

export const SCENE_META = [
  { id: 0, label: 'Royal Cover', shortLabel: 'Cover', gujLabel: 'મુખપૃષ્ઠ' },
  { id: 1, label: 'Shubh Vivah', shortLabel: 'Vivah', gujLabel: 'શુભ વિવાહ' },
  { id: 2, label: 'Ganesh Sthapan', shortLabel: 'Ganesh', gujLabel: 'ગણેશ સ્થાપન' },
  { id: 3, label: 'Haldi Rasam', shortLabel: 'Haldi', gujLabel: 'હલ્દી રસમ' },
  { id: 4, label: 'Raas Garba', shortLabel: 'Garba', gujLabel: 'રાસ ગરબા' },
  { id: 5, label: 'Jamnvar Feast', shortLabel: 'Jamnvar', gujLabel: 'જમણવાર' },
  { id: 6, label: 'Shubh Lagan', shortLabel: 'Lagan', gujLabel: 'શુભ લગ્ન' },
] as const;

export const ATTENDANCE_OPTIONS = [
  { value: 'સહર્ષ પધારીશું (Yes, Attending)', label: 'સહર્ષ પધારીશું (Yes, Attending)' },
  { value: 'હાર્દિક શુભેચ્છાઓ (Sending Blessings)', label: 'હાર્દિક શુભેચ્છાઓ (Sending Blessings)' },
] as const;

export const STORAGE_KEY = 'utsav_celestial_diya_state_v1';

export const DEFAULT_CONFIG: KankotriConfig = {
  shloka: 'વક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભ | નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ||',
  familyTitle: 'પટેલ પરિવાર',
  welcomeLine: 'આપનું હાર્દિક સ્વાગત કરે છે.',
  kuldeviLine:
    'સહર્ષ ખુશાલી સાથે જણાવવાનું કે, અમારા કુળદેવી માતાજી તથા વડીલોના અસીમ આશીર્વાદથી અમારા આંગણે શુભ પ્રસંગ આવેલ છે.',
  groomParents: 'શ્રીમતી મીનાબેન તથા શ્રી રાજેશભાઈ પટેલ (ગાંધીધામ)',
  brideParents: 'શ્રીમતી કવિતાબેન તથા શ્રી મહેશભાઈ શાહ (ભુજ)',
  groomName: 'ચિ. આરવ',
  brideName: 'ચિ. દિયા',
  weddingDateText: 'રવિવાર, તા. ૧૪-૦૨-૨૦૨૭',
  weddingDateISO: '2027-02-14T10:45:00+05:30',
  ganeshDateTime: 'શુક્રવાર, તા. ૧૨-૦૨-૨૦૨૭ | સવારે ૮:૩૦',
  ganeshVenue: 'નિવાસસ્થાન, સેક્ટર ૮, ગાંધીધામ',
  ganeshNote: 'માંગલિક પૂજન તથા મંડપ મુહૂર્ત',
  haldiDateTime: 'શુક્રવાર, તા. ૧૨-૦૨-૨૦૨૭ | સવારે ૧૦:૩૦',
  haldiVenue: 'હેરિટેજ કોર્ટયાર્ડ લૉન, ગાંધીધામ',
  haldiDress: 'પીળા વસ્ત્રો',
  garbaDateTime: 'શનિવાર, તા. ૧૩-૦૨-૨૦૨૭ | રાત્રે ૮:૩૦',
  garbaVenue: 'ગ્રાન્ડ બૅન્ક્વેટ હૉલ, ઓસ્લો રોડ, ગાંધીધામ',
  garbaDress: 'ટ્રેડિશનલ / ચણિયાચોળી',
  jamnvarDateTime: 'રવિવાર, તા. ૧૪-૦૨-૨૦૨૭ | બપોરે ૧૨:૩૦',
  jamnvarVenue: 'રૉયલ પાર્ટી પ્લોટ, ટાગોર રોડ, ગાંધીધામ',
  jamnvarNote: 'સ્નેહમિલન • શુદ્ધ ગુજરાતી શાહી જમણવાર',
  whatsapp: '919800000000',
  callGroom: '+919800000001',
  callBride: '+919800000002',
  events: [
    {
      title: 'ગણેશ સ્થાપન',
      time: 'શુક્રવાર, તા. ૧૨-૦૨-૨૦૨૭ | સવારે ૮:૩૦ કલાકે',
      venue: 'નિવાસસ્થાન, સેક્ટર ૮, ગાંધીધામ',
    },
    {
      title: 'મંડપ મુહૂર્ત',
      time: 'શુક્રવાર, તા. ૧૨-૦૨-૨૦૨૭ | સવારે ૯:૧૫ કલાકે',
      venue: 'નિવાસસ્થાન, સેક્ટર ૮, ગાંધીધામ',
    },
    {
      title: 'હસ્તમેળાપ મુહૂર્ત',
      time: 'રવિવાર, તા. ૧૪-૦૨-૨૦૨૭ | સવારે ૧૦:૪૫ કલાકે',
      venue: 'રૉયલ પાર્ટી પ્લોટ, ટાગોર રોડ, ગાંધીધામ',
    },
    {
      title: 'સ્નેહમિલન / ભોજન',
      time: 'રવિવાર, તા. ૧૪-૦૨-૨૦૨૭ | બપોરે ૧૨:૩૦ કલાકે',
      venue: 'રૉયલ પાર્ટી પ્લોટ, ટાગોર રોડ, ગાંધીધામ',
    },
  ],
};

export function createDefaultState(): InvitationState {
  return {
    showWatermark: true,
    blendGarba: true,
    blendLagan: true,
    config: {
      ...DEFAULT_CONFIG,
      events: DEFAULT_CONFIG.events.map((ev) => ({ ...ev })),
    },
    assets: {
      cover: '/src/assets/images/wedding_cover_mandap_1798270690204.jpg',
      vivah: '/src/assets/images/wedding_vivah_courtyard_1798270690044.jpg',
      ganesh: '/src/assets/images/scene_ganesh_sthapan_1798271916242.jpg',
      haldi: '/src/assets/images/scene_haldi_rasam_1798269706752.jpg',
      garba: '/src/assets/images/scene_raas_garba_1798269707297.jpg',
      jamnvar: '/src/assets/images/scene_jamnvar_feast_1798271916676.jpg',
      lagan: '/src/assets/images/scene_shubh_lagan_1798269707958.jpg',
      audio: '',
    },
  };
}
