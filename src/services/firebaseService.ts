import { db, auth } from '../config/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import {
  Student,
  Teacher,
  Guardian,
  AttendanceRecord,
  GradeRecord,
  Invoice,
  Announcement,
  AuditLog,
  ScheduleItem,
  UserRole,
  User,
} from '../types/siakad';

export const FirestoreCollections = {
  USERS: 'users',
  STUDENTS: 'students',
  TEACHERS: 'teachers',
  GUARDIANS: 'guardians',
  SCHEDULES: 'schedules',
  ATTENDANCE: 'attendance',
  GRADES: 'grades',
  INVOICES: 'invoices',
  ANNOUNCEMENTS: 'announcements',
  AUDIT_LOGS: 'audit_logs',
};

/**
 * Validate email format (requires valid email, ideally Gmail as stated in prompt)
 */
export function validateEmailFormat(email: string): boolean {
  const norm = normalizeEmail(email);
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(norm);
}

/**
 * Known system administrator emails that are always authorized
 */
export const AUTHORIZED_ADMIN_EMAILS = [
  'kmilsempurna@gmail.com',
  'admin.siakad@gmail.com',
  'admin@gmail.com',
  'admin@siakad.sch.id',
];

export function isAuthorizedAdminEmail(email: string): boolean {
  const norm = normalizeEmail(email);
  return AUTHORIZED_ADMIN_EMAILS.includes(norm);
}

/**
 * Check if a user/email/phone is already registered in SIAKAD (Firestore & Authorized admins).
 * This prevents unauthorized accounts or providers from being created in Firebase during login.
 */
export async function checkUserAuthorizedInSiakad(
  uid?: string,
  email?: string | null,
  phone?: string | null
): Promise<{ authorized: boolean; role?: UserRole; name?: string }> {
  const normEmail = email ? normalizeEmail(email) : '';
  const cleanPhone = phone ? phone.trim() : '';

  // 1. Check authorized admin emails
  if (isAuthorizedAdminEmail(normEmail)) {
    return {
      authorized: true,
      role: 'ADMIN',
      name: normEmail === 'kmilsempurna@gmail.com' ? 'Kamil Sempurna (Administrator)' : 'Administrator SIAKAD',
    };
  }

  // 2. Check in 'users' collection by UID
  if (uid) {
    try {
      const docSnap = await getDoc(doc(db, FirestoreCollections.USERS, uid));
      if (docSnap.exists()) {
        const data = docSnap.data() as User;
        if (data.role) return { authorized: true, role: data.role, name: data.name };
      }
    } catch (e) {
      // ignore
    }
  }

  // 3. Check in 'users' collection by email
  if (normEmail) {
    try {
      const qUsers = query(collection(db, FirestoreCollections.USERS), where('email', '==', normEmail));
      const snapUsers = await getDocs(qUsers);
      if (!snapUsers.empty) {
        const data = snapUsers.docs[0].data() as User;
        if (data.role) return { authorized: true, role: data.role, name: data.name };
      }
    } catch (e) {
      // ignore
    }

    // 4. Check in 'teachers' collection
    try {
      const qTch = query(collection(db, FirestoreCollections.TEACHERS), where('email', '==', normEmail));
      const snapTch = await getDocs(qTch);
      if (!snapTch.empty) {
        const data = snapTch.docs[0].data() as Teacher;
        return { authorized: true, role: 'GURU', name: data.name };
      }
    } catch (e) {
      // ignore
    }

    // 5. Check in 'students' collection
    try {
      const qStd = query(collection(db, FirestoreCollections.STUDENTS), where('email', '==', normEmail));
      const snapStd = await getDocs(qStd);
      if (!snapStd.empty) {
        const data = snapStd.docs[0].data() as Student;
        return { authorized: true, role: 'SISWA', name: data.name };
      }
    } catch (e) {
      // ignore
    }

    // 6. Check in 'guardians' collection
    try {
      const qGdn = query(collection(db, FirestoreCollections.GUARDIANS), where('email', '==', normEmail));
      const snapGdn = await getDocs(qGdn);
      if (!snapGdn.empty) {
        const data = snapGdn.docs[0].data() as Guardian;
        return { authorized: true, role: 'WALI', name: data.name };
      }
    } catch (e) {
      // ignore
    }
  }

  // 7. Check by phone if provided across all collections
  if (cleanPhone) {
    try {
      // a. Check in users
      const qPhone = query(collection(db, FirestoreCollections.USERS), where('phone', '==', cleanPhone));
      const snapPhone = await getDocs(qPhone);
      if (!snapPhone.empty) {
        const data = snapPhone.docs[0].data() as User;
        if (data.role) return { authorized: true, role: data.role, name: data.name };
      }

      // b. Check in teachers
      const qTchPhone = query(collection(db, FirestoreCollections.TEACHERS), where('phone', '==', cleanPhone));
      const snapTchPhone = await getDocs(qTchPhone);
      if (!snapTchPhone.empty) {
        const data = snapTchPhone.docs[0].data() as Teacher;
        return { authorized: true, role: 'GURU', name: data.name };
      }

      // c. Check in guardians
      const qGdnPhone = query(collection(db, FirestoreCollections.GUARDIANS), where('phone', '==', cleanPhone));
      const snapGdnPhone = await getDocs(qGdnPhone);
      if (!snapGdnPhone.empty) {
        const data = snapGdnPhone.docs[0].data() as Guardian;
        return { authorized: true, role: 'WALI', name: data.name };
      }

      // d. Check in students
      const qStdPhone = query(collection(db, FirestoreCollections.STUDENTS), where('phone', '==', cleanPhone));
      const snapStdPhone = await getDocs(qStdPhone);
      if (!snapStdPhone.empty) {
        const data = snapStdPhone.docs[0].data() as Student;
        return { authorized: true, role: 'SISWA', name: data.name };
      }
    } catch (e) {
      // ignore
    }
  }

  return { authorized: false };
}

/**
 * Check if an email is already registered across Firestore collections (users, students, guardians, teachers)
 * Ketentuan 13: Validasi Email dan Pencegahan Akun Ganda
 */
export async function checkEmailAlreadyRegistered(email: string): Promise<{ exists: boolean; role?: UserRole; name?: string }> {
  const norm = normalizeEmail(email);

  if (isAuthorizedAdminEmail(norm)) {
    return {
      exists: true,
      role: 'ADMIN',
      name: norm === 'kmilsempurna@gmail.com' ? 'Kamil Sempurna (Administrator)' : 'Administrator SIAKAD',
    };
  }

  try {
    // 1. Check in 'users' collection
    const qUsers = query(collection(db, FirestoreCollections.USERS), where('email', '==', norm));
    const snapUsers = await getDocs(qUsers);
    if (!snapUsers.empty) {
      const data = snapUsers.docs[0].data() as User;
      return { exists: true, role: data.role, name: data.name };
    }

    // 2. Check in 'students' collection
    const qStudents = query(collection(db, FirestoreCollections.STUDENTS), where('email', '==', norm));
    const snapStudents = await getDocs(qStudents);
    if (!snapStudents.empty) {
      const data = snapStudents.docs[0].data() as Student;
      return { exists: true, role: 'SISWA', name: data.name };
    }

    // 3. Check in 'guardians' collection
    const qGuardians = query(collection(db, FirestoreCollections.GUARDIANS), where('email', '==', norm));
    const snapGuardians = await getDocs(qGuardians);
    if (!snapGuardians.empty) {
      const data = snapGuardians.docs[0].data() as Guardian;
      return { exists: true, role: 'WALI', name: data.name };
    }

    // 4. Check in 'teachers' collection
    const qTeachers = query(collection(db, FirestoreCollections.TEACHERS), where('email', '==', norm));
    const snapTeachers = await getDocs(qTeachers);
    if (!snapTeachers.empty) {
      const data = snapTeachers.docs[0].data() as Teacher;
      return { exists: true, role: 'GURU', name: data.name };
    }

    return { exists: false };
  } catch (err) {
    console.warn('Firestore email check warning:', err);
    return { exists: false };
  }
}

/**
 * Register a user account in Firebase Authentication with strict email normalization
 */
export async function createFirebaseAuthUser(email: string, pass: string): Promise<string> {
  const norm = normalizeEmail(email);
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, norm, pass);
    return userCredential.user.uid;
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
      throw new Error(`Email ${norm} sudah terdaftar di Firebase Authentication.`);
    } else if (err.code === 'auth/weak-password') {
      throw new Error('Password terlalu lemah (minimal 6 karakter).');
    } else if (err.code === 'auth/invalid-email') {
      throw new Error(`Format email ${norm} tidak valid.`);
    }
    throw new Error(err.message || `Gagal mendaftarkan akun ${norm}`);
  }
}

/**
 * Save user profile document to Firestore 'users' collection
 */
export async function saveUserProfileToFirestore(user: User): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.USERS, user.id);
    await setDoc(docRef, { ...user, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (users):', err);
  }
}

/**
 * Check if a guardian is already linked to another student.
 * Requirement 7: Satu akun wali murid hanya dapat memantau satu akun peserta didik.
 */
export function checkGuardianHasStudent(
  guardianEmail: string,
  existingStudents: Student[],
  currentStudentId?: string
): boolean {
  const existing = existingStudents.find(
    (s) =>
      s.guardianEmail?.toLowerCase().trim() === guardianEmail.toLowerCase().trim() &&
      s.id !== currentStudentId
  );
  return !!existing;
}

/**
 * Save or sync a student document to Firestore
 */
export async function saveStudentToFirestore(student: Student): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.STUDENTS, student.id);
    await setDoc(docRef, { ...student, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (students):', err);
  }
}

/**
 * Delete a student from Firestore
 */
export async function deleteStudentFromFirestore(studentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, FirestoreCollections.STUDENTS, studentId));
  } catch (err) {
    console.warn('Firestore delete warning (students):', err);
  }
}

/**
 * Save a guardian document to Firestore
 */
export async function saveGuardianToFirestore(guardian: Guardian): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.GUARDIANS, guardian.id);
    await setDoc(docRef, { ...guardian, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (guardians):', err);
  }
}

/**
 * Save a teacher document to Firestore
 */
export async function saveTeacherToFirestore(teacher: Teacher): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.TEACHERS, teacher.id);
    await setDoc(docRef, { ...teacher, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (teachers):', err);
  }
}

/**
 * Delete teacher from Firestore
 */
export async function deleteTeacherFromFirestore(teacherId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, FirestoreCollections.TEACHERS, teacherId));
  } catch (err) {
    console.warn('Firestore delete warning (teachers):', err);
  }
}

// ==========================================
// SCHEDULE MANAGEMENT (JADWAL KHUSUS ADMIN)
// ==========================================

/**
 * Helper to convert "HH:MM" to minutes for overlap checking
 */
function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Check schedule conflict for time, teacher, class, and room.
 * Returns error string if conflict detected, or null if schedule is safe.
 */
export function checkScheduleConflict(
  item: Omit<ScheduleItem, 'id'> & { id?: string },
  allSchedules: ScheduleItem[]
): string | null {
  const newStart = timeToMinutes(item.startTime);
  const newEnd = timeToMinutes(item.endTime);

  if (newStart >= newEnd) {
    return 'Jam selesai harus lebih akhir dari jam mulai.';
  }

  for (const s of allSchedules) {
    // Skip if checking against itself during edit
    if (item.id && s.id === item.id) continue;

    // Only compare schedules on the same day
    if (s.day !== item.day) continue;

    const existStart = timeToMinutes(s.startTime);
    const existEnd = timeToMinutes(s.endTime);

    // Overlap condition: (StartA < EndB) and (EndA > StartB)
    const isOverlapping = newStart < existEnd && newEnd > existStart;

    if (isOverlapping) {
      // 1. Class conflict: Same class cannot have 2 subjects at the same time
      if (s.classId === item.classId) {
        return `Benturan Jadwal: Kelas ${item.className} sudah memiliki jadwal mata pelajaran "${s.subjectName}" pada hari ${item.day} jam ${s.startTime} - ${s.endTime}.`;
      }

      // 2. Teacher conflict: Same teacher cannot teach 2 classes at the same time
      if (
        item.teacherName &&
        s.teacherName &&
        item.teacherName.toLowerCase().trim() === s.teacherName.toLowerCase().trim()
      ) {
        return `Benturan Guru: Guru ${item.teacherName} sudah memiliki jadwal mengajar di ${s.className} pada hari ${item.day} jam ${s.startTime} - ${s.endTime}.`;
      }

      // 3. Room conflict: Same room cannot be used by 2 classes at the same time
      if (
        item.room &&
        s.room &&
        item.room.toLowerCase().trim() === s.room.toLowerCase().trim()
      ) {
        return `Benturan Ruangan: Ruang ${item.room} sedang dipakai oleh ${s.className} (${s.subjectName}) pada jam ${s.startTime} - ${s.endTime}.`;
      }
    }
  }

  return null; // Valid & no conflict!
}

/**
 * Save schedule item to Firestore
 */
export async function saveScheduleToFirestore(schedule: ScheduleItem): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.SCHEDULES, schedule.id);
    await setDoc(docRef, { ...schedule, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (schedules):', err);
  }
}

/**
 * Delete schedule item from Firestore
 */
export async function deleteScheduleFromFirestore(scheduleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, FirestoreCollections.SCHEDULES, scheduleId));
  } catch (err) {
    console.warn('Firestore delete warning (schedules):', err);
  }
}

/**
 * Save an attendance record to Firestore
 */
export async function saveAttendanceToFirestore(record: AttendanceRecord): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.ATTENDANCE, record.id);
    await setDoc(docRef, { ...record, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (attendance):', err);
  }
}

/**
 * Save or update grade in Firestore
 */
export async function saveGradeToFirestore(grade: GradeRecord): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.GRADES, grade.id);
    await setDoc(docRef, { ...grade, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (grades):', err);
  }
}

/**
 * Save invoice to Firestore
 */
export async function saveInvoiceToFirestore(invoice: Invoice): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.INVOICES, invoice.id);
    await setDoc(docRef, { ...invoice, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (invoices):', err);
  }
}

/**
 * Save announcement to Firestore
 */
export async function saveAnnouncementToFirestore(announcement: Announcement): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.ANNOUNCEMENTS, announcement.id);
    await setDoc(docRef, { ...announcement, createdAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore sync warning (announcements):', err);
  }
}

/**
 * Record an audit log entry in Firestore
 */
export async function logAuditToFirestore(log: AuditLog): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.AUDIT_LOGS, log.id);
    await setDoc(docRef, { ...log, serverTimestamp: new Date().toISOString() });
  } catch (err) {
    console.warn('Firestore sync warning (audit_logs):', err);
  }
}

/**
 * Normalize email address
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Firebase Authentication sign-in helper with email & password
 */
export async function loginWithFirebaseAuth(email: string, pass: string): Promise<FirebaseUser> {
  const normalized = normalizeEmail(email);
  const credential = await signInWithEmailAndPassword(auth, normalized, pass);
  return credential.user;
}

/**
 * Firebase Authentication sign-in helper with Google
 */
export async function loginWithGoogleAuth(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

/**
 * Firebase Authentication phone login helper: send verification OTP
 */
export async function sendPhoneOtp(
  phoneNumber: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
  return confirmationResult;
}

/**
 * Firebase Authentication phone login helper: verify OTP code
 */
export async function verifyPhoneOtp(
  confirmationResult: ConfirmationResult,
  verificationCode: string
): Promise<FirebaseUser> {
  const result = await confirmationResult.confirm(verificationCode);
  return result.user;
}

/**
 * Fetch user profile and role from Firestore by UID, email, or phone
 */
export async function getUserProfileFromFirestore(
  uid: string,
  email?: string,
  phone?: string
): Promise<User | null> {
  try {
    // 1. Check in 'users' collection by document ID (UID)
    const docRef = doc(db, FirestoreCollections.USERS, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as User;
    }

    // 2. Query 'users' collection by email if provided
    if (email) {
      const normEmail = normalizeEmail(email);
      const q = query(
        collection(db, FirestoreCollections.USERS),
        where('email', '==', normEmail)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        return snapshot.docs[0].data() as User;
      }
    }

    // 3. Query 'users' collection by phone if provided
    if (phone) {
      const qPhone = query(
        collection(db, FirestoreCollections.USERS),
        where('phone', '==', phone.trim())
      );
      const snapshot = await getDocs(qPhone);
      if (!snapshot.empty) {
        return snapshot.docs[0].data() as User;
      }
    }

    return null;
  } catch (err) {
    console.warn('Error reading user profile from Firestore:', err);
    return null;
  }
}

/**
 * Firebase Authentication sign-out helper
 */
export async function logoutFirebaseAuth(): Promise<void> {
  await signOut(auth);
}

/**
 * Send password reset email
 */
export async function sendResetPassword(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  await sendPasswordResetEmail(auth, normalized);
}

/**
 * Generic reader to fetch all documents from a Firestore collection
 * Ketentuan 10 & 15: Pembacaan ulang data yang sudah disimpan setelah halaman dimuat kembali
 */
export async function fetchCollectionFromFirestore<T>(collectionName: string): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const snap = await getDocs(colRef);
    if (snap.empty) return [];
    return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as T));
  } catch (err) {
    console.warn(`Firestore read notice (${collectionName}):`, err);
    return [];
  }
}

/**
 * Delete a user profile from Firestore 'users' collection
 */
export async function deleteUserProfileFromFirestore(userId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, FirestoreCollections.USERS, userId));
  } catch (err) {
    console.warn('Firestore delete warning (users):', err);
  }
}

/**
 * Delete a guardian document from Firestore 'guardians' collection
 */
export async function deleteGuardianFromFirestore(guardianId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, FirestoreCollections.GUARDIANS, guardianId));
  } catch (err) {
    console.warn('Firestore delete warning (guardians):', err);
  }
}

/**
 * Update user document in Firestore 'users' collection
 */
export async function updateUserProfileInFirestore(userId: string, data: Partial<User>): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.USERS, userId);
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore update warning (users):', err);
  }
}

/**
 * Update teacher document in Firestore 'teachers' collection
 */
export async function updateTeacherInFirestore(teacherId: string, data: Partial<Teacher>): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.TEACHERS, teacherId);
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore update warning (teachers):', err);
  }
}

/**
 * Update student document in Firestore 'students' collection
 */
export async function updateStudentInFirestore(studentId: string, data: Partial<Student>): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.STUDENTS, studentId);
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore update warning (students):', err);
  }
}

/**
 * Update guardian document in Firestore 'guardians' collection
 */
export async function updateGuardianInFirestore(guardianId: string, data: Partial<Guardian>): Promise<void> {
  try {
    const docRef = doc(db, FirestoreCollections.GUARDIANS, guardianId);
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn('Firestore update warning (guardians):', err);
  }
}

/**
 * Real-time listener for Firestore collection changes (Ketentuan 4 & 5)
 */
export function subscribeToFirestoreCollection<T>(
  collectionName: string,
  onUpdate: (items: T[]) => void,
  onError?: (error: any) => void
): () => void {
  try {
    const colRef = collection(db, collectionName);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as T));
        onUpdate(items);
      },
      (error) => {
        console.warn(`Firestore onSnapshot warning (${collectionName}):`, error);
        if (onError) onError(error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn(`Firestore subscribe error (${collectionName}):`, err);
    return () => {};
  }
}


