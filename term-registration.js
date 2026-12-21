export function getTermRegistration(student, term) {
  const registrations = student && student.profile_info && student.profile_info.term_registrations;
  return registrations && registrations[term] ? registrations[term] : null;
}

export function updateTermRegistration(profileInfo, term, status) {
  const info = profileInfo && typeof profileInfo === 'object' && !Array.isArray(profileInfo)
    ? profileInfo
    : {};
  const registrations = info.term_registrations && typeof info.term_registrations === 'object'
    ? info.term_registrations
    : {};
  return {
    ...info,
    term_registrations: {
      ...registrations,
      [term]: { status, updated_at: new Date().toISOString() }
    }
  };
}
