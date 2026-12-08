import type { ImagePickerAsset } from 'expo-image-picker';
import { Platform } from 'react-native';
import { getSupabaseClient } from './client';

export type ActivityOption = {
  activity: string;
  days: string[];
  times: string[];
};

export type EditableProfile = {
  name: string;
  birthDate: string;
  age: string;
  gender: string;
  sexualOrientation: string;
  preferredGenders: string;
  preferredOrientations: string;
  country: string;
  searchScope: 'radius' | 'country' | 'all';
  searchCountry: string;
  searchRadiusKm: string;
  city: string;
  bio: string;
  interests: string;
  occupation: string;
  education: string;
  height: string;
  languages: string;
  lookingFor: string;
  lifestyle: string;
};

export type ProfilePhoto = {
  id: string;
  path: string;
  uri: string;
};

export type SocialProfile = {
  id: string;
  isDemo?: boolean;
  name: string;
  age?: number;
  gender: string;
  sexualOrientation: string;
  country: string;
  city: string;
  bio: string;
  interests: string[];
  occupation: string;
  education: string;
  height: string;
  languages: string[];
  lookingFor: string;
  lifestyle: string[];
  proposedActivities: ActivityOption[];
  photos: ProfilePhoto[];
};

export type MatchSummary = {
  id: string;
  person: SocialProfile;
  matchedAt: string;
};

export type ChatMessage = {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export type ActivitySelection = {
  activity: string;
  day: string;
  time: string;
};

export type ActivityProposal = {
  id: string;
  match_id: string;
  proposer_id: string;
  selections: ActivitySelection[];
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  responded_at: string | null;
};

export type SocialNotification = {
  id: string;
  recipient_id: string;
  actor_id: string;
  event_type:
    | 'like'
    | 'match'
    | 'message'
    | 'activity_proposal'
    | 'proposal_accepted'
    | 'proposal_declined';
  match_id: string | null;
  created_at: string;
  read_at: string | null;
};

type ProfileRow = {
  user_id: string;
  display_name: string;
  age: number | null;
  gender: string;
  sexual_orientation: string;
  preferred_genders: string[];
  preferred_orientations: string[];
  country: string;
  search_scope: 'radius' | 'country' | 'all';
  search_country: string;
  search_radius_km: number;
  city: string;
  bio: string;
  occupation: string;
  education: string;
  height: string;
  languages: string[];
  interests: string[];
  lifestyle: string[];
  looking_for: string;
  proposed_activities: ActivityOption[];
  is_discoverable: boolean;
  likes_used: number;
  last_like_at: string | null;
};

type DemoProfileRow = {
  id: string;
  display_name: string;
  age: number;
  gender: string;
  sexual_orientation: string;
  country: string;
  city: string;
  bio: string;
  occupation: string;
  education: string;
  height: string;
  languages: string[];
  interests: string[];
  lifestyle: string[];
  looking_for: string;
  proposed_activities: ActivityOption[];
  photo_urls: string[];
};

type PrivateProfileRow = {
  birth_date: string | null;
};

type PhotoRow = {
  id: string;
  user_id: string;
  storage_path: string;
  position: number;
};

function throwIfError(error: { message: string } | null): void {
  if (error) {
    throw new Error(error.message);
  }
}

export function getAgeFromBirthDate(value: string): number | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) {
    return undefined;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return undefined;
  }

  const today = new Date();
  if (birthDate > today) {
    return undefined;
  }
  return (
    today.getFullYear() -
    year -
    (today.getMonth() < month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() < day)
      ? 1
      : 0)
  );
}

export function getEditableProfileAge(
  details: Pick<EditableProfile, 'birthDate' | 'age'>,
): number | undefined {
  const calculatedAge = getAgeFromBirthDate(details.birthDate);
  if (calculatedAge !== undefined || details.birthDate.trim()) {
    return calculatedAge;
  }

  if (!details.age.trim()) {
    return undefined;
  }

  const savedAge = Number(details.age);
  return Number.isInteger(savedAge) ? savedAge : undefined;
}

function toDatabaseBirthDate(value: string): string | null {
  if (getAgeFromBirthDate(value) === undefined) {
    return null;
  }
  const [day, month, year] = value.split('/');
  return `${year}-${month}-${day}`;
}

function fromDatabaseBirthDate(value: string | null | undefined): string {
  return value ? value.split('-').reverse().join('/') : '';
}

function mapProfile(row: ProfileRow, photos: ProfilePhoto[] = []): SocialProfile {
  return {
    id: row.user_id,
    isDemo: false,
    name: row.display_name,
    age: row.age ?? undefined,
    gender: row.gender,
    sexualOrientation: row.sexual_orientation,
    country: row.country,
    city: row.city,
    bio: row.bio,
    interests: row.interests,
    occupation: row.occupation,
    education: row.education,
    height: row.height,
    languages: row.languages,
    lookingFor: row.looking_for,
    lifestyle: row.lifestyle,
    proposedActivities: row.proposed_activities,
    photos,
  };
}

function mapDemoProfile(row: DemoProfileRow): SocialProfile {
  return {
    id: row.id,
    isDemo: true,
    name: row.display_name,
    age: row.age,
    gender: row.gender,
    sexualOrientation: row.sexual_orientation,
    country: row.country,
    city: row.city,
    bio: row.bio,
    interests: row.interests,
    occupation: row.occupation,
    education: row.education,
    height: row.height,
    languages: row.languages,
    lookingFor: row.looking_for,
    lifestyle: row.lifestyle,
    proposedActivities: row.proposed_activities,
    photos: row.photo_urls.map((uri, index) => ({
      id: `${row.id}-photo-${index}`,
      path: '',
      uri,
    })),
  };
}

async function signPhotoRows(rows: PhotoRow[]): Promise<ProfilePhoto[]> {
  if (rows.length === 0) {
    return [];
  }

  const paths = rows.map((row) => row.storage_path);
  const { data, error } = await getSupabaseClient()
    .storage.from('profile-photos')
    .createSignedUrls(paths, 3600);
  throwIfError(error);

  return rows.map((row, index) => {
    const signedUrl = data?.[index]?.signedUrl;
    if (!signedUrl) {
      throw new Error(`Impossible de charger la photo ${row.id}.`);
    }
    return { id: row.id, path: row.storage_path, uri: signedUrl };
  });
}

async function loadPhotos(userIds: string[]): Promise<Map<string, ProfilePhoto[]>> {
  const result = new Map<string, ProfilePhoto[]>();
  if (userIds.length === 0) {
    return result;
  }

  const { data, error } = await getSupabaseClient()
    .from('profile_photos')
    .select('id,user_id,storage_path,position')
    .in('user_id', userIds)
    .order('position', { ascending: true });
  throwIfError(error);

  const rows = (data ?? []) as PhotoRow[];
  const photos = await signPhotoRows(rows);
  rows.forEach((row, index) => {
    const existing = result.get(row.user_id) ?? [];
    existing.push(photos[index]);
    result.set(row.user_id, existing);
  });
  return result;
}

export async function loadMyProfile(userId: string): Promise<{
  details: EditableProfile;
  activities: ActivityOption[];
  photos: ProfilePhoto[];
  isDiscoverable: boolean;
  likesUsed: number;
  lastLikeAt: string | null;
  isPremium: boolean;
}> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'user_id,display_name,age,gender,sexual_orientation,preferred_genders,preferred_orientations,country,search_scope,search_country,search_radius_km,city,bio,occupation,education,height,languages,interests,lifestyle,looking_for,proposed_activities,is_discoverable,likes_used,last_like_at',
    )
    .eq('user_id', userId)
    .single();
  throwIfError(error);

  const profile = data as ProfileRow;
  const { data: privateData, error: privateError } = await supabase
    .from('profile_private')
    .select('birth_date')
    .eq('user_id', userId)
    .maybeSingle();
  throwIfError(privateError);
  const birthDate = fromDatabaseBirthDate(
    (privateData as PrivateProfileRow | null)?.birth_date,
  );
  const photoMap = await loadPhotos([userId]);
  const { data: subscription, error: subscriptionError } = await supabase
    .from('subscriptions')
    .select('provider,status,current_period_end')
    .eq('user_id', userId)
    .maybeSingle();
  throwIfError(subscriptionError);

  const currentPeriodEnd = subscription?.current_period_end
    ? new Date(subscription.current_period_end).getTime()
    : null;
  const isPremium =
    (subscription?.status === 'active' &&
      (currentPeriodEnd === null || currentPeriodEnd > Date.now())) ||
    (subscription?.status === 'cancelled' &&
      currentPeriodEnd !== null &&
      currentPeriodEnd > Date.now());
  const isPlatformEntitled =
    subscription?.provider !== 'paypal' || Platform.OS === 'web';

  return {
    details: {
      name: profile.display_name,
      birthDate,
      age:
        getEditableProfileAge({
          birthDate,
          age: profile.age?.toString() ?? '',
        })?.toString() ?? '',
      gender: profile.gender,
      sexualOrientation: profile.sexual_orientation,
      preferredGenders: profile.preferred_genders.join(', '),
      preferredOrientations: profile.preferred_orientations.join(', '),
      country: profile.country,
      searchScope: profile.search_scope,
      searchCountry: profile.search_country,
      searchRadiusKm: String(profile.search_radius_km),
      city: profile.city,
      bio: profile.bio,
      interests: profile.interests.join(', '),
      occupation: profile.occupation,
      education: profile.education,
      height: profile.height,
      languages: profile.languages.join(', '),
      lookingFor: profile.looking_for,
      lifestyle: profile.lifestyle.join(', '),
    },
    activities: profile.proposed_activities ?? [],
    photos: photoMap.get(userId) ?? [],
    isDiscoverable: profile.is_discoverable,
    likesUsed: profile.likes_used,
    lastLikeAt: profile.last_like_at,
    isPremium: isPremium && isPlatformEntitled,
  };
}

export async function saveMyProfile(
  userId: string,
  details: EditableProfile,
  activities: ActivityOption[],
): Promise<void> {
  const searchRadiusKm = Number(details.searchRadiusKm);
  if (
    !Number.isInteger(searchRadiusKm) ||
    searchRadiusKm < 1 ||
    searchRadiusKm > 500
  ) {
    throw new Error('Le rayon de recherche doit être compris entre 1 et 500 km.');
  }

  const resolvedAge = getEditableProfileAge(details);
  const age =
    resolvedAge !== undefined && resolvedAge >= 18 && resolvedAge <= 120
      ? resolvedAge
      : null;
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .update({
      display_name: details.name.trim(),
      age,
      gender: details.gender,
      sexual_orientation: details.sexualOrientation,
      preferred_genders: details.preferredGenders
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      preferred_orientations: details.preferredOrientations
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      country: details.country.trim(),
      search_scope: details.searchScope,
      search_country: details.searchCountry.trim(),
      search_radius_km: searchRadiusKm,
      city: details.city.trim(),
      bio: details.bio.trim(),
      occupation: details.occupation.trim(),
      education: details.education.trim(),
      height: details.height.trim(),
      languages: details.languages.split(',').map((item) => item.trim()).filter(Boolean),
      interests: details.interests.split(',').map((item) => item.trim()).filter(Boolean),
      lifestyle: details.lifestyle.split(',').map((item) => item.trim()).filter(Boolean),
      looking_for: details.lookingFor.trim(),
      proposed_activities: activities,
    })
    .eq('user_id', userId)
    .select('user_id')
    .maybeSingle();
  throwIfError(error);
  if (!data) {
    throw new Error('Profil introuvable. Déconnecte-toi puis reconnecte-toi.');
  }

  const { data: privateData, error: privateError } = await getSupabaseClient()
    .from('profile_private')
    .upsert(
      { user_id: userId, birth_date: toDatabaseBirthDate(details.birthDate) },
      { onConflict: 'user_id' },
    )
    .select('user_id')
    .maybeSingle();
  throwIfError(privateError);
  if (!privateData) {
    throw new Error('Impossible d’enregistrer la date de naissance.');
  }
}

export async function proposeMatchActivities(
  matchId: string,
  selections: ActivitySelection[],
): Promise<string> {
  const { data, error } = await getSupabaseClient().rpc('propose_match_activities', {
    target_match_id: matchId,
    selected_activities: selections,
  });
  throwIfError(error);
  if (typeof data !== 'string') {
    throw new Error('La proposition a été envoyée sans identifiant de suivi.');
  }
  return data;
}

export async function loadActivityProposals(
  matchId: string,
): Promise<ActivityProposal[]> {
  const { data, error } = await getSupabaseClient()
    .from('activity_proposals')
    .select('id,match_id,proposer_id,selections,status,created_at,responded_at')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });
  throwIfError(error);
  return (data ?? []) as ActivityProposal[];
}

export async function loadActivityProposalQueuePosition(
  matchId: string,
  proposalId: string,
): Promise<number> {
  const { data, error } = await getSupabaseClient()
    .from('activity_proposals')
    .select('id')
    .eq('match_id', matchId)
    .eq('status', 'pending')
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });
  throwIfError(error);

  const position = (data ?? []).findIndex((proposal) => proposal.id === proposalId);
  if (position === -1) {
    throw new Error('La proposition est introuvable dans la file d’attente.');
  }
  return position + 1;
}

export async function respondToActivityProposal(
  proposalId: string,
  status: 'accepted' | 'declined',
): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from('activity_proposals')
    .update({ status, responded_at: new Date().toISOString() })
    .eq('id', proposalId)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle();
  throwIfError(error);
  if (!data) {
    throw new Error('Cette proposition a déjà reçu une réponse.');
  }
}

export async function setProfileDiscoverability(
  userId: string,
  isDiscoverable: boolean,
): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .update({ is_discoverable: isDiscoverable })
    .eq('user_id', userId)
    .select('user_id')
    .maybeSingle();
  throwIfError(error);
  if (!data) {
    throw new Error('Profil introuvable. Déconnecte-toi puis reconnecte-toi.');
  }
}

export async function loadDiscoverableProfiles(
  currentUserId: string,
): Promise<SocialProfile[]> {
  const supabase = getSupabaseClient();
  const [{ data, error }, { data: demoData, error: demoError }] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'user_id,display_name,age,gender,sexual_orientation,preferred_genders,preferred_orientations,country,search_scope,search_country,search_radius_km,city,bio,occupation,education,height,languages,interests,lifestyle,looking_for,proposed_activities,is_discoverable,likes_used,last_like_at',
      )
      .eq('is_discoverable', true)
      .neq('user_id', currentUserId)
      .order('created_at', { ascending: false }),
    supabase
      .from('demo_profiles')
      .select(
        'id,display_name,age,gender,sexual_orientation,country,city,bio,occupation,education,height,languages,interests,lifestyle,looking_for,proposed_activities,photo_urls',
      )
      .eq('is_demo', true)
      .order('created_at', { ascending: false }),
  ]);
  throwIfError(error);
  throwIfError(demoError);

  const rows = (data ?? []) as ProfileRow[];
  const demoRows = (demoData ?? []) as DemoProfileRow[];
  const photoMap = await loadPhotos(rows.map((row) => row.user_id));
  return [
    ...rows.map((row) => mapProfile(row, photoMap.get(row.user_id))),
    ...demoRows.map(mapDemoProfile),
  ];
}

export async function uploadProfilePhotos(
  userId: string,
  assets: ImagePickerAsset[],
  existingPhotos: ProfilePhoto[],
): Promise<ProfilePhoto[]> {
  if (existingPhotos.length + assets.length > 6) {
    throw new Error('Tu peux ajouter jusqu’à 6 photos.');
  }

  const supabase = getSupabaseClient();
  const uploadedPaths: string[] = [];
  const uploads = assets.map((asset, index) => {
    const contentType = asset.mimeType ?? 'image/jpeg';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
      throw new Error('Choisis une image JPEG, PNG ou WebP.');
    }
    const extension = contentType === 'image/png'
      ? 'png'
      : contentType === 'image/webp'
        ? 'webp'
        : 'jpg';
    const path = `${userId}/${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;
    return {
      asset,
      contentType,
      path,
      row: {
        user_id: userId,
        storage_path: path,
        position: existingPhotos.length + index,
      },
    };
  });
  let insertedPaths: string[] = [];

  try {
    const { data: photoRows, error: insertError } = await supabase
      .from('profile_photos')
      .insert(uploads.map((upload) => upload.row))
      .select('id,user_id,storage_path,position');
    throwIfError(insertError);
    const inserted = (photoRows ?? []) as PhotoRow[];
    insertedPaths = inserted.map((row) => row.storage_path);

    for (const upload of uploads) {
      const response = await fetch(upload.asset.uri);
      if (!response.ok) {
        throw new Error('Impossible de lire une photo sélectionnée.');
      }
      const body = await response.arrayBuffer();
      const { error } = await supabase.storage
        .from('profile-photos')
        .upload(upload.path, body, {
          contentType: upload.contentType,
          upsert: false,
        });
      throwIfError(error);
      uploadedPaths.push(upload.path);
    }

    return [...existingPhotos, ...(await signPhotoRows(inserted))];
  } catch (error) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await supabase.storage
        .from('profile-photos')
        .remove(uploadedPaths);
      if (cleanupError) {
        throw new Error(
          `${error instanceof Error ? error.message : String(error)} Photos temporaires non supprimées : ${cleanupError.message}`,
        );
      }
    }
    if (insertedPaths.length > 0) {
      const { error: cleanupError } = await supabase
        .from('profile_photos')
        .delete()
        .eq('user_id', userId)
        .in('storage_path', insertedPaths);
      if (cleanupError) {
        throw new Error(
          `${error instanceof Error ? error.message : String(error)} Entrées photo temporaires non supprimées : ${cleanupError.message}`,
        );
      }
    }
    throw error;
  }
}

export async function deleteProfilePhoto(photo: ProfilePhoto): Promise<void> {
  const supabase = getSupabaseClient();
  const { error: storageError } = await supabase.storage
    .from('profile-photos')
    .remove([photo.path]);
  throwIfError(storageError);

  const { error } = await supabase
    .from('profile_photos')
    .delete()
    .eq('id', photo.id);
  throwIfError(error);
}

export async function reorderProfilePhotos(photos: ProfilePhoto[]): Promise<void> {
  if (photos.some((photo) => !photo.id)) {
    throw new Error('Les photos doivent être enregistrées avant de les réorganiser.');
  }
  const { error } = await getSupabaseClient().rpc('reorder_profile_photos', {
    photo_ids: photos.map((photo) => photo.id),
  });
  throwIfError(error);
}

export async function sendLike(
  targetUserId: string,
  kind: 'like' | 'super_like',
): Promise<{ matchId: string | null; likesUsed: number; likesLimit: number }> {
  const { data, error } = await getSupabaseClient().rpc('send_like', {
    target_user: targetUserId,
    like_type: kind,
  });
  throwIfError(error);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result) {
    throw new Error('Le serveur n’a pas confirmé le like.');
  }
  return {
    matchId: result.new_match_id,
    likesUsed: result.used_likes,
    likesLimit: result.limit_likes,
  };
}

export async function removeLike(targetUserId: string): Promise<void> {
  const { error } = await getSupabaseClient().rpc('remove_like', {
    target_user: targetUserId,
  });
  throwIfError(error);
}

export async function loadNotifications(userId: string): Promise<SocialNotification[]> {
  const { data, error } = await getSupabaseClient()
    .from('notifications')
    .select('id,recipient_id,actor_id,event_type,match_id,created_at,read_at')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false });
  throwIfError(error);
  return (data ?? []) as SocialNotification[];
}

export async function markNotificationsRead(
  userId: string,
  eventTypes?: SocialNotification['event_type'][],
  matchId?: string,
): Promise<void> {
  let query = getSupabaseClient()
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_id', userId)
    .is('read_at', null);
  if (eventTypes) {
    query = query.in('event_type', eventTypes);
  }
  if (matchId) {
    query = query.eq('match_id', matchId);
  }
  const { error } = await query;
  throwIfError(error);
}

export async function markMessagesRead(
  matchId: string,
  currentUserId: string,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('match_id', matchId)
    .neq('sender_id', currentUserId)
    .is('read_at', null);
  throwIfError(error);
}

export async function loadLikedProfileIds(userId: string): Promise<{
  outgoingIds: string[];
  incomingCount: number;
  incomingProfiles: SocialProfile[];
}> {
  const supabase = getSupabaseClient();
  const { data: outgoing, error: outgoingError } = await supabase
    .from('likes')
    .select('sender_id,recipient_id')
    .eq('sender_id', userId);
  throwIfError(outgoingError);

  const outgoingIds = (outgoing ?? []).map((like) => like.recipient_id);
  const { data: count, error: countError } = await supabase.rpc(
    'get_incoming_like_count',
  );
  throwIfError(countError);

  const { data: subscription, error: subscriptionError } = await supabase
    .from('subscriptions')
    .select('provider,status,current_period_end')
    .eq('user_id', userId)
    .maybeSingle();
  throwIfError(subscriptionError);
  const periodEnd = subscription?.current_period_end
    ? new Date(subscription.current_period_end).getTime()
    : null;
  const canViewLikers =
    ((subscription?.status === 'active' &&
      (periodEnd === null || periodEnd > Date.now())) ||
      (subscription?.status === 'cancelled' &&
        periodEnd !== null &&
        periodEnd > Date.now())) &&
    (subscription?.provider !== 'paypal' || Platform.OS === 'web');
  if (!canViewLikers || count === 0) {
    return {
      outgoingIds,
      incomingCount: Number(count ?? 0),
      incomingProfiles: [],
    };
  }

  const { data: incoming, error: incomingError } = await supabase
    .from('likes')
    .select('sender_id')
    .eq('recipient_id', userId);
  throwIfError(incomingError);
  const { data: matches, error: matchesError } = await supabase
    .from('matches')
    .select('user_low_id,user_high_id')
    .or(`user_low_id.eq.${userId},user_high_id.eq.${userId}`);
  throwIfError(matchesError);
  const matchedIds = new Set(
    (matches ?? []).map((match) =>
      match.user_low_id === userId ? match.user_high_id : match.user_low_id,
    ),
  );
  const incomingIds = (incoming ?? [])
    .map((like) => like.sender_id)
    .filter((senderId) => !matchedIds.has(senderId));
  if (incomingIds.length === 0) {
    return { outgoingIds, incomingCount: Number(count ?? 0), incomingProfiles: [] };
  }

  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select(
      'user_id,display_name,age,gender,sexual_orientation,preferred_genders,preferred_orientations,country,search_scope,search_country,search_radius_km,city,bio,occupation,education,height,languages,interests,lifestyle,looking_for,proposed_activities,is_discoverable,likes_used,last_like_at',
    )
    .in('user_id', incomingIds);
  throwIfError(profileError);

  const profileRows = (profiles ?? []) as ProfileRow[];
  const photoMap = await loadPhotos(incomingIds);
  return {
    outgoingIds,
    incomingCount: Number(count ?? incomingIds.length),
    incomingProfiles: profileRows.map((row) =>
      mapProfile(row, photoMap.get(row.user_id)),
    ),
  };
}

export async function loadMatches(userId: string): Promise<MatchSummary[]> {
  const { data, error } = await getSupabaseClient()
    .from('matches')
    .select('id,user_low_id,user_high_id,matched_at')
    .or(`user_low_id.eq.${userId},user_high_id.eq.${userId}`)
    .order('matched_at', { ascending: false });
  throwIfError(error);

  const rows = data ?? [];
  if (rows.length === 0) {
    return [];
  }
  const otherIds = rows.map((row) =>
    row.user_low_id === userId ? row.user_high_id : row.user_low_id,
  );
  const { data: profiles, error: profileError } = await getSupabaseClient()
    .from('profiles')
    .select(
      'user_id,display_name,age,gender,sexual_orientation,preferred_genders,preferred_orientations,country,search_scope,search_country,search_radius_km,city,bio,occupation,education,height,languages,interests,lifestyle,looking_for,proposed_activities,is_discoverable,likes_used,last_like_at',
    )
    .in('user_id', otherIds);
  throwIfError(profileError);

  const profileRows = (profiles ?? []) as ProfileRow[];
  const photoMap = await loadPhotos(otherIds);
  const profileMap = new Map(
    profileRows.map((row) => [row.user_id, mapProfile(row, photoMap.get(row.user_id))]),
  );

  return rows.flatMap((row) => {
    const otherId = row.user_low_id === userId ? row.user_high_id : row.user_low_id;
    const person = profileMap.get(otherId);
    return person ? [{ id: row.id, person, matchedAt: row.matched_at }] : [];
  });
}

export async function loadMessages(matchId: string): Promise<ChatMessage[]> {
  const { data, error } = await getSupabaseClient()
    .from('messages')
    .select('id,match_id,sender_id,body,created_at')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });
  throwIfError(error);
  return (data ?? []) as ChatMessage[];
}

export async function sendMessage(
  matchId: string,
  senderId: string,
  body: string,
): Promise<ChatMessage> {
  const { data, error } = await getSupabaseClient()
    .from('messages')
    .insert({ match_id: matchId, sender_id: senderId, body: body.trim() })
    .select('id,match_id,sender_id,body,created_at')
    .single();
  throwIfError(error);
  return data as ChatMessage;
}
