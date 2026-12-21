export function isRegisteredStudent(student) {
  const fees = Number(student.fees) || 0;
  const status = String(student.registration_status || '').trim().toLowerCase();
  return status ? status === 'registered' && fees <= 0 : fees <= 0;
}
