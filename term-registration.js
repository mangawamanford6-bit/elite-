export const MIN_TERM_SUBJECTS = 6;

export function getTermRegistration(student, term) {
  const registrations = student && student.profile_info && student.profile_info.term_registrations;
  return registrations && registrations[term] ? registrations[term] : null;
}

export function updateTermRegistration(profileInfo, term, status, subjects) {
  const info = profileInfo && typeof profileInfo === 'object' && !Array.isArray(profileInfo)
    ? profileInfo
    : {};
  const registrations = info.term_registrations && typeof info.term_registrations === 'object'
    ? info.term_registrations
    : {};
  const previousRegistration = registrations[term] || {};
  const registration = {
    ...previousRegistration,
    status,
    updated_at: new Date().toISOString()
  };
  if (Array.isArray(subjects)) registration.subjects = subjects.slice();
  return {
    ...info,
    term_registrations: {
      ...registrations,
      [term]: registration
    }
  };
}
