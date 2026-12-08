import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Image,
  ImageBackground,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {
  LanguageProvider,
  LocalizedText as Text,
  supportedLanguages,
  translateText,
  useLanguage,
  type Language,
} from './localization';
import { legalDocuments } from './legalDocuments';
import { getSupabaseClient, isSupabaseConfigured } from './supabase/client';
import {
  deleteProfilePhoto,
  loadActivityProposalQueuePosition,
  loadActivityProposals,
  loadDiscoverableProfiles,
  loadLikedProfileIds,
  loadMatches,
  loadMessages,
  loadMyProfile,
  loadNotifications,
  getEditableProfileAge,
  getAgeFromBirthDate,
  markMessagesRead,
  markNotificationsRead,
  proposeMatchActivities,
  removeLike,
  respondToActivityProposal,
  reorderProfilePhotos,
  saveMyProfile,
  sendLike as submitLike,
  sendMessage,
  setProfileDiscoverability,
  uploadProfilePhotos,
  type ActivityProposal,
  type ActivityOption,
  type ActivitySelection,
  type ChatMessage,
  type EditableProfile,
  type MatchSummary,
  type SocialNotification,
  type ProfilePhoto,
  type SocialProfile,
} from './supabase/social';

type Tab = 'discover' | 'likes' | 'chats' | 'notifications' | 'profile' | 'plus';
type InfoPage = 'settings' | 'help' | 'terms' | 'privacy';
type Person = {
  id: string;
  name: string;
  age?: number;
  gender: string;
  sexualOrientation: string;
  country: string;
  city: string;
  distance: string;
  distanceKm: number;
  image?: string;
  images?: string[];
  bio: string;
  interests: string[];
  occupation: string;
  education: string;
  height: string;
  languages: string[];
  lookingFor: string;
  lifestyle: string[];
  proposedActivities: ActivityOption[];
  isDemo?: boolean;
};

type MatchStage = 'options' | 'queue' | 'plus-options' | 'plus-queue';

type MeetingSelection = ActivitySelection;

type SafetyFlow = {
  person: Person;
  mode: 'report' | 'block';
};

const maxProfilePhotos = 6;
const productionAppUrl = 'https://bolingo-ten.vercel.app/';

const reportReasons = [
  'Faux profil ou usurpation',
  'Comportement inapproprié',
  'Photo ou contenu inapproprié',
  'Autre motif',
];

const people: Person[] = [
  {
    id: 'aicha',
    name: 'Aïcha',
    age: 27,
    gender: 'Femme',
    sexualOrientation: 'Hétérosexuel(le)',
    country: 'France',
    city: 'Paris',
    distance: 'À 3 km',
    distanceKm: 3,
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
    bio: 'Toujours partante pour un brunch, une expo ou une escapade improvisée.',
    interests: ['Voyages', 'Cuisine', 'Afrobeat'],
    occupation: 'Architecte d’intérieur',
    education: 'Master en design',
    height: '1,68 m',
    languages: ['Français', 'Lingala', 'Anglais'],
    lookingFor: 'Une relation sérieuse, en prenant le temps de se connaître.',
    lifestyle: ['Ne fume pas', 'Sport le week-end'],
    proposedActivities: [
      { activity: 'Brunch', days: ['Samedi', 'Dimanche'], times: ['11:00', '13:00'] },
      { activity: 'Expo et café', days: ['Mercredi', 'Samedi'], times: ['15:00', '17:00'] },
      { activity: 'Balade au parc', days: ['Samedi', 'Dimanche'], times: ['10:00', '16:00'] },
    ],
  },
  {
    id: 'maya',
    name: 'Maya',
    age: 29,
    gender: 'Femme',
    sexualOrientation: 'Bisexuel(le)',
    country: 'France',
    city: 'Lyon',
    distance: 'À 8 km',
    distanceKm: 8,
    image:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1200&q=85',
    bio: 'Je collectionne les beaux livres et les bonnes adresses.',
    interests: ['Lecture', 'Photo', 'Nature'],
    occupation: 'Photographe',
    education: 'École de photographie',
    height: '1,70 m',
    languages: ['Français', 'Anglais'],
    lookingFor: 'Une belle complicité et des projets à partager.',
    lifestyle: ['Ne fume pas', 'Aime les balades'],
    proposedActivities: [
      { activity: 'Promenade photo', days: ['Samedi', 'Dimanche'], times: ['10:00', '14:00'] },
      { activity: 'Café-librairie', days: ['Mercredi', 'Samedi'], times: ['16:00', '18:00'] },
    ],
  },
  {
    id: 'ines',
    name: 'Inès',
    age: 26,
    gender: 'Femme',
    sexualOrientation: 'Hétérosexuel(le)',
    country: 'France',
    city: 'Paris',
    distance: 'À 5 km',
    distanceKm: 5,
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85',
    bio: 'Danser, rire et découvrir de nouveaux endroits : mon trio gagnant.',
    interests: ['Danse', 'Musique', 'Voyages'],
    occupation: 'Cheffe de projet',
    education: 'Master en communication',
    height: '1,65 m',
    languages: ['Français', 'Espagnol'],
    lookingFor: 'Une rencontre sincère, sans se mettre la pression.',
    lifestyle: ['Ne fume pas', 'Danseuse passionnée'],
    proposedActivities: [
      { activity: 'Cours de danse', days: ['Vendredi', 'Samedi'], times: ['19:00', '20:30'] },
      { activity: 'Café en terrasse', days: ['Samedi', 'Dimanche'], times: ['11:00', '15:00'] },
    ],
  },
];

const profilesByDistance = [...people].sort((first, second) => first.distanceKm - second.distanceKm);
const likesWindowMs = 24 * 60 * 60 * 1000;

const activityCatalog: ActivityOption[] = [
  { activity: 'Brunch', days: ['Samedi', 'Dimanche'], times: ['11:00', '13:00'] },
  { activity: 'Balade au parc', days: ['Samedi', 'Dimanche'], times: ['10:00', '16:00'] },
  { activity: 'Expo et café', days: ['Mercredi', 'Samedi'], times: ['15:00', '17:00'] },
  { activity: 'Promenade photo', days: ['Samedi', 'Dimanche'], times: ['10:00', '14:00'] },
  { activity: 'Café-librairie', days: ['Mercredi', 'Samedi'], times: ['16:00', '18:00'] },
  { activity: 'Cours de danse', days: ['Vendredi', 'Samedi'], times: ['19:00', '20:30'] },
  { activity: 'Café en terrasse', days: ['Samedi', 'Dimanche'], times: ['11:00', '15:00'] },
  { activity: 'Marché local', days: ['Samedi', 'Dimanche'], times: ['09:00', '11:00'] },
  { activity: 'Visite de musée', days: ['Mercredi', 'Dimanche'], times: ['14:00', '16:00'] },
  { activity: 'Dîner convivial', days: ['Vendredi', 'Samedi'], times: ['19:00', '20:00'] },
];
const activityDays = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
];
const activityTimes = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
];

const profileChoices = {
  cities: [
    'Agadir',
    'Beni Mellal',
    'Casablanca',
    'Dakhla',
    'El Jadida',
    'Essaouira',
    'Fès',
    'Kenitra',
    'Laâyoune',
    'Lille',
    'Lyon',
    'Marrakech',
    'Marseille',
    'Meknès',
    'Mohammedia',
    'Nador',
    'Nantes',
    'Nice',
    'Oujda',
    'Paris',
    'Rabat',
    'Safi',
    'Salé',
    'Tanger',
    'Tétouan',
    'Toulouse',
    'Bruxelles',
  ],
  education: [
    'Lycée',
    'Baccalauréat',
    'Bac +2',
    'Licence',
    'Master',
    'Doctorat',
    'Formation professionnelle',
  ],
  heights: Array.from({ length: 14 }, (_, index) =>
    `${((140 + index * 5) / 100).toFixed(2).replace('.', ',')} m`,
  ),
  interests: [
    'Voyages',
    'Cuisine',
    'Musique',
    'Sport',
    'Lecture',
    'Cinéma',
    'Danse',
    'Nature',
    'Photographie',
    'Art',
    'Mode',
    'Jeux',
  ],
  languages: ['Français', 'Arabe', 'Darija', 'Anglais', 'Espagnol', 'Lingala'],
  lookingFor: [
    'Une relation sérieuse',
    'Une belle complicité',
    'Faire connaissance',
    'Une rencontre sans pression',
    'Je ne sais pas',
    'Rien de sérieux',
  ],
  lifestyle: [
    'Ne fume pas',
    'Fume occasionnellement',
    'Ne bois pas',
    'Bois occasionnellement',
    'Aime faire la fête',
    'Aime le sport',
    'Aime voyager',
    'Aime cuisiner',
    'Aime sortir',
  ],
};

const genderOptions = ['Homme', 'Femme', 'Autre', 'Couple'];
const orientationOptions = [
  'Hétérosexuel(le)',
  'Homosexuel(le)',
  'Bisexuel(le)',
  'Pansexuel(le)',
  'Asexuel(le)',
  'Queer',
  'Autre',
  'Préfère ne pas répondre',
];

const cityCoordinates: Record<string, [number, number]> = {
  agadir: [30.4278, -9.5981],
  benimellal: [32.3373, -6.3498],
  casablanca: [33.5731, -7.5898],
  dakhla: [23.6848, -15.957],
  eljadida: [33.2316, -8.5007],
  essaouira: [31.5085, -9.7595],
  fes: [34.0331, -5.0003],
  kenitra: [34.261, -6.5802],
  laayoune: [27.1536, -13.2033],
  lille: [50.6292, 3.0573],
  lyon: [45.764, 4.8357],
  marrakech: [31.6295, -7.9811],
  marseille: [43.2965, 5.3698],
  meknes: [33.8935, -5.5473],
  mohammedia: [33.6866, -7.383],
  nador: [35.1681, -2.9335],
  nantes: [47.2184, -1.5536],
  nice: [43.7102, 7.262],
  oujda: [34.6814, -1.9086],
  paris: [48.8566, 2.3522],
  rabat: [34.0209, -6.8416],
  safi: [32.2994, -9.2372],
  sale: [34.0531, -6.7985],
  tanger: [35.7595, -5.834],
  tetouan: [35.5889, -5.3626],
  toulouse: [43.6047, 1.4442],
  bruxelles: [50.8503, 4.3517],
};

function getCityCoordinates(city: string): [number, number] | undefined {
  return cityCoordinates[normalizeCityName(city)];
}

function getDistanceBetweenCities(first: string, second: string): number | undefined {
  const firstCoordinates = getCityCoordinates(first);
  const secondCoordinates = getCityCoordinates(second);
  if (!firstCoordinates || !secondCoordinates) {
    return undefined;
  }

  const radians = (degrees: number) => degrees * (Math.PI / 180);
  const [firstLatitude, firstLongitude] = firstCoordinates.map(radians);
  const [secondLatitude, secondLongitude] = secondCoordinates.map(radians);
  const latitudeDifference = secondLatitude - firstLatitude;
  const longitudeDifference = secondLongitude - firstLongitude;
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine)));
}

const myProfile: Person = {
  id: 'self',
  name: 'Ton prénom',
  gender: '',
  sexualOrientation: '',
  country: '',
  city: 'Ta ville à ajouter',
  distance: '',
  distanceKm: 0,
  bio: 'Ajoute quelques mots pour permettre aux autres de te découvrir.',
  interests: ['À compléter'],
  occupation: 'À renseigner',
  education: 'À renseigner',
  height: 'À renseigner',
  languages: ['À renseigner'],
  lookingFor: 'À définir selon tes envies.',
  lifestyle: ['À compléter'],
  proposedActivities: [
    { activity: 'Brunch', days: ['Samedi', 'Dimanche'], times: ['11:00', '13:00'] },
    { activity: 'Balade au parc', days: ['Samedi'], times: ['14:00', '16:00'] },
  ],
};

const emptyEditableProfile: EditableProfile = {
  name: '',
  birthDate: '',
  age: '',
  gender: '',
  sexualOrientation: '',
  preferredGenders: '',
  preferredOrientations: '',
  country: '',
  searchScope: 'radius',
  searchCountry: '',
  searchRadiusKm: '50',
  city: '',
  bio: '',
  interests: '',
  occupation: '',
  education: '',
  height: '',
  languages: '',
  lookingFor: '',
  lifestyle: '',
};

const parseProfileList = (value: string, fallback: string[]) => {
  const items = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
};

const normalizeCityName = (value: string) =>
  value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr')
    .replace(/[^a-z0-9]/g, '');

function getCityEditDistance(first: string, second: string): number {
  const previousRow = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let firstIndex = 0; firstIndex < first.length; firstIndex += 1) {
    const currentRow = [firstIndex + 1];
    for (let secondIndex = 0; secondIndex < second.length; secondIndex += 1) {
      currentRow.push(
        Math.min(
          currentRow[secondIndex] + 1,
          previousRow[secondIndex + 1] + 1,
          previousRow[secondIndex] +
            (first[firstIndex] === second[secondIndex] ? 0 : 1),
        ),
      );
    }
    previousRow.splice(0, previousRow.length, ...currentRow);
  }
  return previousRow[second.length];
}

function getCityCorrection(value: string): string | undefined {
  const normalizedValue = normalizeCityName(value);
  if (!normalizedValue) {
    return undefined;
  }

  const exactMatch = profileChoices.cities.find(
    (city) => normalizeCityName(city) === normalizedValue,
  );
  if (exactMatch) {
    return exactMatch;
  }
  if (normalizedValue.length < 4) {
    return undefined;
  }

  const nearest = profileChoices.cities
    .map((city) => ({
      city,
      distance: getCityEditDistance(normalizedValue, normalizeCityName(city)),
    }))
    .filter((candidate) => candidate.distance <= 2)
    .sort((first, second) => first.distance - second.distance);
  if (
    nearest.length === 0 ||
    (nearest.length > 1 && nearest[0].distance === nearest[1].distance)
  ) {
    return undefined;
  }
  return nearest[0].city;
}

function toPerson(profile: SocialProfile): Person {
  const images = profile.photos.map((photo) => photo.uri);
  return {
    id: profile.id,
    name: profile.name,
    age: profile.age,
    gender: profile.gender,
    sexualOrientation: profile.sexualOrientation,
    country: profile.country,
    city: profile.city,
    distance: '',
    distanceKm: 0,
    image: images[0],
    images,
    bio: profile.bio,
    interests: profile.interests,
    occupation: profile.occupation,
    education: profile.education,
    height: profile.height,
    languages: profile.languages,
    lookingFor: profile.lookingFor,
    lifestyle: profile.lifestyle,
    proposedActivities: profile.proposedActivities,
    isDemo: profile.isDemo ?? false,
  };
}

const tabItems: { id: Tab; icon: string; label: string }[] = [
  { id: 'discover', icon: '⌕', label: 'Découvrir' },
  { id: 'likes', icon: '♡', label: 'Likes' },
  { id: 'chats', icon: '▤', label: 'Messages' },
  { id: 'notifications', icon: '♧', label: 'Alertes' },
  { id: 'profile', icon: '◉', label: 'Profil' },
];

export default function App() {
  return (
    <LanguageProvider>
      <BolingoApp />
    </LanguageProvider>
  );
}

function BolingoApp() {
  const { language, setLanguage, languageSaveFailed } = useLanguage();
  const translate = (message: string) => translateText(message, language);
  const authUrl = Linking.useLinkingURL();
  const lastHandledAuthUrl = useRef<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('discover');
  const [hasEnteredDemo, setHasEnteredDemo] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [infoPage, setInfoPage] = useState<InfoPage | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [safetyFlow, setSafetyFlow] = useState<SafetyFlow | null>(null);
  const [matchJourney, setMatchJourney] = useState<{
    person: Person;
    stage: MatchStage;
    matchId?: string;
  } | null>(null);
  const [meetingSelections, setMeetingSelections] = useState<MeetingSelection[]>([]);
  const [activityProposalLoading, setActivityProposalLoading] = useState(false);
  const [queuePosition, setQueuePosition] = useState<number | null>(3);
  const [activityProposals, setActivityProposals] = useState<ActivityProposal[]>([]);
  const [activityProposalsLoading, setActivityProposalsLoading] = useState(false);
  const [activityProposalResponseLoading, setActivityProposalResponseLoading] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [profilePhotoItems, setProfilePhotoItems] = useState<ProfilePhoto[]>([]);
  const [profileDetails, setProfileDetails] =
    useState<EditableProfile>(emptyEditableProfile);
  const [myActivities, setMyActivities] = useState(myProfile.proposedActivities);
  const [liveProfiles, setLiveProfiles] = useState<SocialProfile[]>([]);
  const [isDiscoverable, setIsDiscoverable] = useState(false);
  const [accountDataReady, setAccountDataReady] = useState(false);
  const [accountLoadError, setAccountLoadError] = useState('');
  const [accountLoadAttempt, setAccountLoadAttempt] = useState(0);
  const [liveMatches, setLiveMatches] = useState<MatchSummary[]>([]);
  const [notifications, setNotifications] = useState<SocialNotification[]>([]);
  const [incomingLikesCount, setIncomingLikesCount] = useState(0);
  const [incomingLikers, setIncomingLikers] = useState<SocialProfile[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [profileReturnToMatchId, setProfileReturnToMatchId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [discoveryQuery, setDiscoveryQuery] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [likedProfileIds, setLikedProfileIds] = useState<string[]>([]);
  const [seenProfileIds, setSeenProfileIds] = useState<string[]>([]);
  const [blockedProfileIds, setBlockedProfileIds] = useState<string[]>([]);
  const [reportedProfileIds, setReportedProfileIds] = useState<string[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(
    profilesByDistance[0]?.id ?? null,
  );
  const [likesUsed, setLikesUsed] = useState(0);
  const [lastLikeAt, setLastLikeAt] = useState<number | null>(null);
  const [clockNow, setClockNow] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const isRealAccount = Boolean(authUserId && !hasEnteredDemo);
  const profilePhotos = profilePhotoItems.map((photo) => photo.uri);
  const availableProfiles: Person[] = isRealAccount
    ? liveProfiles.map((profile) => {
        const distanceKm = getDistanceBetweenCities(
          profileDetails.city,
          profile.city,
        );
        return {
          ...toPerson(profile),
          distanceKm: distanceKm ?? 0,
          distance: distanceKm === undefined ? '' : `À ${distanceKm} km`,
        };
      })
    : profilesByDistance;
  const selectedOrientations = parseProfileList(
    profileDetails.preferredOrientations,
    [],
  );
  const selectedGenders = parseProfileList(profileDetails.preferredGenders, []);
  const searchRadiusKm = Number(profileDetails.searchRadiusKm) || 50;
  const hasSearchCityCoordinates = Boolean(getCityCoordinates(profileDetails.city));
  const discoveryProfiles = availableProfiles.filter((profile) => {
    if (selectedGenders.length > 0 && !selectedGenders.includes(profile.gender)) {
      return false;
    }

    if (
      selectedOrientations.length > 0 &&
      !selectedOrientations.includes(profile.sexualOrientation)
    ) {
      return false;
    }

    if (profileDetails.searchScope === 'all') {
      return true;
    }

    if (profileDetails.searchScope === 'country') {
      const country = profileDetails.searchCountry.trim() || profileDetails.country;
      return Boolean(
        country &&
          normalizeCityName(profile.country) === normalizeCityName(country),
      );
    }

    if (!isRealAccount) {
      return profile.distanceKm <= searchRadiusKm;
    }

    if (!hasSearchCityCoordinates) {
      return true;
    }

    const distance = getDistanceBetweenCities(profileDetails.city, profile.city);
    return distance !== undefined && distance <= searchRadiusKm;
  });
  const filteredDiscoveryProfiles = discoveryProfiles.filter((profile) => {
    const query = discoveryQuery.trim().toLocaleLowerCase('fr');
    if (!query) {
      return true;
    }
    return [
      profile.name,
      profile.city,
      profile.country,
      profile.bio,
      profile.occupation,
      ...profile.interests,
    ].some((value) => value.toLocaleLowerCase('fr').includes(query));
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthReady(true);
      return;
    }

    let active = true;
    const supabase = getSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setAuthUserId(session?.user.id ?? null);
      }
    });

    supabase.auth.getSession()
      .then(({ data: sessionData, error }) => {
        if (!active) {
          return;
        }
        if (error) {
          setAuthNotice(error.message);
        } else {
          setAuthUserId(sessionData.session?.user.id ?? null);
        }
        setAuthReady(true);
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthNotice(
            error instanceof Error
              ? error.message
              : 'Impossible de vérifier la session Supabase.',
          );
          setAuthReady(true);
        }
      });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authUserId || hasEnteredDemo) {
      setAccountDataReady(false);
      setAccountLoadError('');
      return;
    }

    let active = true;
    setAccountDataReady(false);
    setAccountLoadError('');
    Promise.all([
      loadMyProfile(authUserId),
      loadDiscoverableProfiles(authUserId),
      loadLikedProfileIds(authUserId),
      loadMatches(authUserId),
      loadNotifications(authUserId),
    ])
        .then(([account, profiles, likes, matches, accountNotifications]) => {
        if (!active) {
          return;
        }
        setProfileDetails(account.details);
        setMyActivities(account.activities);
        setProfilePhotoItems(account.photos);
        setIsDiscoverable(account.isDiscoverable);
        setIsPremium(account.isPremium);
        setLikesUsed(account.likesUsed);
        setLastLikeAt(account.lastLikeAt ? Date.parse(account.lastLikeAt) : null);
        setClockNow(Date.now());
        setLiveProfiles(profiles);
        setLikedProfileIds(likes.outgoingIds);
        setIncomingLikesCount(likes.incomingCount);
        setIncomingLikers(likes.incomingProfiles);
        setLiveMatches(matches);
        setNotifications(accountNotifications);
        setCurrentProfileId(
          profiles.find((profile) => !likes.outgoingIds.includes(profile.id))?.id ?? null,
        );
        setAccountDataReady(true);
      })
      .catch((error: unknown) => {
        if (active) {
          setAccountLoadError(
            error instanceof Error
              ? error.message
              : 'Impossible de charger ton compte Supabase.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [authUserId, hasEnteredDemo, accountLoadAttempt]);

  useEffect(() => {
    if (!isRealAccount || !accountDataReady || !authUserId) {
      return;
    }

    const timer = setTimeout(() => {
      const age = getEditableProfileAge(profileDetails);
      if (
        isDiscoverable &&
        (!age ||
          age < 18 ||
          age > 120 ||
          !profileDetails.name.trim() ||
          !profileDetails.city.trim())
      ) {
        setNotice(
          'Pour enregistrer ton profil visible, renseigne un prénom, une ville et un âge valide (18 ans minimum), ou masque-le le temps de le compléter.',
        );
        return;
      }

      saveMyProfile(authUserId, profileDetails, myActivities).catch((error: unknown) => {
        setNotice(
          error instanceof Error
            ? `Profil non enregistré : ${error.message}`
            : 'Impossible d’enregistrer le profil.',
        );
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [
    authUserId,
    isRealAccount,
    accountDataReady,
    isDiscoverable,
    profileDetails,
    myActivities,
  ]);

  useEffect(() => {
    if (!isRealAccount || !activeMatchId) {
      return;
    }

    let active = true;
    setChatLoading(true);
    loadMessages(activeMatchId)
      .then((messages) => {
        if (active) {
          setChatMessages(messages);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setNotice(
            error instanceof Error ? error.message : 'Impossible de charger les messages.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setChatLoading(false);
        }
      });

    const channel = getSupabaseClient()
      .channel(`match-messages-${activeMatchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${activeMatchId}`,
        },
        (payload) => {
          const message = payload.new as ChatMessage;
          if (active) {
            setChatMessages((current) =>
              current.some((item) => item.id === message.id)
                ? current
                : [...current, message],
            );
          }
        },
      )
      .subscribe();

    return () => {
      active = false;
      void getSupabaseClient().removeChannel(channel);
    };
  }, [isRealAccount, activeMatchId]);

  useEffect(() => {
    if (!isRealAccount || !activeMatchId) {
      setActivityProposals([]);
      setActivityProposalsLoading(false);
      return;
    }

    let active = true;
    setActivityProposals([]);
    setActivityProposalsLoading(true);
    loadActivityProposals(activeMatchId)
      .then((proposals) => {
        if (active) {
          setActivityProposals(proposals);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setNotice(
            error instanceof Error
              ? `Impossible de charger les propositions : ${error.message}`
              : 'Impossible de charger les propositions.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setActivityProposalsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isRealAccount, activeMatchId]);

  useEffect(() => {
    if (!isRealAccount || !authUserId) {
      return;
    }

    const channel = getSupabaseClient()
      .channel(`activity-proposals-${authUserId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'activity_proposals' },
        (payload) => {
          const proposal = payload.new as ActivityProposal;
          const match = liveMatches.find((item) => item.id === proposal.match_id);
          if (!match) {
            return;
          }

          if (payload.eventType === 'INSERT' && proposal.proposer_id !== authUserId) {
            setNotice(`${match.person.name} t’a envoyé une proposition d’activité.`);
            setTimeout(() => setNotice(''), 5000);
          } else if (
            payload.eventType === 'UPDATE' &&
            proposal.proposer_id === authUserId &&
            proposal.status !== 'pending'
          ) {
            setNotice(
              proposal.status === 'accepted'
                ? `${match.person.name} a accepté ta proposition d’activité.`
                : `${match.person.name} a décliné ta proposition d’activité.`,
            );
            setTimeout(() => setNotice(''), 5000);
          }

          if (activeMatchId === proposal.match_id) {
            loadActivityProposals(proposal.match_id)
              .then(setActivityProposals)
              .catch((error: unknown) => {
                setNotice(
                  error instanceof Error
                    ? `Impossible d’actualiser les propositions : ${error.message}`
                    : 'Impossible d’actualiser les propositions.',
                );
              });
          }
        },
      )
      .subscribe();

    return () => {
      void getSupabaseClient().removeChannel(channel);
    };
  }, [isRealAccount, authUserId, liveMatches, activeMatchId]);

  useEffect(() => {
    if (!isRealAccount || !authUserId) {
      return;
    }

    const channel = getSupabaseClient()
      .channel(`account-matches-${authUserId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'matches' },
        () => {
          loadMatches(authUserId)
            .then((matches) => {
              setLiveMatches(matches);
            })
            .catch((error: unknown) => {
              setNotice(
                error instanceof Error ? error.message : 'Impossible de charger le nouveau match.',
              );
            });
        },
      )
      .subscribe();

    return () => {
      void getSupabaseClient().removeChannel(channel);
    };
  }, [isRealAccount, authUserId]);

  useEffect(() => {
    if (!isRealAccount || !authUserId) {
      return;
    }

    const channel = getSupabaseClient()
      .channel(`account-notifications-${authUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${authUserId}`,
        },
        (payload) => {
          const incoming = payload.new as SocialNotification;
          loadNotifications(authUserId)
            .then((items) => {
              setNotifications(items);
              const actor =
                liveMatches.find((match) => match.person.id === incoming.actor_id)
                  ?.person.name ??
                liveProfiles.find((profile) => profile.id === incoming.actor_id)?.name ??
                'Quelqu’un';
              const noticeText =
                incoming.event_type === 'like'
                  ? `${actor} a aimé ton profil.`
                  : incoming.event_type === 'match'
                    ? `Tu as un nouveau match avec ${actor} !`
                    : incoming.event_type === 'message'
                      ? `Nouveau message de ${actor}.`
                      : incoming.event_type === 'activity_proposal'
                        ? `${actor} t’a envoyé une proposition d’activité.`
                        : incoming.event_type === 'proposal_accepted'
                          ? `${actor} a accepté ta proposition d’activité.`
                          : `${actor} a décliné ta proposition d’activité.`;
              if (incoming.match_id && activeMatchId === incoming.match_id) {
                if (incoming.event_type === 'message') {
                  void markMessagesRead(incoming.match_id, authUserId).catch(
                    (error: unknown) => {
                      setNotice(
                        error instanceof Error
                          ? `Impossible de marquer le message comme lu : ${error.message}`
                          : 'Impossible de marquer le message comme lu.',
                      );
                    },
                  );
                }
                void markNotificationsRead(authUserId, undefined, incoming.match_id)
                  .then(() =>
                    setNotifications((current) =>
                      current.map((item) =>
                        item.match_id === incoming.match_id
                          ? { ...item, read_at: new Date().toISOString() }
                          : item,
                      ),
                    ),
                  )
                  .catch((error: unknown) => {
                    setNotice(
                      error instanceof Error
                        ? `Impossible de marquer la notification comme lue : ${error.message}`
                        : 'Impossible de marquer la notification comme lue.',
                    );
                  });
              } else {
                setNotice(noticeText);
                setTimeout(() => setNotice(''), 5000);
              }
            })
            .catch((error: unknown) => {
              setNotice(
                error instanceof Error
                  ? `Impossible de charger les notifications : ${error.message}`
                  : 'Impossible de charger les notifications.',
              );
            });

          if (incoming.event_type === 'like') {
            loadLikedProfileIds(authUserId)
              .then((likes) => {
                setLikedProfileIds(likes.outgoingIds);
                setIncomingLikesCount(likes.incomingCount);
                setIncomingLikers(likes.incomingProfiles);
              })
              .catch((error: unknown) => {
                setNotice(
                  error instanceof Error
                    ? `Impossible d’actualiser les likes : ${error.message}`
                    : 'Impossible d’actualiser les likes.',
                );
              });
          }
          if (incoming.event_type === 'match') {
            loadMatches(authUserId)
              .then(setLiveMatches)
              .catch((error: unknown) => {
                setNotice(
                  error instanceof Error
                    ? `Impossible d’actualiser les matchs : ${error.message}`
                    : 'Impossible d’actualiser les matchs.',
                );
              });
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${authUserId}`,
        },
        () => {
          loadNotifications(authUserId)
            .then(setNotifications)
            .catch((error: unknown) => {
              setNotice(
                error instanceof Error
                    ? `Impossible d’actualiser les notifications : ${error.message}`
                    : 'Impossible d’actualiser les notifications.',
              );
            });
        },
      )
      .subscribe();

    return () => {
      void getSupabaseClient().removeChannel(channel);
    };
  }, [isRealAccount, authUserId, activeMatchId, liveMatches, liveProfiles]);

  useEffect(() => {
    if (
      !isSupabaseConfigured ||
      !authUrl ||
      lastHandledAuthUrl.current === authUrl
    ) {
      return;
    }

    const code = getLinkParameter(authUrl, 'code');
    const accessToken = getLinkParameter(authUrl, 'access_token');
    const refreshToken = getLinkParameter(authUrl, 'refresh_token');
    if (!code && (!accessToken || !refreshToken)) {
      return;
    }

    lastHandledAuthUrl.current = authUrl;
    const auth = getSupabaseClient().auth;
    let completeSignIn;
    if (code) {
      completeSignIn = auth.exchangeCodeForSession(code);
    } else if (accessToken && refreshToken) {
      completeSignIn = auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    } else {
      return;
    }

    completeSignIn
      .then(({ data, error }) => {
        if (error) {
          setAuthNotice(error.message);
        } else if (data.session) {
          setAuthUserId(data.session.user.id);
          setAuthNotice('');
        }
      })
      .catch((error: unknown) => {
        setAuthNotice(
          error instanceof Error ? error.message : 'Le lien de connexion a échoué.',
        );
      });
  }, [authUrl]);

  const openSupportEmail = async () => {
    try {
      await Linking.openURL(
        `mailto:contact@test.com?subject=${encodeURIComponent(
          translate('Question pour Bolingo'),
        )}`,
      );
    } catch {
      setNotice(translate('Impossible d’ouvrir l’application e-mail.'));
      setTimeout(() => setNotice(''), 4000);
    }
  };
  const availableDiscoveryProfiles = filteredDiscoveryProfiles.filter(
    (profile) =>
      !blockedProfileIds.includes(profile.id) &&
      !likedProfileIds.includes(profile.id),
  );
  const person =
    availableDiscoveryProfiles.find(
      (profile) =>
        profile.id === currentProfileId,
    ) ??
    availableDiscoveryProfiles[0] ??
    null;
  const enteredAge = getEditableProfileAge(profileDetails);
  const validAge = enteredAge !== undefined && enteredAge >= 18 && enteredAge <= 120;
  const personalProfile: Person = {
    ...myProfile,
    isDemo: !isRealAccount,
    name: profileDetails.name.trim() || myProfile.name,
    age: validAge ? enteredAge : undefined,
    gender: profileDetails.gender,
    sexualOrientation: profileDetails.sexualOrientation,
    country: profileDetails.country.trim(),
    city: profileDetails.city.trim() || myProfile.city,
    image: profilePhotos[0],
    images: profilePhotos,
    bio: profileDetails.bio.trim() || myProfile.bio,
    interests: parseProfileList(profileDetails.interests, myProfile.interests),
    occupation: profileDetails.occupation.trim() || myProfile.occupation,
    education: profileDetails.education.trim() || myProfile.education,
    height: profileDetails.height.trim() || myProfile.height,
    languages: parseProfileList(profileDetails.languages, myProfile.languages),
    lookingFor: profileDetails.lookingFor.trim() || myProfile.lookingFor,
    lifestyle: parseProfileList(profileDetails.lifestyle, myProfile.lifestyle),
    proposedActivities: myActivities,
  };
  const profileCompletionFields = Object.values(profileDetails).filter(
    (value) => value.trim().length > 0,
  ).length;
  const profileCompletion = Math.round(
    ((profileCompletionFields + (profilePhotos.length > 0 ? 1 : 0)) /
    (Object.keys(profileDetails).length + 1)) *
    100,
  );
  const likeLimit = isPremium ? 50 : 25;
  const quotaWindowExpired =
    lastLikeAt !== null && clockNow - lastLikeAt >= likesWindowMs;
  const activeLikesUsed = quotaWindowExpired ? 0 : likesUsed;
  const likesRemaining = Math.max(0, likeLimit - activeLikesUsed);
  const likeResetMs =
    lastLikeAt === null
      ? 0
      : Math.max(0, lastLikeAt + likesWindowMs - clockNow);
  const sentLikeProfiles = availableProfiles
    .filter(
      (profile) =>
        likedProfileIds.includes(profile.id) &&
        !liveMatches.some((match) => match.person.id === profile.id),
    );
  const unreadNotifications = notifications.filter((item) => !item.read_at);
  const unreadLikes = unreadNotifications.filter(
    (item) => item.event_type === 'like',
  ).length;
  const unreadChats = unreadNotifications.filter(
    (item) => item.event_type !== 'like',
  ).length;

  useEffect(() => {
    if (lastLikeAt === null) {
      return;
    }

    const timer = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [lastLikeAt]);

  const advanceDiscovery = (liked: boolean, feedback: string) => {
    if (!person) {
      return;
    }

    const nextLikedIds =
      liked && !likedProfileIds.includes(person.id)
        ? [...likedProfileIds, person.id]
        : likedProfileIds;
    const nextSeenIds = [...seenProfileIds, person.id];
    const unseenProfiles = availableDiscoveryProfiles.filter(
      (profile) =>
        !nextSeenIds.includes(profile.id),
    );
    const nearestInRadius = unseenProfiles[0];

    if (liked) {
      setLikedProfileIds(nextLikedIds);
    }
    setSeenProfileIds(nextSeenIds);

    if (nearestInRadius) {
      setCurrentProfileId(nearestInRadius.id);
      setNotice(feedback);
    } else {
      const profilesNotLiked = filteredDiscoveryProfiles.filter(
        (profile) =>
          !blockedProfileIds.includes(profile.id) &&
          !nextLikedIds.includes(profile.id),
      );

      if (profilesNotLiked.length > 0) {
        setSeenProfileIds([]);
        setCurrentProfileId(profilesNotLiked[0].id);
        setNotice(`${feedback} Les profils non likés reviennent dans la découverte.`);
      } else {
        setCurrentProfileId(null);
        setNotice('Tu as aimé tous les profils disponibles pour le moment.');
      }
    }

    setTimeout(() => setNotice(''), 3000);
  };

  const pickProfilePhotos = async () => {
    const remainingSlots = maxProfilePhotos - profilePhotos.length;
    if (remainingSlots <= 0) {
      setNotice(`Tu peux ajouter jusqu’à ${maxProfilePhotos} photos.`);
      setTimeout(() => setNotice(''), 3000);
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        quality: 0.85,
      });

      if (!result.canceled) {
        const newAssets = result.assets.filter(
          (asset) => !profilePhotos.includes(asset.uri),
        );
        if (newAssets.length > 0 && isRealAccount && authUserId) {
          const photos = await uploadProfilePhotos(
            authUserId,
            newAssets,
            profilePhotoItems,
          );
          setProfilePhotoItems(photos);
          setNotice(`${newAssets.length} photo(s) enregistrée(s) sur ton profil.`);
        } else if (newAssets.length > 0) {
          setProfilePhotoItems((current) => [
            ...current,
            ...newAssets.map((asset, index) => ({
              id: `demo-${Date.now()}-${index}`,
              path: '',
              uri: asset.uri,
            })),
          ].slice(0, maxProfilePhotos));
          setNotice(
            `${newAssets.length} photo(s) ajoutée(s). Elles restent sur cet appareil dans cette démo.`,
          );
        }
        setTimeout(() => setNotice(''), 4000);
      }
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);
      setNotice(`Impossible d’ouvrir la galerie : ${details}`);
      setTimeout(() => setNotice(''), 5000);
    }
  };

  const removeProfilePhoto = async (uri: string) => {
    const photo = profilePhotoItems.find((item) => item.uri === uri);
    if (!photo) {
      return;
    }
    const remaining = profilePhotoItems.filter((item) => item.uri !== uri);
    if (isRealAccount) {
      try {
        await deleteProfilePhoto(photo);
        await reorderProfilePhotos(remaining);
        setProfilePhotoItems(remaining);
      } catch (error) {
        setNotice(
          error instanceof Error ? error.message : 'Impossible de retirer cette photo.',
        );
      }
      return;
    }
    setProfilePhotoItems(remaining);
  };

  const setProfilePhotoAsCover = async (uri: string) => {
    const reordered = [
      ...profilePhotoItems.filter((photo) => photo.uri === uri),
      ...profilePhotoItems.filter((photo) => photo.uri !== uri),
    ];
    if (isRealAccount) {
      try {
        await reorderProfilePhotos(reordered);
      } catch (error) {
        setNotice(
          error instanceof Error ? error.message : 'Impossible de réorganiser les photos.',
        );
        return;
      }
    }
    setProfilePhotoItems(reordered);
  };

  const toggleProfileDiscoverability = async () => {
    if (!authUserId || !isRealAccount) {
      setNotice('Connecte-toi pour publier ton profil.');
      return;
    }

    const shouldPublish = !isDiscoverable;
    if (shouldPublish) {
      if (!validAge || !profileDetails.name.trim() || !profileDetails.city.trim()) {
        setNotice('Ajoute ton prénom, ta ville et un âge valide (18 ans minimum).');
        return;
      }
    }

    try {
      if (shouldPublish) {
        await saveMyProfile(authUserId, profileDetails, myActivities);
      }
      await setProfileDiscoverability(authUserId, shouldPublish);
      setIsDiscoverable(shouldPublish);
      setNotice(
        shouldPublish
          ? 'Ton profil est maintenant visible dans la découverte.'
          : 'Ton profil n’apparaît plus dans la découverte.',
      );
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Impossible de modifier la visibilité.',
      );
    }
    setTimeout(() => setNotice(''), 4000);
  };

  const markAccountNotificationsRead = async (
    eventTypes?: SocialNotification['event_type'][],
    matchId?: string,
  ) => {
    if (!isRealAccount || !authUserId) {
      return;
    }

    try {
      await markNotificationsRead(authUserId, eventTypes, matchId);
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((item) =>
          !item.read_at &&
          (!eventTypes || eventTypes.includes(item.event_type)) &&
          (!matchId || item.match_id === matchId)
            ? { ...item, read_at: readAt }
            : item,
        ),
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Impossible de marquer les notifications comme lues : ${error.message}`
          : 'Impossible de marquer les notifications comme lues.',
      );
    }
  };

  const openLiveMatch = (matchId: string) => {
    setSelectedPerson(null);
    setProfileReturnToMatchId(null);
    setMatchJourney(null);
    setActiveMatchId(matchId);
    setChatDraft('');
    if (authUserId && isRealAccount) {
      void markMessagesRead(matchId, authUserId).catch((error: unknown) => {
        setNotice(
          error instanceof Error
            ? `Impossible de marquer les messages comme lus : ${error.message}`
            : 'Impossible de marquer les messages comme lus.',
        );
      });
      void markAccountNotificationsRead(undefined, matchId);
    }
  };

  const startLiveMatchFlow = (match: MatchSummary) => {
    setActiveTab('chats');
    openLiveMatch(match.id);
  };

  const startActivityProposalFlow = (matchId: string) => {
    const match = liveMatches.find((item) => item.id === matchId);
    if (!match) {
      setNotice('Cette conversation n’est plus disponible.');
      return;
    }

    const ownProposals = activityProposals.filter(
      (proposal) => proposal.proposer_id === authUserId,
    );
    const pendingProposal = [...ownProposals]
      .reverse()
      .find((proposal) => proposal.status === 'pending');
    setMeetingSelections(
      isPremium && pendingProposal ? pendingProposal.selections : [],
    );
    setMatchJourney({
      person: toPerson(match.person),
      stage: 'options',
      matchId: match.id,
    });
    setActiveMatchId(null);
  };

  const updateProfileField = (field: keyof EditableProfile, value: string) => {
    setProfileDetails((current) =>
      field === 'birthDate'
        ? {
            ...current,
            birthDate: value,
            age:
              getAgeFromBirthDate(value)?.toString() ??
              (value.trim() ? '' : current.age),
          }
        : { ...current, [field]: value },
    );
  };

  const submitChatMessage = async () => {
    const body = chatDraft.trim();
    if (!body || !activeMatchId || !authUserId) {
      return;
    }
    try {
      const message = await sendMessage(activeMatchId, authUserId, body);
      setChatMessages((current) =>
        current.some((item) => item.id === message.id) ? current : [...current, message],
      );
      setChatDraft('');
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Impossible d’envoyer le message.',
      );
    }
  };

  const removeSentLike = async (target: Person) => {
    try {
      if (isRealAccount) {
        await removeLike(target.id);
      }
      setLikedProfileIds((current) =>
        current.filter((profileId) => profileId !== target.id),
      );
      setSeenProfileIds((current) =>
        current.filter((profileId) => profileId !== target.id),
      );
      setCurrentProfileId(target.id);
      setActiveTab('discover');
      setNotice(`Like retiré. Tu peux retrouver ${target.name} dans Découvrir.`);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Impossible de retirer ce like.',
      );
    }
    setTimeout(() => setNotice(''), 4000);
  };

  const sendLike = async (
    target: Person,
    kind: 'Like' | 'Super like' = 'Like',
  ): Promise<boolean> => {
    if (isRealAccount && target.isDemo === true) {
      advanceDiscovery(
        true,
        `${target.name} est un profil test : le like n’est pas enregistré.`,
      );
      setTimeout(() => setNotice(''), 4000);
      return true;
    }

    if (isRealAccount) {
      try {
        const result = await submitLike(
          target.id,
          kind === 'Like' ? 'like' : 'super_like',
        );
        setLikesUsed(result.likesUsed);
        setClockNow(Date.now());
        setLastLikeAt(Date.now());
        advanceDiscovery(
          true,
          kind === 'Like'
            ? `Like envoyé à ${target.name} ♡`
            : `Super like envoyé à ${target.name} ✦`,
        );
        if (result.matchId) {
          const matches = await loadMatches(authUserId!);
          setLiveMatches(matches);
          setActiveTab('chats');
          setNotice(`C’est un match avec ${target.name} !`);
          setTimeout(() => setNotice(''), 4000);
        }
        return true;
      } catch (error) {
        setNotice(
          error instanceof Error ? error.message : 'Impossible d’envoyer ce like.',
        );
        setTimeout(() => setNotice(''), 4000);
        return false;
      }
    }

    const now = Date.now();
    const likesInCurrentWindow =
      lastLikeAt !== null && now - lastLikeAt < likesWindowMs ? likesUsed : 0;

    if (likesInCurrentWindow >= likeLimit) {
      setNotice(
        `Limite de ${likeLimit} likes atteinte. Renouvellement dans ${formatCountdown(
          lastLikeAt === null
            ? 0
            : Math.max(0, lastLikeAt + likesWindowMs - now),
        )}.`,
      );
      setTimeout(() => setNotice(''), 3000);
      return false;
    }

    setLikesUsed(likesInCurrentWindow + 1);
    setLastLikeAt(now);
    setClockNow(now);
    advanceDiscovery(
      true,
      kind === 'Like'
        ? `Like envoyé à ${target.name} ♡`
        : `Super like envoyé à ${target.name} ✦`,
    );
    return true;
  };

  const openPremium = () => {
    setNotice('');
    setActiveTab('plus');
  };

  const addMyActivity = (activity: ActivityOption) => {
    const activityLimit = isPremium ? 10 : 3;
    if (myActivities.some((item) => item.activity === activity.activity)) {
      return;
    }
    if (myActivities.length >= activityLimit) {
      setNotice(
        isPremium
          ? 'Tu as atteint la limite de 10 activités de cette maquette.'
          : 'La limite gratuite est de 3 activités. Découvre Plus pour en ajouter jusqu’à 10.',
      );
      setTimeout(() => setNotice(''), 3000);
      return;
    }

    setMyActivities([
      ...myActivities,
      { activity: activity.activity, days: [], times: [] },
    ]);
  };

  const updateMyActivity = (updatedActivity: ActivityOption) => {
    setMyActivities((current) =>
      current.map((activity) =>
        activity.activity === updatedActivity.activity ? updatedActivity : activity,
      ),
    );
  };

  const removeMyActivity = (activityName: string) => {
    setMyActivities((current) =>
      current.filter((activity) => activity.activity !== activityName),
    );
  };

  const startMatchDemo = () => {
    setActiveTab('chats');
    setSelectedPerson(null);
    setMeetingSelections([]);
    setQueuePosition(3);
    setNotice('');
    setMatchJourney({ person: people[0], stage: 'options' });
  };

  const signOutOfDemo = async () => {
    if (authUserId && isSupabaseConfigured) {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) {
        setNotice(error.message);
        return;
      }
    }

    setProfilePhotoItems([]);
    setProfileDetails(emptyEditableProfile);
    setMyActivities(myProfile.proposedActivities);
    setLiveProfiles([]);
    setLiveMatches([]);
    setNotifications([]);
    setIncomingLikesCount(0);
    setIncomingLikers([]);
    setIsDiscoverable(false);
    setAccountDataReady(false);
    setActiveMatchId(null);
    setChatMessages([]);
    setChatDraft('');
    setDiscoveryQuery('');
    setLikedProfileIds([]);
    setSeenProfileIds([]);
    setBlockedProfileIds([]);
    setReportedProfileIds([]);
    setCurrentProfileId(profilesByDistance[0]?.id ?? null);
    setLikesUsed(0);
    setLastLikeAt(null);
    setClockNow(Date.now());
    setIsPremium(false);
    setMeetingSelections([]);
    setQueuePosition(3);
    setSelectedPerson(null);
    setSafetyFlow(null);
    setMatchJourney(null);
    setInfoPage(null);
    setActiveTab('discover');
    setNotice('');
    setAuthNotice('');
    setHasEnteredDemo(false);
  };

  if (!authReady && !hasEnteredDemo) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.authScreen}>
          <Text style={styles.authDemoNote}>Vérification de la session…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasEnteredDemo && !authUserId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <AuthScreen
          notice={authNotice}
          supabaseConfigured={isSupabaseConfigured}
          onAuthSuccess={(userId, message) => {
            setAuthUserId(userId);
            setNotice(message);
            setTimeout(() => setNotice(''), 5000);
          }}
          onContinueDemo={() => {
            setAuthNotice('');
            setHasEnteredDemo(true);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.app}>
        {!activeMatchId && (
          <Header
            onPremiumPress={openPremium}
            showPremium={!selectedPerson && !safetyFlow && !infoPage && !matchJourney}
            isPremium={isPremium}
          />
        )}

        {infoPage ? (
          <InformationScreen
            page={infoPage}
            language={language}
            onBack={() => setInfoPage(infoPage === 'settings' ? null : 'settings')}
            onContactPress={openSupportEmail}
            languageSaveFailed={languageSaveFailed}
            onLanguageChange={setLanguage}
            onOpenInfo={setInfoPage}
            onLogout={signOutOfDemo}
          />
        ) : safetyFlow ? (
          <SafetyActionScreen
            person={safetyFlow.person}
            mode={safetyFlow.mode}
            alreadyReported={reportedProfileIds.includes(safetyFlow.person.id)}
            onBack={() => setSafetyFlow(null)}
            onReport={async (reason) => {
              if (isRealAccount && safetyFlow.person.isDemo !== true) {
                try {
                  const { error } = await getSupabaseClient()
                    .from('user_reports')
                    .insert({
                      reporter_id: authUserId,
                      reported_id: safetyFlow.person.id,
                      reason,
                    });
                  if (error) {
                    throw new Error(error.message);
                  }
                } catch (error) {
                  setNotice(
                    error instanceof Error ? error.message : 'Le signalement a échoué.',
                  );
                  return;
                }
              }
              setReportedProfileIds((current) =>
                current.includes(safetyFlow.person.id)
                  ? current
                  : [...current, safetyFlow.person.id],
              );
              setSafetyFlow(null);
              setNotice(
                isRealAccount && safetyFlow.person.isDemo !== true
                  ? `Signalement « ${reason} » transmis à Bolingo.`
                  : `Signalement « ${reason} » noté dans cette démo uniquement. Il n’a pas été transmis.`,
              );
              setTimeout(() => setNotice(''), 5000);
            }}
            onBlock={async () => {
              const blockedId = safetyFlow.person.id;
              if (
                isRealAccount &&
                authUserId &&
                safetyFlow.person.isDemo !== true
              ) {
                const { error } = await getSupabaseClient()
                  .from('user_blocks')
                  .insert({ blocker_id: authUserId, blocked_id: blockedId });
                if (error) {
                  setNotice(error.message);
                  return;
                }
              }
              const nextProfile = availableProfiles.find(
                (profile) =>
                  profile.id !== blockedId &&
                  !blockedProfileIds.includes(profile.id) &&
                  !likedProfileIds.includes(profile.id),
              );
              setBlockedProfileIds((current) =>
                current.includes(blockedId) ? current : [...current, blockedId],
              );
              setLiveMatches((current) =>
                current.filter((match) => match.person.id !== blockedId),
              );
              setLikedProfileIds((current) =>
                current.filter((profileId) => profileId !== blockedId),
              );
              setSeenProfileIds([]);
              setCurrentProfileId(nextProfile?.id ?? null);
              setSelectedPerson(null);
              setSafetyFlow(null);
              setNotice(
                isRealAccount && safetyFlow.person.isDemo !== true
                  ? `${safetyFlow.person.name} a été bloqué(e).`
                  : `${safetyFlow.person.name} masqué(e) dans cette démo. Le blocage ne sera pas conservé après fermeture.`,
              );
              setTimeout(() => setNotice(''), 5000);
            }}
          />
        ) : isRealAccount && accountLoadError ? (
          <View style={styles.accountLoadError}>
            <Text style={styles.emptyTitle}>Impossible de charger ton compte</Text>
            <Text style={styles.emptyDescription}>
              L’enregistrement est suspendu pour éviter d’écraser tes données.
              {` Détail : ${accountLoadError}`}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setAccountLoadAttempt((attempt) => attempt + 1)}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Réessayer</Text>
            </Pressable>
          </View>
        ) : isRealAccount && !accountDataReady ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Chargement de ton compte…</Text>
          </View>
        ) : activeMatchId ? (
          <ConversationScreen
            match={liveMatches.find((match) => match.id === activeMatchId)}
            messages={chatMessages}
            proposals={activityProposals}
            currentUserId={authUserId ?? ''}
            draft={chatDraft}
            loading={chatLoading}
            proposalsLoading={activityProposalsLoading}
            responseLoading={activityProposalResponseLoading}
            isPremium={isPremium}
            onDraftChange={setChatDraft}
            onSend={() => void submitChatMessage()}
            onBack={() => setActiveMatchId(null)}
            onOpenProfile={() => {
              const match = liveMatches.find((item) => item.id === activeMatchId);
              if (match) {
                setProfileReturnToMatchId(activeMatchId);
                setSelectedPerson(toPerson(match.person));
                setActiveMatchId(null);
              }
            }}
            onProposeActivity={() => startActivityProposalFlow(activeMatchId)}
            onRespondToProposal={(proposalId, status) => {
              setActivityProposalResponseLoading(true);
              void respondToActivityProposal(proposalId, status)
                .then(() => loadActivityProposals(activeMatchId).then(setActivityProposals))
                .catch((error: unknown) => {
                  setNotice(
                    error instanceof Error
                      ? `Impossible d’enregistrer ta réponse : ${error.message}`
                      : 'Impossible d’enregistrer ta réponse.',
                  );
                })
                .finally(() => setActivityProposalResponseLoading(false));
            }}
          />
        ) : selectedPerson ? (
          <FullProfileScreen
            person={
              selectedPerson.id === 'self'
                ? personalProfile
                : selectedPerson
            }
            photos={
              selectedPerson.id === 'self'
                ? profilePhotos
                : selectedPerson.images ??
                  (selectedPerson.image ? [selectedPerson.image] : [])
            }
            isOwnProfile={selectedPerson.id === 'self'}
            backLabel={profileReturnToMatchId ? 'Retour à la conversation' : undefined}
            onBack={() => {
              const matchId = profileReturnToMatchId;
              setSelectedPerson(null);
              setProfileReturnToMatchId(null);
              if (matchId) {
                setActiveMatchId(matchId);
              }
            }}
            onReport={
              selectedPerson.id === 'self'
                ? undefined
                : () => setSafetyFlow({ person: selectedPerson, mode: 'report' })
            }
            onBlock={
              selectedPerson.id === 'self'
                ? undefined
                : () => setSafetyFlow({ person: selectedPerson, mode: 'block' })
            }
            onLike={profileReturnToMatchId
              ? undefined
              : () => {
                  void sendLike(selectedPerson).then((sent) => {
                    if (sent) {
                      setSelectedPerson(null);
                    }
                  });
                }}
          />
        ) : matchJourney ? (
          matchJourney.stage === 'options' ? (
            <MatchOptionsScreen
              person={matchJourney.person}
              isPremium={isPremium}
              isLive={Boolean(matchJourney.matchId)}
              selections={meetingSelections}
              onSelectionChange={setMeetingSelections}
              onBack={() => {
                const matchId = matchJourney.matchId;
                setMatchJourney(null);
                if (matchId) {
                  openLiveMatch(matchId);
                }
              }}
              onOpenPlus={() =>
                setMatchJourney({ ...matchJourney, stage: 'plus-options' })
              }
              onConfirm={(selections) => {
                setMeetingSelections(selections);
                const matchId = matchJourney.matchId;
                if (matchId) {
                  setActivityProposalLoading(true);
                  void proposeMatchActivities(matchId, selections)
                    .then(async (proposalId) => {
                      const trackingErrors: string[] = [];
                      setQueuePosition(null);
                      try {
                        setQueuePosition(
                          await loadActivityProposalQueuePosition(matchId, proposalId),
                        );
                      } catch (error) {
                        trackingErrors.push(
                          error instanceof Error ? error.message : 'position inconnue',
                        );
                      }
                      try {
                        setActivityProposals(await loadActivityProposals(matchId));
                      } catch (error) {
                        trackingErrors.push(
                          error instanceof Error
                            ? error.message
                            : 'propositions impossibles à actualiser',
                        );
                      }
                      setMatchJourney({ ...matchJourney, stage: 'queue' });
                      setNotice(
                        trackingErrors.length > 0
                          ? `Proposition enregistrée, mais le suivi a échoué : ${trackingErrors.join(' · ')}`
                          : '',
                      );
                    })
                    .catch((error: unknown) => {
                      setNotice(
                        error instanceof Error
                          ? `Impossible d’envoyer la proposition : ${error.message}`
                          : 'Impossible d’envoyer la proposition.',
                      );
                    })
                    .finally(() => setActivityProposalLoading(false));
                  return;
                }
                setQueuePosition(3);
                setMatchJourney({ ...matchJourney, stage: 'queue' });
              }}
              submitting={activityProposalLoading}
            />
          ) : matchJourney.stage === 'queue' && meetingSelections.length > 0 ? (
            <MatchQueueScreen
              person={matchJourney.person}
              selections={meetingSelections}
              queuePosition={queuePosition}
              isPremium={isPremium}
              isLive={Boolean(matchJourney.matchId)}
              onBack={() => {
                if (!matchJourney.matchId || isPremium) {
                  setMatchJourney({ ...matchJourney, stage: 'options' });
                } else {
                  const matchId = matchJourney.matchId;
                  setMatchJourney(null);
                  openLiveMatch(matchId);
                }
              }}
              onOpenPlus={() =>
                setMatchJourney({ ...matchJourney, stage: 'plus-queue' })
              }
              onBoost={() => {
                setQueuePosition((current) =>
                  current === null ? null : Math.max(1, current - 1),
                );
                setNotice('Ta proposition a remonté d’une place dans cette démo.');
                setTimeout(() => setNotice(''), 3000);
              }}
              onClose={() => {
                const matchId = matchJourney.matchId;
                setMatchJourney(null);
                if (matchId) {
                  openLiveMatch(matchId);
                }
              }}
            />
          ) : matchJourney.stage === 'plus-options' ||
            matchJourney.stage === 'plus-queue' ? (
            <PlusScreen
              isPremium={isPremium}
              purchaseAvailable={!isRealAccount}
              priorityMode={matchJourney.stage === 'plus-queue'}
              onBack={() =>
                setMatchJourney({
                  ...matchJourney,
                  stage:
                    matchJourney.stage === 'plus-options' ? 'options' : 'queue',
                })
              }
              onContinue={() => {
                if (isRealAccount) {
                  setNotice('L’abonnement web n’est pas encore configuré.');
                  return;
                }
                setIsPremium(true);
                setNotice('Bolingo Plus est activé pour cette démonstration.');
                setTimeout(() => setNotice(''), 3000);
                setMatchJourney({
                  ...matchJourney,
                  stage:
                    matchJourney.stage === 'plus-options' ? 'options' : 'queue',
                });
              }}
            />
          ) : null
        ) : activeTab === 'notifications' ? (
          <NotificationsScreen
            notifications={notifications}
            actorName={(actorId) =>
              liveMatches.find((match) => match.person.id === actorId)?.person.name ??
              liveProfiles.find((profile) => profile.id === actorId)?.name ??
              people.find((profile) => profile.id === actorId)?.name ??
              'Quelqu’un'
            }
            onOpen={(notification) => {
              if (notification.event_type === 'like') {
                setActiveTab('likes');
                return;
              }
              const match = liveMatches.find(
                (item) => item.id === notification.match_id,
              );
              if (match) {
                startLiveMatchFlow(match);
              } else {
                setActiveTab('chats');
              }
            }}
          />
        ) : activeTab === 'discover' ? (
          person ? (
            <ScrollView
              contentContainerStyle={styles.discoverContent}
              showsVerticalScrollIndicator={false}
            >
              <TextInput
                accessibilityLabel={translateText(
                  'Rechercher dans les profils',
                  language,
                )}
                placeholder="Rechercher un prénom, une ville, un métier…"
                placeholderTextColor="#8B7B82"
                value={discoveryQuery}
                onChangeText={setDiscoveryQuery}
                style={styles.discoverySearchInput}
                returnKeyType="search"
              />
              <View style={styles.intro}>
                <Text style={styles.eyebrow}>LA RENCONTRE, TOUT SIMPLEMENT</Text>
                <Text style={styles.pageTitle}>Fais de belles rencontres.</Text>
                <Text style={styles.discoveryRadius}>
                  {profileDetails.searchScope === 'all'
                    ? 'Profils de tous les pays'
                    : profileDetails.searchScope === 'country'
                      ? `Pays : ${profileDetails.searchCountry || profileDetails.country || 'à choisir'}`
                      : isRealAccount
                        ? `Rayon : ${searchRadiusKm} km · centre de ${profileDetails.city || 'ta ville'}`
                        : `Profils dans un rayon de ${searchRadiusKm} km`}
                </Text>
                {profileDetails.searchScope === 'radius' &&
                  isRealAccount &&
                  !hasSearchCityCoordinates && (
                  <Text style={styles.safetyHint}>
                    Choisis une ville suggérée pour activer le calcul du rayon par ville.
                  </Text>
                )}
                <View style={styles.likesQuota}>
                  <Text style={styles.likesQuotaTitle}>
                    {`Likes disponibles : ${likesRemaining}/${likeLimit}`}
                  </Text>
                  <Text style={styles.likesQuotaHint}>
                    {lastLikeAt === null
                      ? 'Renouvellement 24 h après ton dernier like.'
                      : likeResetMs === 0
                        ? 'Tes likes sont renouvelés.'
                        : `Renouvellement dans ${formatCountdown(likeResetMs)} après ton dernier like.`}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <ImageBackground
                  source={person.image ? { uri: person.image } : undefined}
                  style={styles.personPhoto}
                  imageStyle={styles.personPhotoImage}
                  resizeMode="cover"
                >
                  {!person.image && (
                    <View pointerEvents="none" style={styles.personPhotoPlaceholder}>
                      <Text style={styles.personPhotoPlaceholderInitial}>
                        {person.name.slice(0, 1).toLocaleUpperCase('fr-FR')}
                      </Text>
                      <Text style={styles.personPhotoPlaceholderLabel}>
                        Photo non renseignée
                      </Text>
                    </View>
                  )}
                  <View style={styles.photoTopRow}>
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>
                        {person.isDemo === false ? 'Profil Bolingo' : 'Profil démo'}
                      </Text>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={translateText(
                          `Ouvrir le profil de ${person.name}`,
                          language,
                        )}
                      style={styles.moreButton}
                      onPress={() => setSelectedPerson(person)}
                    >
                      <Text style={styles.moreText}>↗</Text>
                    </Pressable>
                  </View>

                  <View style={styles.personInfo}>
                    <View style={styles.nameLine}>
                      <Text style={styles.personName}>
                        {person.name}, {person.age}
                      </Text>
                      {person.isDemo !== false && <View style={styles.onlineDot} />}
                    </View>
                    <Text style={styles.personLocation}>
                      {person.distance ? `${person.city} · ${person.distance}` : person.city}
                    </Text>
                    <Text style={styles.personBio}>{person.bio}</Text>
                    <View style={styles.interestList}>
                      {person.interests.map((interest) => (
                        <View key={interest} style={styles.interestPill}>
                          <Text style={styles.interestText}>{interest}</Text>
                        </View>
                      ))}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={translateText(
                        `Voir le profil complet de ${person.name}`,
                        language,
                      )}
                      style={styles.profileDetailsLink}
                      onPress={() => setSelectedPerson(person)}
                    >
                      <Text style={styles.profileDetailsLinkText}>Voir le profil complet</Text>
                      <Text style={styles.profileDetailsArrow}>›</Text>
                    </Pressable>
                  </View>
                </ImageBackground>
              </View>

              <View style={styles.actionRow}>
                <ActionButton
                  label="Passer"
                  accessibilityLabel={`Passer ${person.name}`}
                  symbol="×"
                  style={styles.passButton}
                  symbolStyle={styles.passSymbol}
                  onPress={() => advanceDiscovery(false, 'Profil suivant')}
                />
                <ActionButton
                  label="Super like"
                  accessibilityLabel={`Super like pour ${person.name}`}
                  symbol="✦"
                  style={styles.superLikeButton}
                  symbolStyle={styles.superLikeSymbol}
                  onPress={() => sendLike(person, 'Super like')}
                />
                <ActionButton
                  label="J’aime"
                  accessibilityLabel={`J’aime ${person.name}`}
                  symbol="♡"
                  style={styles.likeButton}
                  symbolStyle={styles.likeSymbol}
                  onPress={() => sendLike(person)}
                />
              </View>
              <Text style={styles.safetyHint}>
                Une rencontre commence toujours par le respect.
              </Text>
            </ScrollView>
          ) : (
            <View style={styles.discoverEmptyState}>
              {availableProfiles.length > 0 && (
                <TextInput
                  accessibilityLabel={translateText(
                    'Rechercher dans les profils',
                    language,
                  )}
                  placeholder="Rechercher un prénom, une ville, un métier…"
                  placeholderTextColor="#8B7B82"
                  value={discoveryQuery}
                  onChangeText={setDiscoveryQuery}
                  style={[styles.discoverySearchInput, styles.emptyDiscoverySearch]}
                  returnKeyType="search"
                />
              )}
              <NoProfilesScreen
                isDemo={!isRealAccount}
                filterHint={
                  availableProfiles.length > 0 && filteredDiscoveryProfiles.length === 0
                    ? discoveryQuery.trim()
                      ? 'Aucun profil ne correspond à ta recherche. Essaie un autre terme ou modifie les filtres dans Mon profil.'
                      : 'Aucun profil ne correspond à tes filtres de genre, pays ou distance. Modifie-les dans Mon profil.'
                    : undefined
                }
              />
            </View>
          )
        ) : null}

        {!selectedPerson && !infoPage && !matchJourney && !activeMatchId && activeTab === 'likes' && (
          isRealAccount ? (
            <LikesScreen
              onPremiumPress={openPremium}
              incomingCount={incomingLikesCount}
              incomingProfiles={incomingLikers.map(toPerson)}
              sentProfiles={sentLikeProfiles}
              isPremium={isPremium}
              onRemoveLike={(profile) => void removeSentLike(profile)}
              onOpenProfile={(profile) => setSelectedPerson(profile)}
            />
          ) : (
            <LikesScreen
              onPremiumPress={openPremium}
              incomingCount={12}
              incomingProfiles={[]}
              sentProfiles={sentLikeProfiles}
              isPremium={false}
              isDemo
              onRemoveLike={(profile) => void removeSentLike(profile)}
              onOpenProfile={(profile) => setSelectedPerson(profile)}
            />
          )
        )}
        {!selectedPerson && !infoPage && !matchJourney && !activeMatchId && activeTab === 'chats' && (
          isRealAccount ? (
            <LiveMessagesScreen
              matches={liveMatches}
              onOpenMatch={startLiveMatchFlow}
            />
          ) : (
            <MessagesScreen onStartMatchFlow={startMatchDemo} />
          )
        )}
        {!selectedPerson && !infoPage && !matchJourney && !activeMatchId && activeTab === 'profile' && (
          <ProfileScreen
            onPremiumPress={openPremium}
            onViewProfile={() => setSelectedPerson(personalProfile)}
            profileDetails={profileDetails}
            profileCompletion={profileCompletion}
            onProfileFieldChange={updateProfileField}
            onSearchScopeChange={(scope) =>
              updateProfileField('searchScope', scope)
            }
            onSearchRadiusChange={(radius) =>
              updateProfileField('searchRadiusKm', String(radius))
            }
            photos={profilePhotos}
            isRealAccount={isRealAccount}
            language={language}
            onOpenInfo={setInfoPage}
            onAddPhoto={pickProfilePhotos}
            onRemovePhoto={removeProfilePhoto}
            onSetCover={setProfilePhotoAsCover}
            isDiscoverable={isDiscoverable}
            onToggleDiscoverability={() => void toggleProfileDiscoverability()}
            activities={myActivities}
            isPremium={isPremium}
            onAddActivity={addMyActivity}
            onUpdateActivity={updateMyActivity}
            onRemoveActivity={removeMyActivity}
          />
        )}
        {!selectedPerson && !infoPage && !matchJourney && !activeMatchId && activeTab === 'plus' && (
          <PlusScreen
            isPremium={isPremium}
            purchaseAvailable={!isRealAccount}
            onBack={() => setActiveTab('discover')}
            onContinue={() => {
              if (isRealAccount) {
                setNotice('L’abonnement web n’est pas encore configuré.');
                return;
              }
              setIsPremium(true);
              setActiveTab('discover');
              setNotice('Bolingo Plus est activé pour cette démonstration.');
              setTimeout(() => setNotice(''), 3000);
            }}
          />
        )}

        {notice.length > 0 && (
          <View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={styles.toast}
          >
            <Text style={styles.toastText}>{notice}</Text>
          </View>
        )}

        {!selectedPerson && !safetyFlow && !infoPage && !matchJourney && activeTab !== 'plus' && (
          <View style={styles.tabBar}>
            {tabItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  setNotice('');
                  setActiveMatchId(null);
                  setActiveTab(item.id);
                  if (item.id === 'likes') {
                    void markAccountNotificationsRead(['like']);
                  } else if (item.id === 'chats') {
                    void markAccountNotificationsRead(['match']);
                  } else if (item.id === 'notifications') {
                    void markAccountNotificationsRead();
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={translateText(item.label, language)}
                accessibilityState={{ selected: activeTab === item.id }}
                style={styles.tabItem}
              >
                <View style={styles.tabIconContainer}>
                  <Text
                    style={[
                      styles.tabIcon,
                      activeTab === item.id && styles.activeTabIcon,
                    ]}
                  >
                    {item.icon}
                  </Text>
                  {(item.id === 'likes' ? unreadLikes : item.id === 'chats' ? unreadChats : item.id === 'notifications' ? unreadNotifications.length : 0) > 0 && (
                    <View style={styles.tabBadge}>
                      <Text style={styles.tabBadgeText}>
                        {(item.id === 'likes'
                          ? unreadLikes
                          : item.id === 'chats'
                            ? unreadChats
                            : unreadNotifications.length) > 99
                          ? '99+'
                          : item.id === 'likes'
                            ? unreadLikes
                            : item.id === 'chats'
                              ? unreadChats
                              : unreadNotifications.length}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    activeTab === item.id && styles.activeTabLabel,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function formatCountdown(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return `${hours} h ${minutes.toString().padStart(2, '0')} min ${remainingSeconds
    .toString()
    .padStart(2, '0')} s`;
}

function getLinkParameter(url: string, name: string) {
  const queryValue = Linking.parse(url).queryParams?.[name];
  if (typeof queryValue === 'string') {
    return queryValue;
  }

  const fragment = url.split('#')[1];
  const parameter = fragment
    ?.split('&')
    .find((entry) => entry.startsWith(`${name}=`));
  if (!parameter) {
    return null;
  }

  return parameter.slice(name.length + 1).replace(/\+/g, ' ');
}

function AuthScreen({
  notice,
  supabaseConfigured,
  onAuthSuccess,
  onContinueDemo,
}: {
  notice: string;
  supabaseConfigured: boolean;
  onAuthSuccess: (userId: string, notice: string) => void;
  onContinueDemo: () => void;
}) {
  const { language } = useLanguage();
  const [selectedMethod, setSelectedMethod] = useState<
    'google' | 'phone' | 'email' | null
  >(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitGoogleAuth = async () => {
    if (!supabaseConfigured) {
      setFeedback('La configuration Supabase est incomplète.');
      return;
    }

    setIsSubmitting(true);
    setFeedback('');
    try {
      const { data, error } = await getSupabaseClient().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo:
            Platform.OS === 'web'
              ? productionAppUrl
              : Linking.createURL('auth/callback'),
          skipBrowserRedirect: Platform.OS !== 'web',
        },
      });
      if (error) {
        throw error;
      }
      if (Platform.OS !== 'web') {
        if (!data.url) {
          throw new Error('Supabase n’a pas fourni le lien de connexion Google.');
        }
        await Linking.openURL(data.url);
      }
    } catch (error: unknown) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'La connexion Google a échoué. Vérifie la configuration Supabase.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitPhoneAuth = async () => {
    const normalizedPhone = phone.trim().replace(/[\s().-]/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setFeedback('Saisis ton numéro au format international, par exemple +212600000000.');
      return;
    }
    if (!supabaseConfigured) {
      setFeedback('La configuration Supabase est incomplète.');
      return;
    }

    setIsSubmitting(true);
    setFeedback('');
    try {
      const { error } = await getSupabaseClient().auth.signInWithOtp({
        phone: normalizedPhone,
        options: { shouldCreateUser: true },
      });
      if (error) {
        throw error;
      }
      setPhone(normalizedPhone);
      setPhoneCodeSent(true);
      setFeedback('Code envoyé par SMS. Saisis-le ci-dessous pour confirmer ton numéro.');
    } catch (error: unknown) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Impossible d’envoyer le code SMS. Vérifie la configuration du fournisseur SMS.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyPhoneCode = async () => {
    const normalizedPhone = phone.trim().replace(/[\s().-]/g, '');
    const token = phoneCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setFeedback('Saisis le code à 6 chiffres reçu par SMS.');
      return;
    }

    setIsSubmitting(true);
    setFeedback('');
    try {
      const { data, error } = await getSupabaseClient().auth.verifyOtp({
        phone: normalizedPhone,
        token,
        type: 'sms',
      });
      if (error) {
        throw error;
      }
      if (!data.user) {
        throw new Error('Supabase n’a pas retourné de compte utilisateur.');
      }
      onAuthSuccess(
        data.user.id,
        'Connexion réussie. Le profil de rencontre reste à configurer dans l’application.',
      );
    } catch (error: unknown) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Le code SMS n’a pas pu être vérifié.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEmailAuth = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes('@')) {
      setFeedback('Saisis une adresse e-mail valide.');
      return;
    }
    if (password.length < 8) {
      setFeedback('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (!supabaseConfigured) {
      setFeedback('La configuration Supabase est incomplète.');
      return;
    }

    setIsSubmitting(true);
    setFeedback('');
    try {
      const supabase = getSupabaseClient();
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: productionAppUrl,
          },
        });
        if (error) {
          throw error;
        }
        if (data.session && data.user) {
          onAuthSuccess(
            data.user.id,
            'Compte créé. Le profil de rencontre reste à configurer dans l’application.',
          );
        } else {
          setFeedback(
            'Inscription reçue. Vérifie ta boîte e-mail et clique sur le lien de confirmation avant de te connecter.',
          );
          setIsSignUp(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          throw error;
        }
        if (!data.user) {
          throw new Error('Supabase n’a pas retourné de compte utilisateur.');
        }
        onAuthSuccess(
          data.user.id,
          'Connexion réussie. Le profil de rencontre reste à configurer dans l’application.',
        );
      }
    } catch (error: unknown) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'La connexion a échoué. Réessaie.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.authScreen}>
      <View style={styles.authBrandLockup}>
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>b</Text>
        </View>
        <Text style={styles.brandName}>bolingo</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.authContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.authHero}>
          <Text style={styles.eyebrow}>BIENVENUE SUR BOLINGO</Text>
          <Text accessibilityRole="header" style={styles.authTitle}>
            Rencontre à ton rythme.
          </Text>
          <Text style={styles.authSubtitle}>
            Connecte-toi ou crée un compte pour continuer.
          </Text>
        </View>

        <View style={styles.authMethods}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setSelectedMethod('google');
              setFeedback('');
              void submitGoogleAuth();
            }}
            disabled={isSubmitting}
            style={styles.authMethodButton}
          >
            <Text accessible={false} style={styles.authMethodIcon}>G</Text>
            <View style={styles.authMethodTextBlock}>
              <Text style={styles.authMethodTitle}>Continuer avec Google</Text>
              <Text style={styles.authMethodSubtitle}>Google / Gmail</Text>
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setSelectedMethod('phone');
              setFeedback('');
              setPhoneCodeSent(false);
              setPhoneCode('');
            }}
            style={styles.authMethodButton}
          >
            <Text accessible={false} style={styles.authMethodIcon}>☎</Text>
            <Text style={styles.authMethodTitle}>Continuer avec téléphone</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setSelectedMethod('email');
              setFeedback('');
            }}
            style={styles.authMethodButton}
          >
            <Text accessible={false} style={styles.authMethodIcon}>✉</Text>
            <Text style={styles.authMethodTitle}>Continuer avec e-mail</Text>
          </Pressable>
        </View>

        {selectedMethod === 'phone' && (
          <View style={styles.authForm}>
            <TextInput
              accessibilityLabel={translateText('Numéro de téléphone', language)}
              autoComplete="tel"
              autoCapitalize="none"
              keyboardType="phone-pad"
              onChangeText={setPhone}
              placeholder="+212 6 00 00 00 00"
              style={styles.authInput}
              textContentType="telephoneNumber"
              value={phone}
              editable={!phoneCodeSent}
            />
            {phoneCodeSent && (
              <TextInput
                accessibilityLabel={translateText('Code reçu par SMS', language)}
                autoComplete="one-time-code"
                keyboardType="number-pad"
                maxLength={6}
                onChangeText={setPhoneCode}
                onSubmitEditing={() => void verifyPhoneCode()}
                placeholder="Code à 6 chiffres"
                returnKeyType="go"
                style={styles.authInput}
                textContentType="oneTimeCode"
                value={phoneCode}
              />
            )}
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => void (phoneCodeSent ? verifyPhoneCode() : submitPhoneAuth())}
              style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
            >
              <Text style={styles.primaryButtonText}>
                {isSubmitting
                  ? 'Patiente…'
                  : phoneCodeSent
                    ? 'Vérifier le code'
                    : 'Recevoir un code par SMS'}
              </Text>
            </Pressable>
            {phoneCodeSent && (
              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={() => {
                  setPhoneCodeSent(false);
                  setPhoneCode('');
                  setFeedback('');
                }}
                style={styles.authModeToggle}
              >
                <Text style={styles.authModeToggleText}>Modifier le numéro</Text>
              </Pressable>
            )}
          </View>
        )}

        {selectedMethod === 'email' && (
          <View style={styles.authForm}>
            {isSignUp && (
              <TextInput
                accessibilityLabel={translateText('Prénom', language)}
                autoCapitalize="words"
                onChangeText={setDisplayName}
                placeholder={translateText('Prénom (facultatif)', language)}
                returnKeyType="next"
                style={styles.authInput}
                value={displayName}
              />
            )}
            <TextInput
              accessibilityLabel={translateText('Adresse e-mail', language)}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder={translateText('Adresse e-mail', language)}
              returnKeyType="next"
              style={styles.authInput}
              textContentType="emailAddress"
              value={email}
            />
            <TextInput
              accessibilityLabel={translateText('Mot de passe', language)}
              autoCapitalize="none"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              onChangeText={setPassword}
              onSubmitEditing={submitEmailAuth}
              placeholder={translateText('Mot de passe (8 caractères minimum)', language)}
              returnKeyType="go"
              secureTextEntry
              style={styles.authInput}
              textContentType={isSignUp ? 'newPassword' : 'password'}
              value={password}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              disabled={isSubmitting}
              onPress={submitEmailAuth}
              style={[
                styles.primaryButton,
                isSubmitting && styles.disabledButton,
              ]}
            >
              <Text style={styles.primaryButtonText}>
                {isSubmitting
                  ? 'Patiente…'
                  : isSignUp
                    ? 'Créer mon compte'
                    : 'Se connecter'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setIsSignUp((current) => !current);
                setFeedback('');
              }}
              style={styles.authModeToggle}
            >
              <Text style={styles.authModeToggleText}>
                {isSignUp
                  ? 'J’ai déjà un compte · Se connecter'
                  : 'Pas encore de compte ? Créer un compte'}
              </Text>
            </Pressable>
          </View>
        )}

        {(feedback || notice).length > 0 && (
          <Text
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={styles.authNotice}
          >
            {feedback || notice}
          </Text>
        )}
        <Text style={styles.authDemoNote}>
          {supabaseConfigured
            ? 'Google, SMS et e-mail utilisent Supabase Auth. Les fournisseurs Google et SMS doivent être activés dans Supabase.'
            : 'La connexion réelle sera activée après la configuration de Supabase.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onContinueDemo}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Continuer sans compte (démo)</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Header({
  onPremiumPress,
  showPremium = true,
  isPremium = false,
}: {
  onPremiumPress: () => void;
  showPremium?: boolean;
  isPremium?: boolean;
}) {
  const { language } = useLanguage();
  return (
    <View style={styles.header}>
      <View style={styles.brandLockup}>
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>b</Text>
        </View>
        <Text style={styles.brandName}>bolingo</Text>
      </View>
      {showPremium && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={translateText(isPremium ? 'PLUS ACTIF' : 'PLUS', language)}
          style={styles.premiumChip}
          onPress={onPremiumPress}
        >
          <Text style={styles.premiumChipText}>
            {isPremium ? '✦  PLUS ACTIF' : '✦  PLUS'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function ActionButton({
  label,
  accessibilityLabel,
  symbol,
  style,
  symbolStyle,
  onPress,
}: {
  label: string;
  accessibilityLabel?: string;
  symbol: string;
  style: object;
  symbolStyle: object;
  onPress: () => void;
}) {
  const { language } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(accessibilityLabel ?? label, language)}
      style={({ pressed }) => [
        styles.actionButtonContainer,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.actionButton, style]}>
        <Text style={[styles.actionSymbol, symbolStyle]}>{symbol}</Text>
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function ScreenHeading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.screenHeading}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <View style={styles.headingTitleRow}>
        <Text accessibilityRole="header" style={[styles.pageTitle, action ? styles.pageTitleWithAction : undefined]}>
          {title}
        </Text>
        {action}
      </View>
      <Text style={styles.screenSubtitle}>{subtitle}</Text>
    </View>
  );
}

function FullProfileScreen({
  person,
  photos,
  isOwnProfile = false,
  backLabel,
  onBack,
  onLike,
  onReport,
  onBlock,
}: {
  person: Person;
  photos: string[];
  isOwnProfile?: boolean;
  backLabel?: string;
  onBack: () => void;
  onLike?: () => void;
  onReport?: () => void;
  onBlock?: () => void;
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const { language } = useLanguage();
  const activePhoto = photos[activePhotoIndex] ?? photos[0];

  return (
    <ScrollView
      contentContainerStyle={styles.fullProfileContent}
      showsVerticalScrollIndicator={false}
    >
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>
          {`‹  ${backLabel ?? (isOwnProfile ? 'Retour à mon espace' : 'Retour aux profils')}`}
        </Text>
      </Pressable>

      {activePhoto ? (
        <ImageBackground
          source={{ uri: activePhoto }}
          style={styles.fullProfilePhoto}
          imageStyle={styles.fullProfilePhotoImage}
          resizeMode="cover"
        >
          <View style={styles.fullProfilePhotoTop}>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>
                {isOwnProfile
                  ? 'Mon profil'
                  : person.isDemo === false
                    ? 'Profil Bolingo'
                    : 'Profil démo'}
              </Text>
            </View>
          </View>
          <View style={styles.fullProfilePhotoInfo}>
            <Text style={styles.fullProfileName}>
              {person.name}
              {person.age ? `, ${person.age}` : ''}
            </Text>
            <Text style={styles.fullProfileLocation}>
              {person.distance
                ? `${person.city} · ${person.distance}`
                : person.city}
            </Text>
          </View>
        </ImageBackground>
      ) : (
        <View style={[styles.fullProfilePhoto, styles.fullProfilePhotoPlaceholder]}>
          <Text style={styles.fullProfilePlaceholderMark}>+</Text>
          <Text style={styles.fullProfileName}>
            {person.name}
            {person.age ? `, ${person.age}` : ''}
          </Text>
          <Text style={styles.fullProfileLocation}>{person.city}</Text>
        </View>
      )}

      {photos.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.fullProfilePhotoStrip}
        >
          {photos.map((photo, index) => (
            <Pressable
              key={photo}
              accessibilityRole="button"
              accessibilityLabel={translateText(
                `Afficher la photo ${index + 1} sur ${photos.length}`,
                language,
              )}
              accessibilityState={{ selected: activePhotoIndex === index }}
              onPress={() => setActivePhotoIndex(index)}
              style={[
                styles.fullProfileThumbnailButton,
                activePhotoIndex === index && styles.fullProfileThumbnailSelected,
              ]}
            >
              <Image source={{ uri: photo }} style={styles.fullProfileThumbnail} />
            </Pressable>
          ))}
        </ScrollView>
      )}

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>
          {isOwnProfile ? 'À propos de moi' : `À propos de ${person.name}`}
        </Text>
        <Text style={styles.detailBody}>{person.bio}</Text>
      </View>

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>
          {isOwnProfile ? 'Mes centres d’intérêt' : 'Ses centres d’intérêt'}
        </Text>
        <View style={styles.detailInterestList}>
          {person.interests.map((interest) => (
            <View key={interest} style={styles.detailInterestPill}>
              <Text style={styles.detailInterestText}>{interest}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>Quelques détails</Text>
        <DetailRow label="Genre" value={person.gender} />
        <DetailRow label="Pays" value={person.country} />
        <DetailRow label="Orientation sexuelle" value={person.sexualOrientation} />
        <DetailRow label="Métier" value={person.occupation} />
        <DetailRow label="Études" value={person.education} />
        <DetailRow label="Taille" value={person.height} />
        <DetailRow label="Langues" value={person.languages.join(', ')} />
      </View>

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>
          {isOwnProfile ? 'Ce que je recherche' : 'Ce qu’elle recherche'}
        </Text>
        <Text style={styles.detailBody}>{person.lookingFor}</Text>
      </View>

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>
          {isOwnProfile ? 'Mon quotidien' : 'Son quotidien'}
        </Text>
        <View style={styles.detailInterestList}>
          {person.lifestyle.map((item) => (
            <View key={item} style={styles.lifestylePill}>
              <Text style={styles.lifestyleText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.detailSection}>
        <Text style={styles.detailHeading}>
          {isOwnProfile ? 'Mes idées de rencontre' : 'Ses idées de rencontre'}
        </Text>
        {person.proposedActivities.map((option) => (
          <View key={option.activity} style={styles.profileActivity}>
            <Text style={styles.profileActivityName}>{option.activity}</Text>
            <Text style={styles.profileActivityAvailability}>
              {option.days.join(', ')} · {option.times.join(', ')}
            </Text>
          </View>
        ))}
      </View>

      {onLike && !isOwnProfile && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={translateText(`J’aime ${person.name}  ♡`, language)}
          style={styles.fullProfileLikeButton}
          onPress={onLike}
        >
          <Text style={styles.fullProfileLikeText}>{`J’aime ${person.name}  ♡`}</Text>
        </Pressable>
      )}
      {!isOwnProfile && (onReport || onBlock) && (
        <View style={styles.profileSafetyActions}>
          <Text style={styles.profileSafetyTitle}>Tu ne te sens pas à l’aise ?</Text>
          <Text style={styles.profileSafetyDescription}>
            Tu peux masquer ce profil ou le signaler.
          </Text>
          <View style={styles.profileSafetyButtons}>
            {onBlock && (
              <Pressable
                accessibilityRole="button"
                onPress={onBlock}
                style={styles.profileSafetyButton}
              >
                <Text style={styles.profileSafetyButtonText}>Bloquer</Text>
              </Pressable>
            )}
            {onReport && (
              <Pressable
                accessibilityRole="button"
                onPress={onReport}
                style={styles.profileSafetyButton}
              >
                <Text style={styles.profileSafetyButtonText}>Signaler</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
      <Text style={styles.demoNote}>
        {isOwnProfile
          ? person.isDemo === false
            ? 'Ton profil est enregistré sur ton compte.'
            : 'Ton profil est visible uniquement dans cette démonstration et n’est pas enregistré sur un compte.'
          : person.isDemo === false
            ? 'Profil membre de Bolingo.'
            : 'Profil de démonstration — ces informations sont fictives.'}
      </Text>
    </ScrollView>
  );
}

function SafetyActionScreen({
  person,
  mode,
  alreadyReported,
  onBack,
  onReport,
  onBlock,
}: {
  person: Person;
  mode: SafetyFlow['mode'];
  alreadyReported: boolean;
  onBack: () => void;
  onReport: (reason: string) => void;
  onBlock: () => void;
}) {
  const isReport = mode === 'report';

  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>‹  Retour au profil</Text>
      </Pressable>
      <ScreenHeading
        eyebrow="SÉCURITÉ"
        title={isReport ? `Signaler ${person.name}` : `Bloquer ${person.name} ?`}
        subtitle={
          isReport
            ? 'Choisis le motif qui décrit le mieux la situation.'
            : person.isDemo === false
              ? 'Ce profil sera bloqué et ne pourra plus te contacter.'
              : 'Ce profil sera retiré de ta découverte dans cette démonstration.'
        }
      />
      {isReport ? (
        <View style={styles.safetyActionCard}>
          {alreadyReported ? (
            <Text style={styles.safetyActionText}>
              Tu as déjà signalé ce profil dans cette démonstration.
            </Text>
          ) : (
            reportReasons.map((reason) => (
              <Pressable
                key={reason}
                accessibilityRole="button"
                onPress={() => onReport(reason)}
                style={styles.safetyReasonButton}
              >
                <Text style={styles.safetyReasonText}>{reason}</Text>
                <Text style={styles.profileDetailsArrow}>›</Text>
              </Pressable>
            ))
          )}
          <Text style={styles.demoNote}>
            {person.isDemo === false
              ? 'Ton signalement sera transmis pour examen par l’équipe Bolingo.'
              : 'Les signalements ne sont pas transmis ni examinés par une équipe dans cette démo.'}
          </Text>
        </View>
      ) : (
        <View style={styles.safetyActionCard}>
          <Text style={styles.safetyActionText}>
            {person.isDemo === false
              ? `${person.name} ne pourra plus apparaître dans ta découverte ni t’envoyer de message.`
              : `${person.name} ne pourra plus apparaître dans ta découverte sur cet appareil pendant cette session de démonstration.`}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onBlock}
            style={styles.blockConfirmButton}
          >
            <Text style={styles.blockConfirmText}>Confirmer le blocage</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Annuler</Text>
          </Pressable>
          <Text style={styles.demoNote}>
            {person.isDemo === false
              ? 'Tu pourras débloquer cette personne depuis les paramètres.'
              : 'Le blocage ne sera pas conservé après fermeture et ne s’applique pas à d’autres comptes.'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function MatchOptionsScreen({
  person,
  isPremium,
  isLive = false,
  selections,
  onSelectionChange,
  onBack,
  onOpenPlus,
  onConfirm,
  submitting = false,
}: {
  person: Person;
  isPremium: boolean;
  isLive?: boolean;
  selections: MeetingSelection[];
  onSelectionChange: (selections: MeetingSelection[]) => void;
  onBack: () => void;
  onOpenPlus: () => void;
  onConfirm: (selections: MeetingSelection[]) => void;
  submitting?: boolean;
}) {
  const [selectionNotice, setSelectionNotice] = useState('');
  const proposedActivities =
    person.proposedActivities.length > 0 ? person.proposedActivities : activityCatalog;
  const toggleSlot = (slot: MeetingSelection) => {
    const alreadySelected = selections.some(
      (selection) =>
        selection.activity === slot.activity &&
        selection.day === slot.day &&
        selection.time === slot.time,
    );
    if (isPremium) {
      if (!alreadySelected && selections.length >= 10) {
        setSelectionNotice('Tu peux sélectionner jusqu’à 10 créneaux avec Plus.');
        return;
      }
      setSelectionNotice('');
      onSelectionChange(
        alreadySelected
          ? selections.filter(
              (selection) =>
                selection.activity !== slot.activity ||
                selection.day !== slot.day ||
                selection.time !== slot.time,
            )
          : [...selections, slot],
      );
    } else {
      onSelectionChange(alreadySelected ? [] : [slot]);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.matchContent} showsVerticalScrollIndicator={false}>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>
          {isLive ? '‹  Retour à la conversation' : '‹  Retour aux messages'}
        </Text>
      </Pressable>
      <ScreenHeading
        eyebrow={isLive ? 'PROPOSITION POUR TON MATCH' : 'MATCH DE DÉMONSTRATION'}
        title={`Une première sortie avec ${person.name}`}
        subtitle={
          isPremium
            ? `Choisis jusqu’à 10 activités ou créneaux préremplis par ${person.name}.`
            : `Choisis un créneau proposé par ${person.name}. Avec Plus, tu pourras en sélectionner plusieurs.`
        }
      />

      <Text style={styles.matchFieldLabel}>
        {`ACTIVITÉS ET CRÉNEAUX PROPOSÉS PAR ${person.name}`}
      </Text>
      <View style={styles.matchActivityList}>
        {proposedActivities.map((option) => (
          <View key={option.activity} style={styles.matchActivityCard}>
            <Text style={styles.matchActivityName}>{option.activity}</Text>
            <View style={styles.matchSlotList}>
              {option.days.flatMap((day) =>
                option.times.map((time) => {
                  const slot = { activity: option.activity, day, time };
                  const selected = selections.some(
                    (selection) =>
                      selection.activity === slot.activity &&
                      selection.day === slot.day &&
                      selection.time === slot.time,
                  );
                  return (
                    <ChoiceChip
                      key={`${option.activity}-${day}-${time}`}
                      label={`${day} · ${time}`}
                      selected={selected}
                      onPress={() => toggleSlot(slot)}
                    />
                  );
                }),
              )}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.matchReciprocityNote}>
        <Text style={styles.matchReciprocityText}>
          {isPremium
            ? `${selections.length} créneau(x) sélectionné(s). ${person.name} pourra répondre à tes propositions.`
            : `Choisis un seul créneau. ${person.name} devra ensuite accepter ta proposition.`}
        </Text>
      </View>
      {selectionNotice ? (
        <Text style={styles.activityProposalStatus}>{selectionNotice}</Text>
      ) : null}
      {!isPremium && (
        <Pressable
          accessibilityRole="button"
          style={styles.matchPlusPrompt}
          onPress={onOpenPlus}
        >
          <Text style={styles.matchPlusPromptText}>
            ✦  Découvrir Plus pour proposer plusieurs créneaux
          </Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: selections.length === 0 || submitting }}
        disabled={selections.length === 0 || submitting}
        style={[
          styles.primaryButton,
          (selections.length === 0 || submitting) && styles.disabledButton,
        ]}
        onPress={() => onConfirm(selections)}
      >
        <Text style={styles.primaryButtonText}>
          {submitting
            ? 'Envoi en cours…'
            : isPremium
            ? `Envoyer ${selections.length} proposition(s)`
            : 'Envoyer ma proposition'}
        </Text>
      </Pressable>
      {isLive && (
        <Text style={styles.demoNote}>
          Après l’envoi, tu verras ta position dans la file et {person.name} recevra la proposition dans ses messages.
        </Text>
      )}
      {!isLive && (
        <Text style={styles.demoNote}>
          Démo uniquement : aucune proposition n’est réellement envoyée.
        </Text>
      )}
    </ScrollView>
  );
}

function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { language } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(label, language)}
      accessibilityState={{ selected }}
      style={[styles.matchChoiceChip, selected && styles.matchChoiceSelected]}
      onPress={onPress}
    >
      <Text style={[styles.matchChoiceText, selected && styles.matchChoiceTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

function MatchQueueScreen({
  person,
  selections,
  queuePosition,
  isPremium,
  isLive = false,
  onBack,
  onOpenPlus,
  onBoost,
  onClose,
}: {
  person: Person;
  selections: MeetingSelection[];
  queuePosition: number | null;
  isPremium: boolean;
  isLive?: boolean;
  onBack: () => void;
  onOpenPlus: () => void;
  onBoost: () => void;
  onClose: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.matchContent} showsVerticalScrollIndicator={false}>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>
          {isLive && !isPremium ? '‹  Retour à la conversation' : '‹  Modifier ma proposition'}
        </Text>
      </Pressable>
      <ScreenHeading
        eyebrow={isLive ? 'PROPOSITION EN ATTENTE' : 'FILE D’ATTENTE · DÉMO'}
        title={`Ta proposition pour ${person.name}`}
        subtitle={`${selections.length} créneau(x) proposé(s)`}
      />

      <View style={styles.queueSelectionCard}>
        {selections.map((selection) => (
          <Text
            key={`${selection.activity}-${selection.day}-${selection.time}`}
            style={styles.queueSelectionText}
          >
            {`${selection.activity} · ${selection.day} à ${selection.time}`}
          </Text>
        ))}
      </View>

      <View style={styles.queueCard}>
        <Text style={styles.queueEyebrow}>
          {`POSITION DANS LA FILE DE ${person.name}`}
        </Text>
        <Text style={styles.queueNumber}>
          {queuePosition === null ? '—' : `#${queuePosition}`}
        </Text>
        <Text style={styles.queueStatus}>
          {isLive
            ? queuePosition === null
              ? 'La proposition est envoyée, mais sa position ne peut pas être déterminée pour le moment.'
              : queuePosition === 1
                ? 'Ta proposition est actuellement en tête des propositions en attente pour ce match.'
                : `Ta proposition est en ${queuePosition}e position parmi les propositions en attente pour ce match.`
            : queuePosition === 1
              ? 'Ta proposition est en tête de cette file de démonstration.'
              : isPremium
                ? 'Avec Plus, tu peux remonter ta proposition dans la file.'
                : 'Les membres Plus peuvent remonter leurs propositions dans la file.'}
        </Text>
      </View>

      <View style={styles.matchReciprocityNote}>
        <Text style={styles.matchReciprocityText}>
          {isLive
            ? `${person.name} a été averti(e) et peut accepter ou décliner la proposition depuis cette conversation.`
            : `${person.name} doit encore accepter une proposition. La priorité ne garantit pas une réponse.`}
        </Text>
      </View>

      {!isLive && isPremium && queuePosition !== null && queuePosition > 1 ? (
        <Pressable accessibilityRole="button" style={styles.primaryButton} onPress={onBoost}>
          <Text style={styles.primaryButtonText}>Remonter d’une place avec Plus</Text>
        </Pressable>
      ) : !isLive && isPremium ? (
        <View style={styles.priorityConfirmation}>
          <Text style={styles.priorityConfirmationTitle}>Priorité Plus · simulation</Text>
          <Text style={styles.priorityConfirmationText}>
            Tu es en tête de la file dans cette démonstration.
          </Text>
        </View>
      ) : !isLive ? (
        <Pressable accessibilityRole="button" style={styles.primaryButton} onPress={onOpenPlus}>
          <Text style={styles.primaryButtonText}>Découvrir Plus pour remonter dans la file</Text>
        </Pressable>
      ) : null}

      <Pressable accessibilityRole="button" style={styles.secondaryButton} onPress={onClose}>
        <Text style={styles.secondaryButtonText}>
          {isLive ? 'Retour à la conversation' : 'Retour aux messages'}
        </Text>
      </Pressable>
      {isLive ? (
        <Text style={styles.demoNote}>La position est calculée à partir des propositions en attente.</Text>
      ) : (
        <Text style={styles.demoNote}>
          Position et file d’attente fictives. Aucun abonnement ni paiement n’est activé.
        </Text>
      )}
    </ScrollView>
  );
}

function NoProfilesScreen({
  isDemo,
  filterHint,
}: {
  isDemo: boolean;
  filterHint?: string;
}) {
  return (
    <View style={styles.noProfilesContent}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>♡</Text>
      </View>
      <Text style={styles.emptyTitle}>
        {isDemo ? 'Tu as aimé tous les profils disponibles' : 'Pas encore de profil disponible'}
      </Text>
      <Text style={styles.emptyDescription}>
        {filterHint ??
          (isDemo
            ? 'De nouveaux profils apparaîtront ici lorsqu’ils seront ajoutés à Bolingo.'
            : 'Les profils apparaîtront ici lorsque des membres auront publié leur profil dans ta région.')}
      </Text>
      {isDemo && (
        <Text style={styles.demoNote}>
          Retire un like depuis l’onglet Likes pour retrouver ce profil.
        </Text>
      )}
    </View>
  );
}

function NotificationsScreen({
  notifications,
  actorName,
  onOpen,
}: {
  notifications: SocialNotification[];
  actorName: (actorId: string) => string;
  onOpen: (notification: SocialNotification) => void;
}) {
  const notificationText = (notification: SocialNotification) => {
    const name = actorName(notification.actor_id);
    switch (notification.event_type) {
      case 'like':
        return { icon: '♡', text: `${name} a aimé ton profil.` };
      case 'match':
        return { icon: '✦', text: `Tu as un nouveau match avec ${name} !` };
      case 'message':
        return { icon: '▤', text: `Nouveau message de ${name}.` };
      case 'activity_proposal':
        return { icon: '◷', text: `${name} t’a envoyé une proposition d’activité.` };
      case 'proposal_accepted':
        return { icon: '✓', text: `${name} a accepté ta proposition d’activité.` };
      case 'proposal_declined':
        return { icon: '×', text: `${name} a décliné ta proposition d’activité.` };
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <ScreenHeading
        eyebrow="TES ACTUALITÉS"
        title="Notifications"
        subtitle="Likes, nouveaux matchs, messages et propositions."
      />
      {notifications.length > 0 ? (
        <View style={styles.notificationList}>
          {notifications.map((notification) => {
            const content = notificationText(notification);
            return (
              <Pressable
                key={notification.id}
                accessibilityRole="button"
                style={[
                  styles.notificationItem,
                  !notification.read_at && styles.unreadNotificationItem,
                ]}
                onPress={() => onOpen(notification)}
              >
                <View style={styles.notificationIcon}>
                  <Text style={styles.notificationIconText}>{content.icon}</Text>
                </View>
                <View style={styles.notificationBody}>
                  <Text style={styles.notificationText}>{content.text}</Text>
                  <Text style={styles.notificationDate}>
                    {new Date(notification.created_at).toLocaleString('fr-FR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </Text>
                </View>
                {!notification.read_at && <View style={styles.notificationUnreadDot} />}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>♧</Text>
          </View>
          <Text style={styles.emptyTitle}>Aucune notification</Text>
          <Text style={styles.emptyDescription}>
            Tes nouveaux likes, matchs et messages apparaîtront ici.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function LikesScreen({
  onPremiumPress,
  incomingCount,
  incomingProfiles,
  sentProfiles,
  isPremium,
  isDemo = false,
  onRemoveLike,
  onOpenProfile,
}: {
  onPremiumPress: () => void;
  incomingCount: number;
  incomingProfiles: Person[];
  sentProfiles: Person[];
  isPremium: boolean;
  isDemo?: boolean;
  onRemoveLike: (profile: Person) => void;
  onOpenProfile: (profile: Person) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <ScreenHeading
        eyebrow="ÇA COMMENCE BIEN"
        title="Tes admirateurs"
        subtitle="Les personnes qui ont aimé ton profil."
      />
      <View style={styles.likesCard}>
        {isDemo ? (
          <>
            <View style={styles.avatarStack}>
              <View style={[styles.avatar, styles.avatarFirst]}>
                <Text style={styles.avatarEmoji}>😊</Text>
              </View>
              <View style={[styles.avatar, styles.avatarSecond]}>
                <Text style={styles.avatarEmoji}>😉</Text>
              </View>
              <View style={[styles.avatar, styles.avatarThird]}>
                <Text style={styles.avatarEmoji}>🥰</Text>
              </View>
            </View>
            <Text style={styles.likesCount}>12 personnes aiment ton profil</Text>
            <Text style={styles.likesDescription}>
              Aperçu fictif, disponible uniquement dans la démonstration.
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.likesCount}>
              {incomingCount} {incomingCount === 1 ? 'personne aime' : 'personnes aiment'} ton profil
            </Text>
            <Text style={styles.likesDescription}>
              {incomingCount === 0
                ? 'Les nouveaux likes reçus apparaîtront ici.'
                : 'Débloque Plus pour voir les profils qui t’ont aimé.'}
            </Text>
          </>
        )}
        {isPremium && incomingProfiles.map((profile) => (
          <Pressable
            key={profile.id}
            accessibilityRole="button"
            style={styles.matchListItem}
            onPress={() => onOpenProfile(profile)}
          >
            {profile.image ? (
              <Image source={{ uri: profile.image }} style={styles.matchAvatar} />
            ) : (
              <View style={styles.matchAvatarFallback}>
                <Text style={styles.matchAvatarInitial}>{profile.name.slice(0, 1)}</Text>
              </View>
            )}
            <View style={styles.matchTextBlock}>
              <Text style={styles.matchName}>{profile.name}</Text>
              <Text style={styles.matchPreview}>{profile.city}</Text>
            </View>
            <Text style={styles.profileDetailsArrow}>›</Text>
          </Pressable>
        ))}
        {!isDemo && !isPremium && incomingCount > 0 && (
          <Pressable
            accessibilityRole="button"
            style={styles.primaryButton}
            onPress={onPremiumPress}
          >
            <Text style={styles.primaryButtonText}>Voir mes likes avec Plus</Text>
          </Pressable>
        )}
        {isDemo && <Text style={styles.demoNote}>Aucun like réel en mode démonstration.</Text>}
      </View>
      <View style={styles.sentLikesCard}>
        <Text style={styles.detailHeading}>Likes envoyés</Text>
        {sentProfiles.length > 0 ? (
          sentProfiles.map((profile) => (
            <View key={profile.id} style={styles.sentLikeRow}>
              <Pressable
                accessibilityRole="button"
                style={styles.sentLikeProfile}
                onPress={() => onOpenProfile(profile)}
              >
                {profile.image ? (
                  <Image source={{ uri: profile.image }} style={styles.matchAvatar} />
                ) : (
                  <View style={styles.matchAvatarFallback}>
                    <Text style={styles.matchAvatarInitial}>
                      {profile.name.slice(0, 1)}
                    </Text>
                  </View>
                )}
                <View style={styles.matchTextBlock}>
                  <Text style={styles.matchName}>{profile.name}</Text>
                  <Text style={styles.matchPreview}>{profile.city}</Text>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Retirer le like envoyé à ${profile.name}`}
                style={styles.removeSentLikeButton}
                onPress={() => onRemoveLike(profile)}
              >
                <Text style={styles.removeSentLikeText}>Retirer</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <Text style={styles.likesDescription}>
            Tes profils aimés apparaîtront ici. Retire un like pour pouvoir aimer à nouveau un profil.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

function LiveMessagesScreen({
  matches,
  onOpenMatch,
}: {
  matches: MatchSummary[];
  onOpenMatch: (match: MatchSummary) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <ScreenHeading
        eyebrow="À TOI DE JOUER"
        title="Messages"
        subtitle="Tes matchs et conversations."
      />
      {matches.length > 0 ? (
        <View style={styles.matchList}>
          {matches.map((match) => (
            <Pressable
              key={match.id}
              accessibilityRole="button"
              style={styles.matchListItem}
              onPress={() => onOpenMatch(match)}
            >
              {match.person.photos[0] ? (
                <Image source={{ uri: match.person.photos[0].uri }} style={styles.matchAvatar} />
              ) : (
                <View style={styles.matchAvatarFallback}>
                  <Text style={styles.matchAvatarInitial}>
                    {match.person.name.slice(0, 1)}
                  </Text>
                </View>
              )}
              <View style={styles.matchTextBlock}>
                <Text style={styles.matchName}>{match.person.name}</Text>
                <Text style={styles.matchPreview}>{match.person.city}</Text>
              </View>
              <Text style={styles.profileDetailsArrow}>›</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>♡</Text>
          </View>
          <Text style={styles.emptyTitle}>Pas encore de match</Text>
          <Text style={styles.emptyDescription}>
            Quand deux personnes s’aiment, leur conversation apparaîtra ici.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function ConversationScreen({
  match,
  messages,
  proposals,
  currentUserId,
  draft,
  loading,
  proposalsLoading,
  responseLoading,
  isPremium,
  onDraftChange,
  onSend,
  onBack,
  onOpenProfile,
  onProposeActivity,
  onRespondToProposal,
}: {
  match: MatchSummary | undefined;
  messages: ChatMessage[];
  proposals: ActivityProposal[];
  currentUserId: string;
  draft: string;
  loading: boolean;
  proposalsLoading: boolean;
  responseLoading: boolean;
  isPremium: boolean;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
  onOpenProfile: () => void;
  onProposeActivity: () => void;
  onRespondToProposal: (proposalId: string, status: 'accepted' | 'declined') => void;
}) {
  if (!match) {
    return (
      <View style={styles.secondaryContent}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹  Retour aux messages</Text>
        </Pressable>
        <Text style={styles.emptyDescription}>Ce match n’est plus disponible.</Text>
      </View>
    );
  }

  const latestByProposer = new Map<string, ActivityProposal>();
  for (const proposal of proposals) {
    latestByProposer.set(proposal.proposer_id, proposal);
  }
  const visibleProposals = Array.from(latestByProposer.values());
  const ownProposal = visibleProposals.find(
    (proposal) => proposal.proposer_id === currentUserId,
  );
  const canPropose = isPremium || !ownProposal;

  return (
    <View style={styles.conversationScreen}>
      <View style={styles.conversationHeader}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.conversationBack}>
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Voir le profil de ${match.person.name}`}
          onPress={onOpenProfile}
          style={styles.conversationPersonButton}
        >
          {match.person.photos[0] ? (
            <Image source={{ uri: match.person.photos[0].uri }} style={styles.conversationAvatar} />
          ) : (
            <View style={styles.conversationAvatarFallback}>
              <Text style={styles.matchAvatarInitial}>{match.person.name.slice(0, 1)}</Text>
            </View>
          )}
          <Text numberOfLines={1} style={styles.conversationName}>{match.person.name}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: proposalsLoading || !canPropose }}
          disabled={proposalsLoading || !canPropose}
          onPress={onProposeActivity}
          style={[
            styles.conversationProposalButton,
            (proposalsLoading || !canPropose) && styles.disabledActivityButton,
          ]}
        >
          <Text style={styles.conversationProposalButtonText}>
            {proposalsLoading
              ? '…'
              : !canPropose
                ? 'Envoyée'
                : ownProposal?.status === 'pending'
                  ? 'Modifier'
                  : '+ Activité'}
          </Text>
        </Pressable>
      </View>
      <ScrollView
        style={styles.conversationMessageScroll}
        contentContainerStyle={styles.conversationMessages}
        keyboardShouldPersistTaps="handled"
      >
        {loading && <Text style={styles.emptyDescription}>Chargement des messages…</Text>}
        {!loading && messages.length === 0 && (
          <Text style={styles.emptyDescription}>
            C’est un match ! Envoie le premier message.
          </Text>
        )}
        {proposalsLoading && (
          <Text style={styles.emptyDescription}>Chargement des propositions d’activité…</Text>
        )}
        {!proposalsLoading && visibleProposals.map((proposal) => {
          const ownProposal = proposal.proposer_id === currentUserId;
          const statusText = proposal.status === 'accepted'
            ? ownProposal
              ? `${match.person.name} a accepté cette proposition.`
              : 'Tu as accepté cette proposition.'
            : proposal.status === 'declined'
              ? ownProposal
                ? `${match.person.name} a décliné cette proposition.`
                : 'Tu as décliné cette proposition.'
              : ownProposal
                ? 'En attente de sa réponse.'
                : 'Cette personne attend ta réponse.';

          return (
            <View key={proposal.id} style={styles.activityProposalCard}>
              <Text style={styles.activityProposalTitle}>
                {ownProposal ? 'Ta proposition' : `Proposition de ${match.person.name}`}
              </Text>
              {proposal.selections.map((selection) => (
                <Text
                  key={`${proposal.id}-${selection.activity}-${selection.day}-${selection.time}`}
                  style={styles.activityProposalSelection}
                >
                  {`${selection.activity} · ${selection.day} à ${selection.time}`}
                </Text>
              ))}
              <Text style={styles.activityProposalStatus}>{statusText}</Text>
              {proposal.status === 'pending' && !ownProposal && (
                <View style={styles.activityProposalActions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={responseLoading}
                    onPress={() => onRespondToProposal(proposal.id, 'declined')}
                    style={[styles.activityProposalResponseButton, styles.activityProposalDecline]}
                  >
                    <Text style={styles.activityProposalResponseText}>
                      {responseLoading ? '…' : 'Décliner'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={responseLoading}
                    onPress={() => onRespondToProposal(proposal.id, 'accepted')}
                    style={[styles.activityProposalResponseButton, styles.activityProposalAccept]}
                  >
                    <Text style={[styles.activityProposalResponseText, styles.activityProposalAcceptText]}>
                      {responseLoading ? '…' : 'Accepter'}
                    </Text>
                  </Pressable>
                </View>
              )}
              {ownProposal && !isPremium && (
                <Text style={styles.activityProposalStatus}>
                  {proposal.status === 'pending'
                    ? 'Avec Plus, tu peux modifier une proposition encore en attente.'
                    : 'La formule gratuite inclut une seule proposition par match.'}
                </Text>
              )}
            </View>
          );
        })}
        {messages.map((message) => {
          const ownMessage = message.sender_id === currentUserId;
          return (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                ownMessage ? styles.ownMessageBubble : styles.receivedMessageBubble,
              ]}
            >
              <Text style={ownMessage ? styles.ownMessageText : styles.receivedMessageText}>
                {message.body}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.messageComposer}>
        <TextInput
          accessibilityLabel="Écrire un message"
          value={draft}
          onChangeText={onDraftChange}
          placeholder="Écris un message…"
          maxLength={2000}
          style={styles.messageInput}
          onSubmitEditing={onSend}
          returnKeyType="send"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Envoyer le message"
          disabled={!draft.trim()}
          onPress={onSend}
          style={[styles.sendMessageButton, !draft.trim() && styles.disabledActivityButton]}
        >
          <Text style={styles.sendMessageText}>Envoyer</Text>
        </Pressable>
      </View>
    </View>
  );
}

function MessagesScreen({ onStartMatchFlow }: { onStartMatchFlow: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <ScreenHeading
        eyebrow="À TOI DE JOUER"
        title="Messages"
        subtitle="Après un match, proposez une première activité."
      />
      <View style={styles.matchDemoCard}>
        <Text style={styles.matchDemoEyebrow}>PARCOURS INTERACTIF · DÉMO</Text>
        <Text style={styles.matchDemoTitle}>Un match avec Aïcha</Text>
        <Text style={styles.matchDemoDescription}>
          Choisis une activité qu’elle a proposée, puis un jour et une heure.
        </Text>
        <Pressable accessibilityRole="button" style={styles.primaryButton} onPress={onStartMatchFlow}>
          <Text style={styles.primaryButtonText}>Tester le parcours après match</Text>
        </Pressable>
      </View>
      <View style={styles.emptyState}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyIconText}>♡</Text>
        </View>
        <Text style={styles.emptyTitle}>Tes conversations t’attendent</Text>
        <Text style={styles.emptyDescription}>
          Les conversations et matchs réels apparaîtront ici quand les comptes seront activés.
        </Text>
      </View>
    </ScrollView>
  );
}

function ProfileScreen({
  onPremiumPress,
  onViewProfile,
  profileDetails,
  profileCompletion,
  onProfileFieldChange,
  onSearchScopeChange,
  onSearchRadiusChange,
  photos,
  isRealAccount,
  language,
  onOpenInfo,
  onAddPhoto,
  onRemovePhoto,
  onSetCover,
  isDiscoverable,
  onToggleDiscoverability,
  activities,
  isPremium,
  onAddActivity,
  onUpdateActivity,
  onRemoveActivity,
}: {
  onPremiumPress: () => void;
  onViewProfile: () => void;
  profileDetails: EditableProfile;
  profileCompletion: number;
  onProfileFieldChange: (field: keyof EditableProfile, value: string) => void;
  onSearchScopeChange: (scope: EditableProfile['searchScope']) => void;
  onSearchRadiusChange: (radius: number) => void;
  photos: string[];
  isRealAccount: boolean;
  language: Language;
  onOpenInfo: (page: InfoPage) => void;
  onAddPhoto: () => void;
  onRemovePhoto: (uri: string) => void;
  onSetCover: (uri: string) => void;
  isDiscoverable: boolean;
  onToggleDiscoverability: () => void;
  activities: ActivityOption[];
  isPremium: boolean;
  onAddActivity: (activity: ActivityOption) => void;
  onUpdateActivity: (activity: ActivityOption) => void;
  onRemoveActivity: (activityName: string) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.secondaryContent}>
      <ScreenHeading
        eyebrow="TON ESPACE"
        title="Mon profil"
        subtitle="Un profil sincère, c’est le début d’une belle rencontre."
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translateText('Paramètres et informations', language)}
            onPress={() => onOpenInfo('settings')}
            style={styles.settingsGearButton}
          >
            <Text accessible={false} style={styles.settingsGearText}>⚙</Text>
          </Pressable>
        }
      />
      <View style={styles.profilePreview}>
        <View style={styles.profileAvatar}>
          {photos[0] ? (
            <Image source={{ uri: photos[0] }} style={styles.profileAvatarImage} />
          ) : (
            <Text style={styles.profileAvatarText}>+</Text>
          )}
        </View>
        <Text style={styles.profileName}>
          {profileDetails.name.trim() || 'Mon profil à compléter'}
        </Text>
        <Text style={styles.profileCity}>
          {profileDetails.city.trim() || 'Ajoute ta ville pour compléter ton profil.'}
        </Text>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={translateText('Progression du profil', language)}
          accessibilityValue={{ min: 0, max: 100, now: profileCompletion }}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: `${profileCompletion}%` }]} />
        </View>
        <Text style={styles.progressLabel}>
          {`${profileCompletion}% complété · ${isRealAccount ? 'enregistré' : 'temporaire'}`}
        </Text>
      </View>
      {isRealAccount && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isDiscoverable }}
          style={[
            styles.secondaryButton,
            isDiscoverable && styles.discoverabilityActive,
          ]}
          onPress={onToggleDiscoverability}
        >
          <Text style={styles.secondaryButtonText}>
            {isDiscoverable ? 'Masquer mon profil' : 'Publier mon profil'}
          </Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" style={styles.primaryButton} onPress={onViewProfile}>
        <Text style={styles.primaryButtonText}>Voir mon profil complet</Text>
      </Pressable>
      <View style={styles.profileDetailsEditor}>
        <Text style={styles.detailHeading}>Mes informations</Text>
        <ProfileField
          label="Prénom"
          value={profileDetails.name}
          placeholder="Ex. Alex"
          onChangeText={(value) => onProfileFieldChange('name', value)}
        />
        <DateOfBirthField
          value={profileDetails.birthDate}
          onChangeText={(value) => onProfileFieldChange('birthDate', value)}
        />
        <ProfileChoiceField
          label="Genre"
          options={genderOptions}
          selectedValues={profileDetails.gender ? [profileDetails.gender] : []}
          onChangeSelection={(values) =>
            onProfileFieldChange('gender', values[0] ?? '')
          }
        />
        <ProfileChoiceField
          label="Mon orientation sexuelle"
          options={orientationOptions}
          selectedValues={
            profileDetails.sexualOrientation
              ? [profileDetails.sexualOrientation]
              : []
          }
          onChangeSelection={(values) =>
            onProfileFieldChange('sexualOrientation', values[0] ?? '')
          }
        />
        <ProfileChoiceField
          label="Genre des profils que je souhaite rencontrer"
          options={genderOptions}
          selectedValues={parseProfileList(profileDetails.preferredGenders, [])}
          multiple
          onChangeSelection={(values) =>
            onProfileFieldChange('preferredGenders', values.join(', '))
          }
        />
        <ProfileChoiceField
          label="Orientations des profils à afficher"
          options={orientationOptions}
          selectedValues={parseProfileList(profileDetails.preferredOrientations, [])}
          multiple
          onChangeSelection={(values) =>
            onProfileFieldChange('preferredOrientations', values.join(', '))
          }
        />
        <ProfileField
          label="Pays de résidence"
          value={profileDetails.country}
          placeholder="Ex. Maroc, France, Belgique"
          onChangeText={(value) => onProfileFieldChange('country', value)}
        />
        <View style={styles.profileField}>
          <Text style={styles.profileFieldLabel}>Zone de recherche</Text>
          <View style={styles.searchScopeOptions}>
            {([
              ['radius', 'Distance'],
              ['country', 'Un pays'],
              ['all', 'Tous les pays'],
            ] as const).map(([scope, label]) => (
              <Pressable
                key={scope}
                accessibilityRole="button"
                accessibilityState={{ selected: profileDetails.searchScope === scope }}
                style={[
                  styles.searchScopeOption,
                  profileDetails.searchScope === scope && styles.searchScopeOptionSelected,
                ]}
                onPress={() => onSearchScopeChange(scope)}
              >
                <Text
                  style={[
                    styles.searchScopeOptionText,
                    profileDetails.searchScope === scope &&
                      styles.searchScopeOptionTextSelected,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {profileDetails.searchScope === 'radius' ? (
          <DistanceRadiusField
            value={Number(profileDetails.searchRadiusKm) || 50}
            onChange={onSearchRadiusChange}
          />
        ) : profileDetails.searchScope === 'country' ? (
          <ProfileField
            label="Pays à rechercher"
            value={profileDetails.searchCountry}
            placeholder={profileDetails.country || 'Ex. France, Canada, Sénégal'}
            onChangeText={(value) => onProfileFieldChange('searchCountry', value)}
          />
        ) : null}
        <ProfileCityField
          value={profileDetails.city}
          onChangeText={(value) => onProfileFieldChange('city', value)}
        />
        <ProfileField
          label="À propos de moi"
          value={profileDetails.bio}
          placeholder="Quelques mots pour te présenter"
          multiline
          onChangeText={(value) => onProfileFieldChange('bio', value)}
        />
        <ProfileChoiceField
          label="Centres d’intérêt"
          options={profileChoices.interests}
          selectedValues={parseProfileList(profileDetails.interests, [])}
          multiple
          onChangeSelection={(values) =>
            onProfileFieldChange('interests', values.join(', '))
          }
        />
        <ProfileField
          label="Métier"
          value={profileDetails.occupation}
          placeholder="Ex. infirmier"
          onChangeText={(value) => onProfileFieldChange('occupation', value)}
        />
        <ProfileChoiceField
          label="Études"
          options={profileChoices.education}
          selectedValues={profileDetails.education ? [profileDetails.education] : []}
          onChangeSelection={(values) =>
            onProfileFieldChange('education', values[0] ?? '')
          }
        />
        <ProfileChoiceField
          label="Taille"
          options={profileChoices.heights}
          selectedValues={profileDetails.height ? [profileDetails.height] : []}
          onChangeSelection={(values) =>
            onProfileFieldChange('height', values[0] ?? '')
          }
        />
        <ProfileChoiceField
          label="Langues"
          options={profileChoices.languages}
          selectedValues={parseProfileList(profileDetails.languages, [])}
          multiple
          onChangeSelection={(values) =>
            onProfileFieldChange('languages', values.join(', '))
          }
        />
        <ProfileChoiceField
          label="Ce que je recherche"
          options={profileChoices.lookingFor}
          selectedValues={
            profileDetails.lookingFor ? [profileDetails.lookingFor] : []
          }
          onChangeSelection={(values) =>
            onProfileFieldChange('lookingFor', values[0] ?? '')
          }
        />
        <ProfileChoiceField
          label="Mon quotidien"
          options={profileChoices.lifestyle}
          selectedValues={parseProfileList(profileDetails.lifestyle, [])}
          multiple
          onChangeSelection={(values) =>
            onProfileFieldChange('lifestyle', values.join(', '))
          }
        />
        <Text style={styles.demoNote}>
          Sélectionne les options qui te correspondent.
          {isRealAccount
            ? ' Tes modifications sont enregistrées automatiquement sur ton compte.'
            : ' Ces données restent dans cette session de démonstration.'}
        </Text>
      </View>
      <View style={styles.profilePhotosEditor}>
        <View style={styles.profilePhotosHeader}>
          <View style={styles.profilePhotosHeading}>
            <Text style={styles.detailHeading}>Mes photos</Text>
            <Text style={styles.profilePhotosHint}>
              {`${photos.length}/${maxProfilePhotos} · Choisis ta photo principale.`}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={photos.length >= maxProfilePhotos}
            accessibilityState={{ disabled: photos.length >= maxProfilePhotos }}
            onPress={onAddPhoto}
            style={[
              styles.addPhotoButton,
              photos.length >= maxProfilePhotos && styles.disabledActivityButton,
            ]}
          >
            <Text style={styles.addPhotoButtonText}>+ Ajouter</Text>
          </Pressable>
        </View>
        {photos.length > 0 ? (
          <View style={styles.profilePhotoGrid}>
            {photos.map((photo, index) => (
              <View key={photo} style={styles.profilePhotoItem}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    index === 0
                      ? translateText('Photo principale du profil', language)
                      : translateText(
                          `Définir la photo ${index + 1} comme principale`,
                          language,
                        )
                  }
                  accessibilityState={{ selected: index === 0 }}
                  onPress={() => onSetCover(photo)}
                  style={[
                    styles.profilePhotoSelect,
                    index === 0 && styles.profilePhotoSelected,
                  ]}
                >
                  <Image source={{ uri: photo }} style={styles.profilePhotoThumbnail} />
                  <Text style={styles.profilePhotoLabel}>
                    {index === 0 ? 'Principale' : 'Choisir'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={translateText(
                    `Retirer la photo ${index + 1}`,
                    language,
                  )}
                  onPress={() => onRemovePhoto(photo)}
                  style={styles.removePhotoButton}
                >
                  <Text style={styles.removePhotoText}>Retirer</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.profilePhotosEmpty}>
            Ajoute des photos depuis ta galerie pour personnaliser ton profil.
          </Text>
        )}
        <Text style={styles.demoNote}>
          {isRealAccount
            ? 'Tes photos sont enregistrées dans ton espace privé Supabase et ne sont visibles que si tu publies ton profil.'
            : 'Les photos restent temporairement sur cet appareil et ne sont pas envoyées.'}
        </Text>
      </View>
      <ProfileActivityEditor
        activities={activities}
        isPremium={isPremium}
        onAddActivity={onAddActivity}
        onUpdateActivity={onUpdateActivity}
        onRemoveActivity={onRemoveActivity}
      />
      <Pressable accessibilityRole="button" style={styles.secondaryButton} onPress={onPremiumPress}>
        <Text style={styles.secondaryButtonText}>
          {isPremium ? 'Bolingo Plus est actif  ✦' : 'Découvrir Bolingo Plus  ✦'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function DateOfBirthField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const parsedDate = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  const [day, setDay] = useState(parsedDate?.[1] ?? '');
  const [month, setMonth] = useState(parsedDate?.[2] ?? '');
  const [year, setYear] = useState(parsedDate?.[3] ?? '');
  const { language } = useLanguage();
  const currentYear = new Date().getFullYear();
  const monthOptions = Array.from({ length: 12 }, (_, index) => {
    const label = new Date(2020, index, 1).toLocaleString('fr-FR', {
      month: 'long',
    });
    return {
      value: String(index + 1).padStart(2, '0'),
      label: `${label.charAt(0).toLocaleUpperCase('fr-FR')}${label.slice(1)}`,
    };
  });
  const yearOptions = Array.from(
    { length: 103 },
    (_, index) => String(currentYear - 18 - index),
  );
  const updateDatePart = (
    field: 'day' | 'month' | 'year',
    selectedValue: string,
  ) => {
    const next = {
      day: field === 'day' ? selectedValue : day,
      month: field === 'month' ? selectedValue : month,
      year: field === 'year' ? selectedValue : year,
    };
    setDay(next.day);
    setMonth(next.month);
    setYear(next.year);
    if (next.day && next.month && next.year) {
      onChangeText(
        `${next.day.padStart(2, '0')}/${next.month.padStart(2, '0')}/${next.year}`,
      );
    }
  };
  const completeDate =
    day && month && year
      ? `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
      : '';
  const calculatedAge = getAgeFromBirthDate(completeDate);

  useEffect(() => {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (match) {
      setDay(match[1]);
      setMonth(match[2]);
      setYear(match[3]);
    } else if (!value) {
      setDay('');
      setMonth('');
      setYear('');
    }
  }, [value]);

  return (
    <View style={styles.profileField}>
      <Text style={styles.profileFieldLabel}>Date de naissance</Text>
      <View style={styles.birthDateRow}>
        <DateDropdown
          label="Jour"
          value={day}
          options={Array.from({ length: 31 }, (_, index) => {
            const value = String(index + 1).padStart(2, '0');
            return { value, label: value };
          })}
          onSelect={(next) => updateDatePart('day', next)}
        />
        <DateDropdown
          label="Mois"
          value={month}
          options={monthOptions}
          onSelect={(next) => updateDatePart('month', next)}
        />
        <DateDropdown
          label="Année"
          value={year}
          options={yearOptions.map((option) => ({ value: option, label: option }))}
          onSelect={(next) => updateDatePart('year', next)}
        />
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.profileAgeHint}>
        {!completeDate
          ? 'Choisis le jour, le mois et l’année.'
          : calculatedAge !== undefined && calculatedAge >= 18 && calculatedAge <= 120
            ? `Âge calculé automatiquement : ${calculatedAge} ans.`
            : 'La date doit correspondre à un âge de 18 à 120 ans.'}
      </Text>
      {completeDate && (
        <Pressable
          accessibilityRole="button"
          onPress={() => onChangeText('')}
          style={styles.clearBirthDateButton}
        >
          <Text style={styles.profileChoiceHint}>Effacer la date de naissance</Text>
        </Pressable>
      )}
      <Text style={styles.profileChoiceHint}>
        {translateText('La date exacte ne sera pas affichée sur ton profil.', language)}
      </Text>
    </View>
  );
}

function DateDropdown({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onSelect: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedLabel = options.find((option) => option.value === value)?.label;
  const { language } = useLanguage();

  return (
    <View style={styles.dateDropdownColumn}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={translateText(label, language)}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((current) => !current)}
        style={styles.dateDropdownButton}
      >
        <Text style={styles.dateDropdownButtonText}>
          {selectedLabel ?? label}
        </Text>
        <Text style={styles.dateDropdownChevron}>{isOpen ? '⌃' : '⌄'}</Text>
      </Pressable>
      {isOpen && (
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator
          style={styles.dateDropdownOptions}
        >
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: option.value === value }}
              onPress={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
              style={[
                styles.dateDropdownOption,
                option.value === value && styles.dateDropdownOptionSelected,
              ]}
            >
              <Text style={styles.dateDropdownOptionText}>{option.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function DistanceRadiusField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <View style={styles.profileField}>
      <Text style={styles.profileFieldLabel}>Distance de recherche</Text>
      <View style={styles.distanceRadiusControl}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Réduire le rayon de recherche"
          disabled={value <= 1}
          onPress={() => onChange(Math.max(1, value - 5))}
          style={[styles.distanceRadiusButton, value <= 1 && styles.disabledActivityButton]}
        >
          <Text style={styles.distanceRadiusButtonText}>−</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.distanceRadiusValue}>
          {`${value} km`}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Augmenter le rayon de recherche"
          disabled={value >= 500}
          onPress={() => onChange(Math.min(500, value + 5))}
          style={[styles.distanceRadiusButton, value >= 500 && styles.disabledActivityButton]}
        >
          <Text style={styles.distanceRadiusButtonText}>+</Text>
        </Pressable>
      </View>
      <Text style={styles.profileChoiceHint}>
        Calcul au centre des villes reconnues (1 à 500 km). Les profils dont la ville n’est pas reconnue ne seront pas affichés.
      </Text>
    </View>
  );
}

function InformationScreen({
  page,
  language,
  onBack,
  onContactPress,
  languageSaveFailed,
  onLanguageChange,
  onOpenInfo,
  onLogout,
}: {
  page: InfoPage;
  language: Language;
  onBack: () => void;
  onContactPress: () => void;
  languageSaveFailed: boolean;
  onLanguageChange: (language: Language) => void;
  onOpenInfo: (page: InfoPage) => void;
  onLogout: () => void;
}) {
  const document =
    page === 'terms' || page === 'privacy'
      ? legalDocuments[language][page]
      : null;
  const title =
    page === 'settings'
      ? 'Paramètres et informations'
      : page === 'help'
        ? 'Aide et contact'
        : page === 'terms'
          ? legalDocuments[language].terms.title
          : legalDocuments[language].privacy.title;

  return (
    <ScrollView
      contentContainerStyle={styles.informationContent}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={translateText('‹ Retour', language)}
        onPress={onBack}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>‹ Retour</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.informationTitle}>
        {title}
      </Text>
      {page === 'settings' ? (
        <SettingsContent
          language={language}
          languageSaveFailed={languageSaveFailed}
          onLanguageChange={onLanguageChange}
          onOpenInfo={onOpenInfo}
          onLogout={onLogout}
        />
      ) : document ? (
        <>
          <Text style={styles.legalDraftNote}>BROUILLON — À FAIRE VÉRIFIER AVANT PUBLICATION</Text>
          <Text style={styles.legalIntroduction}>{document.introduction}</Text>
          {document.sections.map((section) => (
            <View key={section.heading} style={styles.legalSection}>
              <Text
                accessibilityRole="header"
                aria-level={2}
                style={styles.legalHeading}
              >
                {section.heading}
              </Text>
              {section.paragraphs.map((paragraph, index) => (
                <Text key={`${section.heading}-${index}`} style={styles.legalParagraph}>
                  {paragraph}
                </Text>
              ))}
            </View>
          ))}
        </>
      ) : (
        <View style={styles.legalSection}>
          <Text style={styles.legalIntroduction}>
            Des questions, un problème ou une suggestion ? Contacte l’équipe Bolingo.
          </Text>
          <Text accessibilityRole="header" aria-level={2} style={styles.legalHeading}>
            Assistance
          </Text>
          <Text style={styles.legalParagraph}>Écris-nous à l’adresse :</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translateText(
              'Envoyer un e-mail à contact@test.com',
              language,
            )}
            onPress={onContactPress}
            style={styles.emailButton}
          >
            <Text style={styles.emailButtonText}>contact@test.com</Text>
          </Pressable>
          <Text style={styles.settingHint}>
            Cette adresse de démonstration est provisoire et devra être remplacée avant la publication.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onContactPress}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Ouvrir mon application e-mail</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

function SettingsContent({
  language,
  languageSaveFailed,
  onLanguageChange,
  onOpenInfo,
  onLogout,
}: {
  language: Language;
  languageSaveFailed: boolean;
  onLanguageChange: (language: Language) => void;
  onOpenInfo: (page: InfoPage) => void;
  onLogout: () => void;
}) {
  return (
    <>
      <View style={styles.legalSection}>
        <Text accessibilityRole="header" aria-level={2} style={styles.legalHeading}>
          Mon compte
        </Text>
        <Text style={styles.legalParagraph}>
          Mode démonstration — aucun compte réel n’est connecté.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onLogout}
          style={styles.logoutButton}
        >
          <Text style={styles.logoutButtonText}>Se déconnecter</Text>
        </Pressable>
        <Text style={styles.settingHint}>
          Cette action ferme la démonstration et efface les données non enregistrées de ce profil.
        </Text>
      </View>

      <View style={styles.legalSection}>
        <Text accessibilityRole="header" aria-level={2} style={styles.legalHeading}>
          Langue de l’application
        </Text>
        <View style={styles.languageOptions}>
          {supportedLanguages.map((option) => (
            <Pressable
              key={option.code}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: language === option.code }}
              onPress={() => onLanguageChange(option.code)}
              style={[
                styles.languageOption,
                language === option.code && styles.languageOptionSelected,
              ]}
            >
              <Text
                style={[
                  styles.languageOptionText,
                  language === option.code && styles.languageOptionTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.settingHint}>
          {languageSaveFailed
            ? 'Impossible d’enregistrer la langue. Réessaie.'
            : 'La langue est enregistrée sur cet appareil.'}
        </Text>
        {languageSaveFailed && (
          <Pressable
            accessibilityRole="button"
            onPress={() => onLanguageChange(language)}
            style={styles.retryLanguageButton}
          >
            <Text style={styles.retryLanguageText}>Réessayer</Text>
          </Pressable>
        )}
        <Text accessibilityRole="header" aria-level={2} style={styles.legalHeading}>
          Informations légales
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpenInfo('help')}
          style={styles.informationButton}
        >
          <Text style={styles.informationButtonText}>Aide et contact</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpenInfo('terms')}
          style={styles.informationButton}
        >
          <Text style={styles.informationButtonText}>Conditions d’utilisation</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpenInfo('privacy')}
          style={styles.informationButton}
        >
          <Text style={styles.informationButtonText}>Politique de confidentialité</Text>
        </Pressable>
        <Text style={styles.settingHint}>
          Ces textes sont des brouillons pour la maquette, pas un avis juridique. Faites-les vérifier au Maroc avant toute publication.
        </Text>
      </View>
    </>
  );
}

function ProfileField({
  label,
  value,
  placeholder,
  onChangeText,
  multiline = false,
  keyboardType = 'default',
  accessibilityHint,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'number-pad';
  accessibilityHint?: string;
}) {
  const { language } = useLanguage();
  return (
    <View style={styles.profileField}>
      <Text style={styles.profileFieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={translateText(label, language)}
        accessibilityHint={
          accessibilityHint
            ? translateText(accessibilityHint, language)
            : undefined
        }
        value={value}
        placeholder={translateText(placeholder, language)}
        placeholderTextColor="#6B5E63"
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
        maxLength={
          label === 'Date de naissance' ? 10 : multiline ? 500 : 80
        }
        style={[
          styles.profileTextInput,
          multiline && styles.profileMultilineInput,
          language === 'ar' && styles.rtlInput,
        ]}
      />
    </View>
  );
}

function ProfileCityField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { language } = useLanguage();
  const normalizedValue = normalizeCityName(value);
  const hasExactMatch = profileChoices.cities.some(
    (city) => normalizeCityName(city) === normalizedValue,
  );
  const suggestions =
    normalizedValue.length < 3 || hasExactMatch
      ? []
      : profileChoices.cities
          .map((city) => ({
            city,
            distance: getCityEditDistance(
              normalizedValue,
              normalizeCityName(city),
            ),
          }))
          .filter(
            (candidate) =>
              normalizeCityName(candidate.city).includes(normalizedValue) ||
              candidate.distance <= 2,
          )
          .sort((first, second) => first.distance - second.distance)
          .slice(0, 5)
          .map((candidate) => candidate.city);

  return (
    <View style={styles.profileField}>
      <Text style={styles.profileFieldLabel}>Ville</Text>
      <TextInput
        accessibilityLabel={translateText('Ville', language)}
        accessibilityHint={translateText(
          'Écris ta ville ou choisis une suggestion pour corriger son orthographe.',
          language,
        )}
        value={value}
        placeholder="Ex. Marrakech"
        placeholderTextColor="#6B5E63"
        onChangeText={onChangeText}
        onEndEditing={() =>
          onChangeText(getCityCorrection(value) ?? value.trim())
        }
        maxLength={100}
        style={[styles.profileTextInput, language === 'ar' && styles.rtlInput]}
      />
      {suggestions.length > 0 && (
        <View style={styles.citySuggestions}>
          <Text style={styles.citySuggestionsLabel}>Suggestions de ville</Text>
          <View style={styles.profileOptions}>
            {suggestions.map((city) => (
              <Pressable
                key={city}
                accessibilityRole="button"
                onPress={() => onChangeText(city)}
                style={styles.profileOption}
              >
                <Text style={styles.profileOptionText}>{city}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function ProfileChoiceField({
  label,
  options,
  selectedValues,
  onChangeSelection,
  multiple = false,
}: {
  label: string;
  options: string[];
  selectedValues: string[];
  onChangeSelection: (values: string[]) => void;
  multiple?: boolean;
}) {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const availableOptions = [
    ...selectedValues.filter((value) => !options.includes(value)),
    ...options,
  ];

  const selectOption = (option: string) => {
    if (multiple) {
      onChangeSelection(
        selectedValues.includes(option)
          ? selectedValues.filter((value) => value !== option)
          : [...selectedValues, option],
      );
      return;
    }

    onChangeSelection(selectedValues[0] === option ? [] : [option]);
    setIsOpen(false);
  };

  return (
    <View style={styles.profileField}>
      <Text style={styles.profileFieldLabel}>{label}</Text>
      {multiple ? (
        <View style={styles.profileOptions}>
          {availableOptions.map((option) => {
            const selected = selectedValues.includes(option);
            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => selectOption(option)}
                style={[
                  styles.profileOption,
                  selected && styles.profileOptionSelected,
                ]}
              >
                <Text
                  style={[
                    styles.profileOptionText,
                    selected && styles.profileOptionSelectedText,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translateText(label, language)}
            accessibilityState={{ expanded: isOpen }}
            onPress={() => setIsOpen((current) => !current)}
            style={styles.profileSelectTrigger}
          >
            <Text style={styles.profileSelectValue}>
              {selectedValues[0] ?? 'Choisir une option'}
            </Text>
            <Text style={styles.profileSelectArrow}>{isOpen ? '⌃' : '⌄'}</Text>
          </Pressable>
          {isOpen && (
            <View style={styles.profileOptions}>
              {availableOptions.map((option) => {
                const selected = selectedValues[0] === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => selectOption(option)}
                    style={[
                      styles.profileOption,
                      selected && styles.profileOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.profileOptionText,
                        selected && styles.profileOptionSelectedText,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
}

function ProfileActivityEditor({
  activities,
  isPremium,
  onAddActivity,
  onUpdateActivity,
  onRemoveActivity,
}: {
  activities: ActivityOption[];
  isPremium: boolean;
  onAddActivity: (activity: ActivityOption) => void;
  onUpdateActivity: (activity: ActivityOption) => void;
  onRemoveActivity: (activityName: string) => void;
}) {
  const { language } = useLanguage();
  const [slotNotice, setSlotNotice] = useState('');
  const activityLimit = isPremium ? 10 : 3;
  const availableActivities = activityCatalog.filter(
    (activity) =>
      !activities.some((selected) => selected.activity === activity.activity),
  );
  const toggleSlotValue = (
    activity: ActivityOption,
    field: 'days' | 'times',
    value: string,
  ) => {
    const currentValues = activity[field];
    const selected = currentValues.includes(value);
    if (selected && currentValues.length === 1) {
      setSlotNotice('Conserve au moins un jour et un horaire pour chaque activité.');
      return;
    }
    setSlotNotice('');
    onUpdateActivity({
      ...activity,
      [field]: selected
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value],
    });
  };

  return (
    <View style={styles.activityEditor}>
      <View style={styles.activityEditorHeader}>
        <Text style={styles.detailHeading}>Mes activités proposées</Text>
        <Text style={styles.activityCount}>
          {activities.length}/{activityLimit}
        </Text>
      </View>
      <Text style={styles.activityEditorNote}>
        {isPremium
          ? 'Plus permet d’en proposer jusqu’à 10.'
          : 'Offre gratuite : jusqu’à 3 activités. Plus : jusqu’à 10.'}
      </Text>
      {activities.map((activity) => (
        <View key={activity.activity} style={styles.activityEditorRow}>
          <View style={styles.activityEditorInfo}>
            <Text style={styles.profileActivityName}>{activity.activity}</Text>
            <Text style={styles.profileActivityAvailability}>
              {activity.days.length > 0 && activity.times.length > 0
                ? `${activity.days.join(', ')} · ${activity.times.join(', ')}`
                : 'Choisis au moins un jour et un horaire.'}
            </Text>
            <Text style={styles.activitySlotLabel}>Jours possibles</Text>
            <View style={styles.activitySlotChoices}>
              {activityDays.map((day) => (
                <ChoiceChip
                  key={`${activity.activity}-${day}`}
                  label={day}
                  selected={activity.days.includes(day)}
                  onPress={() => toggleSlotValue(activity, 'days', day)}
                />
              ))}
            </View>
            <Text style={styles.activitySlotLabel}>Horaires possibles</Text>
            <View style={styles.activitySlotChoices}>
              {activityTimes.map((time) => (
                <ChoiceChip
                  key={`${activity.activity}-${time}`}
                  label={time}
                  selected={activity.times.includes(time)}
                  onPress={() => toggleSlotValue(activity, 'times', time)}
                />
              ))}
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translateText(`Retirer ${activity.activity}`, language)}
            onPress={() => onRemoveActivity(activity.activity)}
            style={styles.removeActivityButton}
          >
            <Text style={styles.removeActivityText}>Retirer</Text>
          </Pressable>
        </View>
      ))}
      <View style={styles.addActivityList}>
        {availableActivities.map((activity) => (
          <Pressable
            key={activity.activity}
            accessibilityRole="button"
            disabled={activities.length >= activityLimit}
            onPress={() => onAddActivity(activity)}
            style={[
              styles.addActivityButton,
              activities.length >= activityLimit && styles.disabledActivityButton,
            ]}
          >
            <Text style={styles.addActivityText}>+ {activity.activity}</Text>
          </Pressable>
        ))}
      </View>
      {slotNotice ? <Text style={styles.activityProposalStatus}>{slotNotice}</Text> : null}
    </View>
  );
}

function PlusScreen({
  onBack,
  onContinue,
  purchaseAvailable = true,
  priorityMode = false,
  isPremium = false,
}: {
  onBack: () => void;
  onContinue?: () => void;
  purchaseAvailable?: boolean;
  priorityMode?: boolean;
  isPremium?: boolean;
}) {
  return (
    <ScrollView contentContainerStyle={styles.plusContent}>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>‹  Retour</Text>
      </Pressable>
      <View style={styles.plusHero}>
        <View style={styles.plusIcon}>
          <Text style={styles.plusIconText}>✦</Text>
        </View>
        <Text style={styles.plusEyebrow}>BOLINGO PLUS</Text>
        <Text style={styles.plusTitle}>Rencontre à ton rythme.</Text>
        <Text style={styles.plusDescription}>
          Plus de façons de découvrir, plus d’occasions de créer un lien.
        </Text>
      </View>

      <View style={styles.benefitList}>
        <Benefit text="Découvre qui a aimé ton profil" />
        <Benefit text="Reviens sur un profil passé" />
        <Benefit text="Envoie des Super likes" />
        <Benefit text="50 likes, renouvelés 24 h après ton dernier like" />
        <Benefit text="Jusqu’à 10 activités proposées sur ton profil" />
        <Benefit text="Plusieurs activités ou créneaux après un match" />
        <Benefit text="Remonte ta proposition dans la file d’attente" />
      </View>

      <View style={styles.planCard}>
        <View style={styles.planDetails}>
          <Text style={styles.planName}>1 mois</Text>
          <Text style={styles.planSubtext}>Sans engagement</Text>
        </View>
        <Text style={styles.planPrice}>Prix à définir</Text>
      </View>
      <View style={[styles.planCard, styles.selectedPlan]}>
        <View style={styles.planDetails}>
          <Text style={styles.planName}>12 mois</Text>
          <Text style={styles.planSubtext}>Prix à définir</Text>
        </View>
      </View>
      {purchaseAvailable ? (
        <Pressable
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={onContinue ?? onBack}
        >
          <Text style={styles.primaryButtonText}>
            {isPremium
              ? 'Retourner à l’application'
              : priorityMode
                ? 'Activer Plus (démo)'
                : 'Activer Plus (démo)'}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.planNotice}>
          <Text style={styles.planNoticeText}>
            Les achats seront disponibles sur le site web. Aucun paiement ne peut être effectué ici.
          </Text>
        </View>
      )}
      <Text style={styles.demoNote}>
        {purchaseAvailable
          ? 'Maquette uniquement : aucun abonnement ni paiement n’est activé.'
          : 'Ton statut Plus est vérifié depuis le serveur. Le paiement PayPal n’est pas encore configuré.'}
      </Text>
      <Text style={styles.termsText}>
        Les prix et avantages affichés sont indicatifs et seront à confirmer avant tout lancement.
      </Text>
    </ScrollView>
  );
}

function Benefit({ text }: { text: string }) {
  return (
    <View style={styles.benefitRow}>
      <View style={styles.benefitCheck}>
        <Text style={styles.benefitCheckText}>✓</Text>
      </View>
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9F7',
  },
  app: {
    flex: 1,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFF9F7',
  },
  authScreen: {
    flex: 1,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFF9F7',
  },
  authBrandLockup: {
    height: 64,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  authContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 30,
  },
  authHero: {
    marginBottom: 26,
  },
  authTitle: {
    color: '#29222B',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '800',
  },
  authSubtitle: {
    color: '#6B5E63',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  authMethods: {
    gap: 11,
  },
  authForm: {
    gap: 10,
    marginTop: 14,
  },
  authInput: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E8DCDA',
    backgroundColor: '#FFFFFF',
    color: '#332930',
    fontSize: 14,
  },
  authModeToggle: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  authModeToggleText: {
    color: '#9B3347',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  authMethodButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#F0E7E4',
    backgroundColor: '#FFFFFF',
  },
  authMethodIcon: {
    width: 30,
    color: '#B23C53',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  authMethodTextBlock: {
    flex: 1,
  },
  authMethodTitle: {
    color: '#332930',
    fontSize: 14,
    fontWeight: '800',
  },
  authMethodSubtitle: {
    color: '#6B5E63',
    fontSize: 12,
    marginTop: 2,
  },
  authNotice: {
    padding: 12,
    borderRadius: 13,
    color: '#795B38',
    backgroundColor: '#FFF2E0',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
  },
  authDemoNote: {
    color: '#6B5E63',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 23,
    marginBottom: 12,
  },
  header: {
    height: 64,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandMark: {
    width: 31,
    height: 31,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C33B54',
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 28,
    fontStyle: 'italic',
  },
  brandName: {
    color: '#29222B',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -1,
  },
  premiumChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#FFF0D7',
  },
  premiumChipText: {
    color: '#8A560B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  discoverContent: {
    paddingHorizontal: 18,
    paddingBottom: 15,
  },
  discoverEmptyState: {
    flex: 1,
  },
  emptyDiscoverySearch: {
    marginHorizontal: 18,
    marginTop: 12,
  },
  discoverySearchInput: {
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 13,
    color: '#30252C',
    backgroundColor: '#FFFFFF',
    fontSize: 12,
  },
  intro: {
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 14,
  },
  discoveryRadius: {
    color: '#6B5E63',
    fontSize: 11,
    marginTop: 5,
  },
  likesQuota: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginTop: 11,
  },
  likesQuotaTitle: {
    color: '#4C4146',
    fontSize: 11,
    fontWeight: '800',
  },
  likesQuotaHint: {
    color: '#6B5E63',
    fontSize: 10,
    marginTop: 3,
  },
  eyebrow: {
    color: '#9B3347',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  pageTitle: {
    color: '#29222B',
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  card: {
    height: 430,
    borderRadius: 27,
    backgroundColor: '#D5B9B0',
    shadowColor: '#5D3842',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 5,
  },
  personPhoto: {
    flex: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderRadius: 27,
    backgroundColor: '#D5B9B0',
  },
  personPhotoImage: {
    borderRadius: 27,
  },
  personPhotoPlaceholder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D8C6C1',
  },
  personPhotoPlaceholderInitial: {
    color: '#FFFFFF',
    fontSize: 74,
    fontWeight: '800',
  },
  personPhotoPlaceholderLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  photoTopRow: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verifiedBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.93)',
  },
  verifiedText: {
    color: '#3E6954',
    fontSize: 11,
    fontWeight: '700',
  },
  moreButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(32,23,29,0.35)',
  },
  moreText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
  },
  personInfo: {
    paddingHorizontal: 19,
    paddingTop: 38,
    paddingBottom: 19,
    backgroundColor: 'rgba(23,18,23,0.60)',
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  personName: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#75D99A',
    marginTop: 4,
  },
  personLocation: {
    color: '#F4EBEA',
    fontSize: 13,
    marginTop: 3,
  },
  personBio: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  interestList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 11,
  },
  interestPill: {
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  interestText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  profileDetailsLink: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingVertical: 3,
  },
  profileDetailsLinkText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  profileDetailsArrow: {
    color: '#FFFFFF',
    fontSize: 19,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  actionButtonContainer: {
    width: 72,
    alignItems: 'center',
    gap: 4,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  passButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E7E5',
  },
  superLikeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0EDFF',
  },
  likeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#C33B54',
    shadowColor: '#9B3347',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 9,
    elevation: 4,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  actionSymbol: {
    fontSize: 25,
    fontWeight: '500',
    lineHeight: 27,
  },
  passSymbol: {
    color: '#6B5E63',
    fontSize: 30,
  },
  superLikeSymbol: {
    color: '#5D4BB5',
    fontSize: 21,
  },
  likeSymbol: {
    color: '#FFFFFF',
    fontSize: 31,
    lineHeight: 34,
  },
  actionLabel: {
    width: '100%',
    color: '#6B5E63',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  safetyHint: {
    color: '#6B5E63',
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 20,
  },
  tabBar: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F4EBE8',
    backgroundColor: '#FFFFFF',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconContainer: {
    position: 'relative',
    minWidth: 30,
    alignItems: 'center',
  },
  tabIcon: {
    color: '#6B5E63',
    fontSize: 23,
    lineHeight: 26,
    fontWeight: '600',
  },
  tabBadge: {
    position: 'absolute',
    top: -3,
    right: -13,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#C33B54',
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '800',
  },
  activeTabIcon: {
    color: '#C33B54',
  },
  tabLabel: {
    color: '#6B5E63',
    fontSize: 11,
    fontWeight: '600',
  },
  activeTabLabel: {
    color: '#9B3347',
  },
  matchContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 30,
  },
  matchDemoCard: {
    padding: 19,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginBottom: 15,
  },
  matchDemoEyebrow: {
    color: '#9B3347',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  matchDemoTitle: {
    color: '#30252C',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 8,
  },
  matchDemoDescription: {
    color: '#6B5E63',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 15,
  },
  matchFieldLabel: {
    color: '#8D5160',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 9,
    marginTop: 6,
  },
  matchActivityList: {
    gap: 9,
    marginBottom: 16,
  },
  matchActivityCard: {
    padding: 14,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E7E4',
  },
  matchActivitySelected: {
    borderWidth: 2,
    borderColor: '#C33B54',
    backgroundColor: '#FFF8F7',
  },
  matchActivityName: {
    color: '#342A30',
    fontSize: 13,
    fontWeight: '800',
  },
  matchActivityAvailability: {
    color: '#6B5E63',
    fontSize: 11,
    marginTop: 4,
  },
  matchSlotList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 10,
  },
  matchChoiceList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
  },
  matchChoiceChip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE4E2',
  },
  matchChoiceSelected: {
    backgroundColor: '#C33B54',
    borderColor: '#C33B54',
  },
  matchChoiceText: {
    color: '#75686D',
    fontSize: 12,
    fontWeight: '700',
  },
  matchChoiceTextSelected: {
    color: '#FFFFFF',
  },
  matchPlusPrompt: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
  },
  matchPlusPromptText: {
    color: '#8A560B',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.45,
  },
  matchReciprocityNote: {
    padding: 14,
    borderRadius: 15,
    backgroundColor: '#FFF2E0',
    marginBottom: 15,
  },
  matchReciprocityText: {
    color: '#795B38',
    fontSize: 12,
    lineHeight: 18,
  },
  queueCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginBottom: 14,
  },
  queueEyebrow: {
    color: '#8D5160',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  queueNumber: {
    color: '#C33B54',
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 62,
    marginTop: 7,
  },
  queueStatus: {
    color: '#74676C',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 5,
  },
  queueSelectionCard: {
    gap: 8,
    padding: 15,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginBottom: 12,
  },
  queueSelectionText: {
    color: '#4C4146',
    fontSize: 12,
    fontWeight: '700',
  },
  priorityConfirmation: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#EAF4EC',
    marginBottom: 15,
  },
  priorityConfirmationTitle: {
    color: '#386648',
    fontSize: 13,
    fontWeight: '800',
  },
  priorityConfirmationText: {
    color: '#587561',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  fullProfileContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 28,
  },
  fullProfilePhoto: {
    height: 360,
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderRadius: 25,
    backgroundColor: '#D5B9B0',
    marginBottom: 14,
  },
  fullProfilePhotoImage: {
    borderRadius: 25,
  },
  fullProfilePhotoStrip: {
    gap: 9,
    marginBottom: 14,
  },
  fullProfileThumbnailButton: {
    width: 58,
    height: 58,
    borderRadius: 13,
    padding: 2,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#FFFFFF',
  },
  fullProfileThumbnailSelected: {
    borderColor: '#F04E68',
  },
  fullProfileThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 9,
  },
  fullProfilePhotoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B6676',
    gap: 6,
  },
  fullProfilePlaceholderMark: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '300',
  },
  fullProfilePhotoTop: {
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  fullProfilePhotoInfo: {
    paddingHorizontal: 18,
    paddingTop: 35,
    paddingBottom: 18,
    backgroundColor: 'rgba(23,18,23,0.57)',
  },
  fullProfileName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  fullProfileLocation: {
    color: '#F4EBEA',
    fontSize: 13,
    marginTop: 4,
  },
  detailSection: {
    padding: 17,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginBottom: 11,
  },
  detailHeading: {
    color: '#30252C',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  detailBody: {
    color: '#766A6F',
    fontSize: 13,
    lineHeight: 20,
  },
  detailInterestList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailInterestPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: '#FFF0F1',
  },
  detailInterestText: {
    color: '#B23C53',
    fontSize: 11,
    fontWeight: '700',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  detailLabel: {
    color: '#6B5E63',
    fontSize: 12,
  },
  detailValue: {
    flex: 1,
    color: '#4C4146',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  profileActivity: {
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  profileActivityName: {
    color: '#4C4146',
    fontSize: 12,
    fontWeight: '800',
  },
  profileActivityAvailability: {
    color: '#6B5E63',
    fontSize: 11,
    marginTop: 4,
  },
  activitySlotLabel: {
    color: '#4C4146',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 5,
  },
  activitySlotChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  lifestylePill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: '#F1F4EF',
  },
  lifestyleText: {
    color: '#55705D',
    fontSize: 11,
    fontWeight: '700',
  },
  fullProfileLikeButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#C33B54',
    marginTop: 4,
  },
  fullProfileLikeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  profileSafetyActions: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginTop: 13,
  },
  profileSafetyTitle: {
    color: '#4C4146',
    fontSize: 13,
    fontWeight: '800',
  },
  profileSafetyDescription: {
    color: '#6B5E63',
    fontSize: 11,
    marginTop: 4,
  },
  profileSafetyButtons: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 11,
  },
  profileSafetyButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: '#FFF0F1',
  },
  profileSafetyButtonText: {
    color: '#B23C53',
    fontSize: 11,
    fontWeight: '800',
  },
  safetyActionCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  safetyActionText: {
    color: '#766A6F',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  safetyReasonButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  safetyReasonText: {
    color: '#4C4146',
    fontSize: 13,
    fontWeight: '700',
  },
  blockConfirmButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    marginTop: 14,
    backgroundColor: '#B23C53',
  },
  blockConfirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 30,
  },
  screenHeading: {
    marginBottom: 25,
  },
  headingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pageTitleWithAction: {
    flex: 1,
  },
  settingsGearButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F3E9E6',
    backgroundColor: '#FFFFFF',
  },
  settingsGearText: {
    color: '#6B5E63',
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700',
  },
  screenSubtitle: {
    color: '#6B5E63',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  likesCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  sentLikesCard: {
    padding: 17,
    marginTop: 14,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  sentLikeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  sentLikeProfile: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeSentLikeButton: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: 12,
    backgroundColor: '#FFF0F1',
  },
  removeSentLikeText: {
    color: '#B23C53',
    fontSize: 11,
    fontWeight: '700',
  },
  notificationList: {
    gap: 8,
  },
  notificationItem: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3E9E6',
    backgroundColor: '#FFFFFF',
  },
  unreadNotificationItem: {
    borderColor: '#EDC2CA',
    backgroundColor: '#FFF6F6',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#FFF0F1',
  },
  notificationIconText: {
    color: '#B23C53',
    fontSize: 18,
    fontWeight: '800',
  },
  notificationBody: {
    flex: 1,
  },
  notificationText: {
    color: '#30252C',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },
  notificationDate: {
    color: '#8B7B82',
    fontSize: 10,
    marginTop: 4,
  },
  notificationUnreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C33B54',
  },
  avatarStack: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    marginHorizontal: -5,
  },
  avatarFirst: {
    backgroundColor: '#F7CAD1',
  },
  avatarSecond: {
    backgroundColor: '#E8D8FF',
  },
  avatarThird: {
    backgroundColor: '#FFE0B2',
  },
  avatarEmoji: {
    fontSize: 25,
  },
  likesCount: {
    color: '#30252C',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  likesDescription: {
    color: '#6B5E63',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
    marginBottom: 19,
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: '#C33B54',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  demoNote: {
    color: '#6B5E63',
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 14,
  },
  planNotice: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#FFF0F1',
  },
  planNoticeText: {
    color: '#8E3347',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    fontWeight: '700',
  },
  discoverabilityActive: {
    backgroundColor: '#FCECEF',
    borderColor: '#E8C3CB',
    borderWidth: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 35,
    paddingHorizontal: 25,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  accountLoadError: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 24,
  },
  matchList: {
    gap: 9,
  },
  matchListItem: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  matchAvatar: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: '#F3E9E6',
  },
  matchAvatarFallback: {
    width: 49,
    height: 49,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0F1',
  },
  matchAvatarInitial: {
    color: '#9B3347',
    fontSize: 18,
    fontWeight: '800',
  },
  matchTextBlock: {
    flex: 1,
    marginLeft: 12,
  },
  matchName: {
    color: '#30252C',
    fontSize: 14,
    fontWeight: '800',
  },
  matchPreview: {
    color: '#6B5E63',
    fontSize: 12,
    marginTop: 3,
  },
  conversationScreen: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  conversationHeader: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F3E9E6',
    backgroundColor: '#FFFFFF',
  },
  conversationBack: {
    width: 38,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conversationAvatar: {
    width: 39,
    height: 39,
    borderRadius: 20,
    marginLeft: 4,
  },
  conversationAvatarFallback: {
    width: 39,
    height: 39,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
    backgroundColor: '#FFF0F1',
  },
  conversationPersonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  conversationName: {
    color: '#30252C',
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 10,
    flexShrink: 1,
  },
  conversationProposalButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: '#FFF0F1',
  },
  conversationProposalButtonText: {
    color: '#A92C47',
    fontSize: 12,
    fontWeight: '800',
  },
  activityProposalCard: {
    alignSelf: 'flex-start',
    width: '100%',
    maxWidth: 380,
    padding: 14,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3E2E4',
    backgroundColor: '#FFFFFF',
  },
  activityProposalTitle: {
    color: '#30252C',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  activityProposalSelection: {
    color: '#51424A',
    fontSize: 13,
    lineHeight: 19,
  },
  activityProposalStatus: {
    color: '#765F68',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 7,
  },
  activityProposalActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  activityProposalResponseButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 12,
  },
  activityProposalAccept: {
    backgroundColor: '#C33B54',
  },
  activityProposalAcceptText: {
    color: '#FFFFFF',
  },
  activityProposalDecline: {
    backgroundColor: '#F5ECEE',
  },
  activityProposalResponseText: {
    color: '#30252C',
    fontSize: 12,
    fontWeight: '800',
  },
  conversationMessages: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  conversationMessageScroll: {
    flex: 1,
    minHeight: 0,
  },
  messageBubble: {
    maxWidth: '82%',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 17,
    marginBottom: 8,
  },
  ownMessageBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#C33B54',
  },
  receivedMessageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  ownMessageText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
  receivedMessageText: {
    color: '#30252C',
    fontSize: 14,
    lineHeight: 20,
  },
  messageComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3E9E6',
    backgroundColor: '#FFFFFF',
  },
  messageInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E8DCDA',
    color: '#30252C',
    fontSize: 14,
  },
  sendMessageButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: '#C33B54',
  },
  sendMessageText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyIcon: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0F1',
    marginBottom: 17,
  },
  emptyIconText: {
    color: '#C33B54',
    fontSize: 38,
  },
  emptyTitle: {
    color: '#30252C',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#6B5E63',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },
  profilePreview: {
    padding: 23,
    borderRadius: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
  },
  profileDetailsEditor: {
    padding: 17,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginTop: 16,
  },
  profileField: {
    marginBottom: 12,
  },
  profileFieldLabel: {
    color: '#4C4146',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 5,
  },
  profileTextInput: {
    minHeight: 43,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: '#30252C',
    backgroundColor: '#FFFCFB',
    fontSize: 12,
  },
  profileAgeHint: {
    color: '#6B5E63',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 7,
    paddingTop: 4,
    marginBottom: 11,
  },
  birthDateRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  dateDropdownColumn: {
    flex: 1,
    minWidth: 0,
  },
  dateDropdownButton: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 11,
    backgroundColor: '#FFFCFB',
  },
  dateDropdownButtonText: {
    color: '#30252C',
    fontSize: 11,
  },
  dateDropdownChevron: {
    color: '#8D5160',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 3,
  },
  dateDropdownOptions: {
    maxHeight: 150,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  dateDropdownOption: {
    minHeight: 35,
    justifyContent: 'center',
    paddingHorizontal: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F4EEEC',
  },
  dateDropdownOptionSelected: {
    backgroundColor: '#FCECEF',
  },
  dateDropdownOptionText: {
    color: '#4C4146',
    fontSize: 11,
  },
  clearBirthDateButton: {
    alignSelf: 'flex-start',
    marginTop: 3,
    marginBottom: 6,
  },
  profileChoiceHint: {
    color: '#6B5E63',
    fontSize: 10,
    lineHeight: 14,
    marginTop: 5,
  },
  distanceRadiusControl: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 12,
    backgroundColor: '#FFFCFB',
  },
  searchScopeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  searchScopeOption: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    backgroundColor: '#FFFCFB',
  },
  searchScopeOptionSelected: {
    borderColor: '#C33B54',
    backgroundColor: '#FFF0F1',
  },
  searchScopeOptionText: {
    color: '#6B5E63',
    fontSize: 11,
    fontWeight: '700',
  },
  searchScopeOptionTextSelected: {
    color: '#9B3347',
  },
  distanceRadiusButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: '#FFF0F1',
  },
  distanceRadiusButtonText: {
    color: '#A92C47',
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 24,
  },
  distanceRadiusValue: {
    minWidth: 66,
    color: '#30252C',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  citySuggestions: {
    marginTop: 6,
  },
  citySuggestionsLabel: {
    color: '#6B5E63',
    fontSize: 10,
    marginBottom: 2,
  },
  profileSelectTrigger: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    borderRadius: 11,
    backgroundColor: '#FFFCFB',
  },
  profileSelectValue: {
    color: '#30252C',
    fontSize: 12,
  },
  profileSelectArrow: {
    color: '#8D5160',
    fontSize: 17,
    fontWeight: '700',
  },
  profileOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    padding: 9,
    borderRadius: 11,
    backgroundColor: '#FFFCFB',
    borderWidth: 1,
    borderColor: '#EEE3E1',
    marginTop: 6,
  },
  profileOption: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEE3E1',
  },
  profileOptionSelected: {
    backgroundColor: '#FCECEF',
    borderColor: '#D98C9A',
  },
  profileOptionText: {
    color: '#4C4146',
    fontSize: 11,
  },
  profileOptionSelectedText: {
    color: '#9B3347',
    fontWeight: '700',
  },
  rtlInput: {
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  profileMultilineInput: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  profileValidationText: {
    color: '#B23C53',
    fontSize: 11,
    lineHeight: 16,
    marginTop: -7,
    marginBottom: 11,
  },
  profileAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCE1E4',
    marginBottom: 13,
  },
  profileAvatarText: {
    color: '#9B3347',
    fontSize: 34,
    fontWeight: '700',
  },
  profileAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 41,
  },
  profileName: {
    color: '#30252C',
    fontSize: 18,
    fontWeight: '800',
  },
  profileCity: {
    color: '#6B5E63',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  progressTrack: {
    width: '100%',
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F4ECEB',
    marginTop: 20,
  },
  progressFill: {
    width: '32%',
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C33B54',
  },
  progressLabel: {
    alignSelf: 'flex-start',
    color: '#6B5E63',
    fontSize: 11,
    marginTop: 8,
  },
  profilePhotosEditor: {
    padding: 17,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginTop: 16,
  },
  profilePhotosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  profilePhotosHeading: {
    flex: 1,
  },
  profilePhotosHint: {
    color: '#6B5E63',
    fontSize: 11,
    marginTop: -5,
    marginBottom: 9,
  },
  addPhotoButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: '#FFF0F1',
  },
  addPhotoButtonText: {
    color: '#B23C53',
    fontSize: 11,
    fontWeight: '800',
  },
  profilePhotoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 5,
  },
  profilePhotoItem: {
    width: 78,
    alignItems: 'center',
  },
  profilePhotoSelect: {
    width: 74,
    alignItems: 'center',
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  profilePhotoSelected: {
    borderColor: '#C33B54',
  },
  profilePhotoThumbnail: {
    width: 66,
    height: 66,
    borderRadius: 9,
  },
  profilePhotoLabel: {
    color: '#6B5E63',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  removePhotoButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginTop: 2,
  },
  removePhotoText: {
    color: '#B23C53',
    fontSize: 11,
    fontWeight: '700',
  },
  profilePhotosEmpty: {
    color: '#6B5E63',
    fontSize: 12,
    lineHeight: 18,
    paddingVertical: 12,
  },
  secondaryButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    marginTop: 16,
    backgroundColor: '#FFF0D7',
  },
  secondaryButtonText: {
    color: '#8A560B',
    fontSize: 14,
    fontWeight: '800',
  },
  activityEditor: {
    padding: 17,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginTop: 16,
  },
  activityEditorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityCount: {
    color: '#9B3347',
    fontSize: 12,
    fontWeight: '800',
  },
  activityEditorNote: {
    color: '#6B5E63',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 7,
  },
  activityEditorRow: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 7,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  activityEditorInfo: {
    flex: 1,
  },
  removeActivityButton: {
    minHeight: 44,
    minWidth: 60,
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: '#FFF0F1',
  },
  removeActivityText: {
    color: '#B23C53',
    fontSize: 10,
    fontWeight: '700',
  },
  addActivityList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 6,
  },
  addActivityButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#FFF0F1',
  },
  disabledActivityButton: {
    opacity: 0.4,
  },
  addActivityText: {
    color: '#B23C53',
    fontSize: 10,
    fontWeight: '700',
  },
  noProfilesContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  plusContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingRight: 12,
    marginBottom: 16,
  },
  backButtonText: {
    color: '#786B70',
    fontSize: 14,
    fontWeight: '700',
  },
  plusHero: {
    alignItems: 'center',
  },
  plusIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0D7',
    marginBottom: 13,
  },
  plusIconText: {
    color: '#8A560B',
    fontSize: 31,
  },
  plusEyebrow: {
    color: '#8A560B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  plusTitle: {
    color: '#29222B',
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
  },
  plusDescription: {
    maxWidth: 310,
    color: '#6B5E63',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 7,
  },
  benefitList: {
    gap: 12,
    marginTop: 22,
    marginBottom: 20,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitCheck: {
    width: 21,
    height: 21,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4F3E9',
  },
  benefitCheckText: {
    color: '#45825A',
    fontSize: 12,
    fontWeight: '800',
  },
  benefitText: {
    color: '#4C4146',
    fontSize: 13,
  },
  planCard: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#F0E7E4',
    backgroundColor: '#FFFFFF',
    marginBottom: 9,
  },
  selectedPlan: {
    borderWidth: 2,
    borderColor: '#C33B54',
    backgroundColor: '#FFF8F7',
  },
  planDetails: {
    gap: 4,
  },
  planName: {
    color: '#332930',
    fontSize: 14,
    fontWeight: '800',
  },
  planSubtext: {
    color: '#6B5E63',
    fontSize: 10,
  },
  planPrice: {
    color: '#332930',
    fontSize: 15,
    fontWeight: '800',
  },
  annualPrice: {
    alignItems: 'flex-end',
    gap: 2,
  },
  termsText: {
    color: '#6B5E63',
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  logoutButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#FFF0F1',
    marginTop: 5,
  },
  logoutButtonText: {
    color: '#B23C53',
    fontSize: 14,
    fontWeight: '800',
  },
  settingLabel: {
    color: '#4C4146',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 8,
  },
  settingHint: {
    color: '#6B5E63',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 7,
    marginBottom: 8,
  },
  languageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  languageOption: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEE3E1',
    backgroundColor: '#FFFCFB',
  },
  languageOptionSelected: {
    borderColor: '#F04E68',
    backgroundColor: '#FFF0F1',
  },
  languageOptionText: {
    color: '#766A6F',
    fontSize: 12,
    fontWeight: '700',
  },
  languageOptionTextSelected: {
    color: '#B23C53',
  },
  retryLanguageButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  retryLanguageText: {
    color: '#B23C53',
    fontSize: 12,
    fontWeight: '800',
  },
  informationButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F4EEEC',
  },
  informationButtonText: {
    color: '#4C4146',
    fontSize: 13,
    fontWeight: '700',
  },
  informationContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
  },
  informationTitle: {
    color: '#29222B',
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '800',
    marginBottom: 14,
  },
  legalDraftNote: {
    color: '#8A560B',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  legalIntroduction: {
    color: '#5D5055',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 15,
  },
  legalSection: {
    padding: 16,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E9E6',
    marginBottom: 11,
  },
  legalHeading: {
    color: '#30252C',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  legalParagraph: {
    color: '#766A6F',
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 9,
  },
  emailButton: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFF0F1',
    marginTop: 5,
  },
  emailButtonText: {
    color: '#B23C53',
    fontSize: 13,
    fontWeight: '800',
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 82,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#30252C',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
