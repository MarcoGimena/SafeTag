import { supabase, hasSupabaseConfig } from '../supabase'

const PROFILE_KEY = 'safetag-profile'
const LOCATION_KEY = 'safetag-location-history'

// Local cache helpers stay available for a fast first render and offline fallback.
export const readJSON = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export const writeJSON = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export const readProfile = () => readJSON(PROFILE_KEY, null)

export const saveProfile = (profile) => {
  writeJSON(PROFILE_KEY, profile)
  return profile
}

export const readLocationHistory = () => readJSON(LOCATION_KEY, [])

export const appendLocationHistory = async (record) => {
  const history = readLocationHistory()
  const next = [record, ...history].slice(0, 30)
  writeJSON(LOCATION_KEY, next)

  if (hasSupabaseConfig && supabase) {
    const { data: sessionData } = await supabase.auth.getSession()
    const userId = sessionData.session?.user?.id

    if (userId) {
      const { error } = await supabase.from('location_history').insert({
        user_id: userId,
        latitude: record.latitude,
        longitude: record.longitude,
        accuracy: record.accuracy ?? null,
        timestamp: record.timestamp || new Date().toISOString(),
      })
      if (error) throw error
    }
  }

  return next
}

export const readEmergencyContacts = () => {
  const profile = readProfile()
  return profile?.familyContacts || []
}

export const saveEmergencyContacts = (contacts) => {
  const profile = readProfile()
  if (profile) {
    writeJSON(PROFILE_KEY, { ...profile, familyContacts: contacts })
  }
  return contacts
}

export const buildPublicProfileUrl = (publicId) => `${window.location.origin}/profile/${publicId}`

export const getCloudProfile = async (userId) => {
  if (!hasSupabaseConfig || !supabase || !userId) return readProfile()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) return readProfile()

  writeJSON(PROFILE_KEY, data)
  return data
}

export const getPublicProfileById = async (publicId) => {
  if (!hasSupabaseConfig || !supabase || !publicId) return null

  const { data: sessionData } = await supabase.auth.getSession()
  const currentUserId = sessionData.session?.user?.id || null

  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('public_id', publicId)
    .maybeSingle()

  if (error) throw error

  let privateProfile = null
  if (currentUserId) {
    const { data: ownerProfile, error: privateError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentUserId)
      .maybeSingle()

    if (!privateError && ownerProfile?.public_id === publicId) {
      privateProfile = ownerProfile
    }
  }

  const source = data || null
  if (!source && !privateProfile) return null

  const publicSocialLinks = privateProfile?.social_links || source?.social_links || {}

  return {
    id: privateProfile?.id || source?.profile_id,
    fullName: privateProfile?.full_name || source?.full_name,
    phone: privateProfile?.phone || source?.phone || '',
    email: privateProfile?.share_email ? (privateProfile.email || '') : (source?.email || ''),
    description: privateProfile?.description || source?.description || '',
    returnInstructions: privateProfile?.return_instructions || source?.return_instructions || '',
    publicProfileEnabled:
      privateProfile?.public_profile_enabled ?? source?.public_profile_enabled ?? true,
    deviceName: privateProfile?.device_name || source?.device_name || 'SafeTag Keychain',
    sharePhone: privateProfile?.share_phone ?? source?.share_phone ?? false,
    shareInstagram: privateProfile?.share_instagram ?? source?.share_instagram ?? false,
    shareFacebook: privateProfile?.share_facebook ?? source?.share_facebook ?? false,
    shareTikTok: privateProfile?.share_tiktok ?? source?.share_tiktok ?? false,
    socialLinks: publicSocialLinks,
    familyContacts:
      privateProfile?.share_emergency_contacts
        ? privateProfile.family_contacts || []
        : source?.family_contacts || [],
  }
}

export const saveCloudProfile = async (profile) => {
  writeJSON(PROFILE_KEY, profile)
  if (!hasSupabaseConfig || !supabase || !profile.id) return profile

  const row = {
    id: profile.id,
    full_name: profile.fullName,
    email: profile.email,
    nickname: profile.nickname || '',
    phone: profile.phone || '',
    description: profile.description || '',
    profile_photo: profile.profilePhoto || '',
    public_id: profile.publicId,
    public_profile_enabled: profile.publicProfileEnabled ?? true,
    share_phone: profile.sharePhone ?? false,
    share_email: profile.shareEmail ?? false,
    share_instagram: profile.shareInstagram ?? false,
    share_facebook: profile.shareFacebook ?? false,
    share_tiktok: profile.shareTikTok ?? false,
    share_emergency_contacts: profile.shareEmergencyContacts ?? true,
    device_name: profile.deviceName || 'SafeTag Keychain',
    emergency_hotline: profile.emergencyHotline || '',
    return_instructions: profile.returnInstructions || '',
    profile_visibility: profile.profileVisibility || 'public',
    social_links: profile.socialLinks || {},
    family_contacts: profile.familyContacts || [],
    nft_status: profile.nftStatus || 'Not Set Up',
    ble_status: profile.bleStatus || 'Disconnected',
    last_detected: profile.lastDetected || null,
    public_profile: profile.publicProfile || {},
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert(row)
    .select('*')
    .single()

  if (error) throw error
  return { ...profile, ...data }
}

export const sanitizeProfile = (profile) => {
  if (!profile) return null

  return {
    id: profile.id || '',
    fullName: profile.full_name || profile.fullName || 'SafeTag User',
    nickname: profile.nickname || '',
    email: profile.email || '',
    phone: profile.phone || '',
    description: profile.description || '',
    profilePhoto: profile.profile_photo || profile.profilePhoto || '',
    publicId: profile.public_id || profile.publicId || '',
    publicProfileEnabled: profile.public_profile_enabled ?? profile.publicProfileEnabled ?? true,
    sharePhone: Boolean(profile.share_phone ?? profile.sharePhone),
    shareEmail: Boolean(profile.share_email ?? profile.shareEmail),
    shareInstagram: Boolean(profile.share_instagram ?? profile.shareInstagram),
    shareFacebook: Boolean(profile.share_facebook ?? profile.shareFacebook),
    shareTikTok: Boolean(profile.share_tiktok ?? profile.shareTikTok),
    shareEmergencyContacts: Boolean(profile.share_emergency_contacts ?? profile.shareEmergencyContacts),
    emergencyHotline: profile.emergency_hotline || profile.emergencyHotline || '',
    returnInstructions: profile.return_instructions || profile.returnInstructions || '',
    deviceName: profile.device_name || profile.deviceName || 'SafeTag Keychain',
    socialLinks: profile.social_links || profile.socialLinks || {},
    familyContacts: profile.family_contacts || profile.familyContacts || [],
  }
}
