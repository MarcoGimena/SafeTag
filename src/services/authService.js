import { supabase, hasSupabaseConfig } from '../supabase'

const CURRENT_USER_KEY = 'safetag-current-user'
const PROFILE_KEY = 'safetag-profile'
const EMERGENCY_KEY = 'safetag-emergency-contacts'
const LOCATION_HISTORY_KEY = 'safetag-location-history'

// ---------- safe storage helpers ----------

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

const readCurrentUser = () => readJSON(CURRENT_USER_KEY, null)

const writeCurrentUser = (user) => {
  if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(CURRENT_USER_KEY)
}

const readStoredProfile = () => readJSON(PROFILE_KEY, {})

// ---------- profile ----------

const generatePublicId = () => `safetag-${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)} `

const normalizeProfile = (user, storedProfile = {}) => ({
  id: user.id,
  fullName: storedProfile.full_name || storedProfile.fullName || user.user_metadata?.full_name || 'SafeTag User',
  email: user.email || storedProfile.email || '',
  nickname: storedProfile.nickname || '',
  phone: storedProfile.phone || '',
  description: storedProfile.description || '',
  profilePhoto: storedProfile.profile_photo || storedProfile.profilePhoto || '',
  publicId: storedProfile.public_id || storedProfile.publicId || generatePublicId(),
  publicProfileEnabled: storedProfile.public_profile_enabled ?? storedProfile.publicProfileEnabled ?? true,
  sharePhone: storedProfile.share_phone ?? storedProfile.sharePhone ?? false,
  shareEmail: storedProfile.share_email ?? storedProfile.shareEmail ?? false,
  shareInstagram: storedProfile.share_instagram ?? storedProfile.shareInstagram ?? false,
  shareFacebook: storedProfile.share_facebook ?? storedProfile.shareFacebook ?? false,
  shareTikTok: storedProfile.share_tiktok ?? storedProfile.shareTikTok ?? false,
  shareEmergencyContacts: storedProfile.share_emergency_contacts ?? storedProfile.shareEmergencyContacts ?? true,
  deviceName: storedProfile.device_name || storedProfile.deviceName || 'SafeTag Keychain',
  emergencyHotline: storedProfile.emergency_hotline || storedProfile.emergencyHotline || '',
  returnInstructions: storedProfile.return_instructions || storedProfile.returnInstructions || '',
  profileVisibility: storedProfile.profile_visibility || storedProfile.profileVisibility || 'public',
  socialLinks: storedProfile.social_links || storedProfile.socialLinks || {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
  familyContacts: storedProfile.family_contacts || storedProfile.familyContacts || [],
  emergencyContacts: [],
  nftStatus: storedProfile.nft_status || storedProfile.nftStatus || 'Not Set Up',
  bleStatus: storedProfile.ble_status || storedProfile.bleStatus || 'Disconnected',
  lastDetected: storedProfile.last_detected || storedProfile.lastDetected || null,
  locationHistory: storedProfile.locationHistory || [],
  publicProfile: storedProfile.public_profile || storedProfile.publicProfile || {
    displayName: user.user_metadata?.full_name || 'SafeTag User',
    message: 'Found this item? Please contact the owner.',
  },
})

const friendlyAuthError = (error) => {
  const code = error?.code || error?.status

  if (code === 'invalid_credentials' || code === 400) {
    return 'Incorrect email or password.'
  }
  if (code === 'email_not_confirmed') {
    return 'Please confirm your email address before logging in.'
  }
  if (code === 'over_email_send_rate_limit') {
    return 'Too many requests. Please wait before trying again.'
  }
  if (code === 'user_already_exists' || code === 'email_exists') {
    return 'An account with this email already exists.'
  }
  if (code === 'weak_password') {
    return 'Your password must be at least 6 characters long.'
  }

  return error?.message || 'Authentication could not be completed.'
}

const getProfileRow = async (user) => {
  if (!supabase || !user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (error) throw error
  return data
}

const ensureProfile = async (user, fullName) => {
  let existing = await getProfileRow(user)

  if (!existing) {
    const publicId = generatePublicId().trim()
    const profile = normalizeProfile(user, {
      full_name: fullName || user.user_metadata?.full_name || 'SafeTag User',
      email: user.email,
      public_id: publicId,
    })

    const row = {
      id: user.id,
      full_name: profile.fullName,
      email: profile.email,
      public_id: profile.publicId,
      public_profile_enabled: true,
      social_links: profile.socialLinks,
      family_contacts: [],
      public_profile: profile.publicProfile,
    }

    const { data, error } = await supabase
      .from('profiles')
      .insert(row)
      .select('*')
      .single()

    if (error) throw error
    existing = data
  }

  const profile = normalizeProfile(user, existing)
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  return profile
}

// ---------- service ----------

export const authService = {
  async signUp({ fullName, email, password }) {
    if (!fullName?.trim() || !email?.trim() || !password) {
      throw new Error('Please fill out all required fields.')
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new Error('Please enter a valid email address.')
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.')
    }
    if (!hasSupabaseConfig || !supabase) {
      throw new Error('Supabase is not configured.')
    }

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    })

    if (error) throw new Error(friendlyAuthError(error))
    if (!data.user) throw new Error('Account could not be created.')

    if (!data.session) {
      const temporaryProfile = normalizeProfile(data.user, {
        full_name: fullName.trim(),
        email: data.user.email,
      })
      const userRecord = {
        id: data.user.id,
        email: data.user.email,
        fullName: fullName.trim(),
        profile: temporaryProfile,
        needsEmailConfirmation: true,
      }
      writeCurrentUser(userRecord)
      return userRecord
    }

    const profile = await ensureProfile(data.user, fullName.trim())
    const userRecord = {
      id: data.user.id,
      email: data.user.email,
      fullName: profile.fullName,
      profile,
    }
    writeCurrentUser(userRecord)

    return {
      ...userRecord,
      needsEmailConfirmation: !data.session,
    }
  },

  async login({ email, password }) {
    if (!email?.trim() || !password) {
      throw new Error('Email and password are required.')
    }
    if (!hasSupabaseConfig || !supabase) {
      throw new Error('Supabase is not configured.')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error) throw new Error(friendlyAuthError(error))

    const profile = await ensureProfile(data.user, data.user.user_metadata?.full_name)
    const userRecord = {
      id: data.user.id,
      email: data.user.email,
      fullName: profile.fullName,
      profile,
    }
    writeCurrentUser(userRecord)
    return userRecord
  },

  async resetPassword(email) {
    if (!email?.trim()) {
      throw new Error('Please enter your email address.')
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) throw new Error(friendlyAuthError(error))
    return { message: 'If this email is registered, a password reset link has been sent.' }
  },

  async logout() {
    if (supabase) await supabase.auth.signOut()
    writeCurrentUser(null)
    localStorage.removeItem(PROFILE_KEY)
    localStorage.removeItem('safetag-location-history')
    return true
  },

  async deleteUser() {
    const currentUser = readCurrentUser()
    if (!supabase || !currentUser) {
      throw new Error('No user is currently logged in.')
    }

    const { error } = await supabase.rpc('delete_current_user')
    if (error) throw new Error(error.message)

    await supabase.auth.signOut()
    writeCurrentUser(null)
    localStorage.removeItem(PROFILE_KEY)
    localStorage.removeItem('safetag-location-history')
    return true
  },

  getCurrentUser() {
    return readCurrentUser()
  },

  getUserProfile() {
    const currentUser = readCurrentUser()
    if (!currentUser) return null

    const profile = readStoredProfile()
    return profile.id === currentUser.id
      ? profile
      : normalizeProfile(currentUser, {})
  },

  async getCloudProfile() {
    const currentUser = readCurrentUser()
    if (!supabase || !currentUser) return null

    const { data: sessionData } = await supabase.auth.getSession()
    if (!sessionData.session) return this.getUserProfile()

    const profile = await ensureProfile(sessionData.session.user, currentUser.fullName)
    writeCurrentUser({ ...currentUser, profile })
    return profile
  },

  async saveProfile(profile) {
    const currentUser = readCurrentUser()
    if (!supabase || !currentUser) {
      throw new Error('You must be logged in to save this profile.')
    }

    const row = {
      id: currentUser.id,
      full_name: profile.fullName,
      email: profile.email || currentUser.email,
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

    const normalized = normalizeProfile(
      { id: currentUser.id, email: currentUser.email },
      data,
    )

    localStorage.setItem(PROFILE_KEY, JSON.stringify(normalized))
    writeCurrentUser({ ...currentUser, profile: normalized, fullName: normalized.fullName })

    const { error: publicError } = await supabase.from('public_profiles').upsert({
      public_id: normalized.publicId,
      profile_id: currentUser.id,
      full_name: normalized.fullName,
      phone: normalized.sharePhone ? normalized.phone : null,
      email: normalized.shareEmail ? normalized.email : null,
      description: normalized.description,
      return_instructions: normalized.returnInstructions,
      public_profile_enabled: normalized.publicProfileEnabled,
      device_name: normalized.deviceName,
      share_phone: normalized.sharePhone,
      share_instagram: normalized.shareInstagram,
      share_facebook: normalized.shareFacebook,
      share_tiktok: normalized.shareTikTok,
      social_links: normalized.socialLinks,
      family_contacts: normalized.shareEmergencyContacts ? normalized.familyContacts : [],
      updated_at: new Date().toISOString(),
    }, { onConflict: 'public_id' })

    if (publicError) throw publicError
    return normalized
  },

  async restoreSession() {
    if (!hasSupabaseConfig || !supabase) return null

    const { data, error } = await supabase.auth.getSession()
    if (error) throw error

    const user = data.session?.user
    if (!user) {
      writeCurrentUser(null)
      localStorage.removeItem(PROFILE_KEY)
      return null
    }

    const profile = await ensureProfile(user, user.user_metadata?.full_name)
    const userRecord = {
      id: user.id,
      email: user.email,
      fullName: profile.fullName,
      profile,
    }
    writeCurrentUser(userRecord)
    return userRecord
  },
}