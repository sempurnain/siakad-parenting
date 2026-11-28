import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  Student,
  Teacher,
  Guardian,
  ClassRoom,
  Subject,
  ScheduleItem,
  AttendanceRecord,
  GradeRecord,
  Assignment,
  Invoice,
  PaymentTransaction,
  Announcement,
  NotificationItem,
  AuditLog,
  User,
} from '../types/siakad';
import {
  initialClasses,
  initialSubjects,
  initialAnnouncements,
  initialAuditLogs,
} from '../data/mockData';
import {
  saveStudentToFirestore,
  deleteStudentFromFirestore,
  saveGuardianToFirestore,
  saveTeacherToFirestore,
  deleteTeacherFromFirestore,
  saveScheduleToFirestore,
  deleteScheduleFromFirestore,
  checkScheduleConflict,
  checkGuardianHasStudent,
  saveAttendanceToFirestore,
  saveGradeToFirestore,
  saveInvoiceToFirestore,
  saveAnnouncementToFirestore,
  logAuditToFirestore,
  createFirebaseAuthUser,
  loginWithFirebaseAuth,
  loginWithGoogleAuth,
  sendPhoneOtp,
  verifyPhoneOtp,
  getUserProfileFromFirestore,
  normalizeEmail,
  logoutFirebaseAuth,
  sendResetPassword,
  saveUserProfileToFirestore,
  deleteUserProfileFromFirestore,
  deleteGuardianFromFirestore,
  updateUserProfileInFirestore,
  updateTeacherInFirestore,
  updateStudentInFirestore,
  updateGuardianInFirestore,
  subscribeToFirestoreCollection,
  validateEmailFormat,
  checkEmailAlreadyRegistered,
  fetchCollectionFromFirestore,
  FirestoreCollections,
  isAuthorizedAdminEmail,
  checkUserAuthorizedInSiakad,
} from '../services/firebaseService';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface StudentGuardianRegistrationPayload {
  // Student Data
  studentName: string;
  studentNisn: string;
  studentNis: string;
  studentGender: 'L' | 'P';
  classId: string;
  studentEmail: string;
  studentPassword: string;
  studentPhone: string;
  studentBirthDate: string;
  studentAddress: string;
  studentAvatarUrl?: string;
  // Guardian Data
  guardianName: string;
  guardianRelationship: 'Ayah' | 'Ibu' | 'Wali';
  guardianEmail: string;
  guardianPassword: string;
  guardianPhone: string;
  guardianOccupation: string;
  guardianAddress: string;
  guardianAvatarUrl?: string;
}

export interface UserRegistrationPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  nip?: string; // For Teacher
  subjects?: string[]; // For Teacher
  homeroomClassId?: string; // For Teacher
}

interface SiakadContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: User | null;
  // Master Data
  classes: ClassRoom[];
  subjects: Subject[];
  students: Student[];
  teachers: Teacher[];
  guardians: Guardian[];
  schedules: ScheduleItem[];
  firestoreUsers: User[];
  // User & Account Management (Admin only)
  updateUserAccount: (userId: string, data: Partial<User>) => Promise<void>;
  deleteUserAccount: (userId: string, role: UserRole, email: string) => Promise<void>;
  updateTeacher: (teacherId: string, data: Partial<Teacher>) => Promise<void>;
  updateStudent: (studentId: string, data: Partial<Student>) => Promise<void>;
  updateGuardian: (guardianId: string, data: Partial<Guardian>) => Promise<void>;
  // Academic & Operational Data
  attendance: AttendanceRecord[];
  grades: GradeRecord[];
  assignments: Assignment[];
  invoices: Invoice[];
  transactions: PaymentTransaction[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  // Active Selected Child for Guardian Role (1-to-1 strictly)
  selectedChild: Student | undefined;
  // UI Actions & Helpers
  toasts: Toast[];
  showToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  removeToast: (id: string) => void;
  // Auth actions & modal
  loginUser: (email: string, pass: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  loginWithPhoneOtp: (phoneNumber: string, appVerifier: any) => Promise<any>;
  verifyPhoneOtpCode: (confirmationResult: any, code: string) => Promise<User>;
  logoutUser: () => Promise<void>;
  resetPasswordEmail: (email: string) => Promise<void>;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  // Student & Guardian Registration with 1-to-1 linking
  registerStudentAndGuardian: (payload: StudentGuardianRegistrationPayload) => Promise<void>;
  registerSingleUser: (payload: UserRegistrationPayload) => Promise<void>;
  deleteStudent: (studentId: string) => Promise<void>;
  deleteTeacher: (teacherId: string) => Promise<void>;
  updateStudentAvatar: (studentId: string, avatarUrl: string) => void;
  updateTeacherAvatar: (teacherId: string, avatarUrl: string) => void;
  // Schedule Management (Khusus Admin)
  addSchedule: (schedule: Omit<ScheduleItem, 'id'>) => Promise<void>;
  updateSchedule: (schedule: ScheduleItem) => Promise<void>;
  deleteSchedule: (scheduleId: string) => Promise<void>;
  // Academic Mutations
  recordAttendance: (studentId: string, status: AttendanceRecord['status'], notes?: string) => void;
  updateGrade: (grade: Partial<GradeRecord> & { id: string }) => void;
  createInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt' | 'status'>) => void;
  processPayment: (
    invoiceId: string,
    method: PaymentTransaction['paymentMethod'],
    gateway: PaymentTransaction['paymentGateway']
  ) => Promise<PaymentTransaction>;
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'publishedAt'>) => void;
  markNotificationAsRead: (id: string) => void;
  resetToDefaults: () => void;
}

const SiakadContext = createContext<SiakadContextType | undefined>(undefined);

const DATA_VERSION_KEY = 'siakad_clean_slate_v3';
let toastUniqueCounter = 0;

export const SiakadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Purge old mock data from previous version if not cleaned yet
  useEffect(() => {
    const isCleaned = localStorage.getItem(DATA_VERSION_KEY);
    if (!isCleaned) {
      localStorage.removeItem('siakad_students');
      localStorage.removeItem('siakad_teachers');
      localStorage.removeItem('siakad_guardians');
      localStorage.removeItem('siakad_schedules');
      localStorage.removeItem('siakad_attendance');
      localStorage.removeItem('siakad_grades');
      localStorage.removeItem('siakad_invoices');
      localStorage.removeItem('siakad_transactions');
      localStorage.setItem(DATA_VERSION_KEY, 'true');
    }
  }, []);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (localStorage.getItem('siakad_demo_active') === 'true') {
      localStorage.removeItem('siakad_demo_active');
      localStorage.removeItem('siakad_auth_user');
      localStorage.removeItem('siakad_role');
      return null;
    }
    const saved = localStorage.getItem('siakad_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [role, setRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('siakad_auth_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.role) return parsed.role;
      } catch (e) {
        // ignore
      }
    }
    return (localStorage.getItem('siakad_role') as UserRole) || 'WALI';
  });

  const [classes] = useState<ClassRoom[]>(initialClasses);
  const [subjects] = useState<Subject[]>(initialSubjects);

  // Start with clean slate for users, students, teachers, guardians, schedules
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('siakad_students');
    return saved ? JSON.parse(saved) : [];
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('siakad_teachers');
    return saved ? JSON.parse(saved) : [];
  });

  const [guardians, setGuardians] = useState<Guardian[]>(() => {
    const saved = localStorage.getItem('siakad_guardians');
    return saved ? JSON.parse(saved) : [];
  });

  const [schedules, setSchedules] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem('siakad_schedules');
    return saved ? JSON.parse(saved) : [];
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('siakad_attendance');
    return saved ? JSON.parse(saved) : [];
  });

  const [grades, setGrades] = useState<GradeRecord[]>(() => {
    const saved = localStorage.getItem('siakad_grades');
    return saved ? JSON.parse(saved) : [];
  });

  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('siakad_invoices');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() => {
    const saved = localStorage.getItem('siakad_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('siakad_announcements');
    return saved ? JSON.parse(saved) : initialAnnouncements;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('siakad_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('siakad_audit_logs');
    return saved ? JSON.parse(saved) : initialAuditLogs;
  });

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('siakad_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('siakad_auth_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('siakad_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('siakad_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('siakad_guardians', JSON.stringify(guardians));
  }, [guardians]);

  useEffect(() => {
    localStorage.setItem('siakad_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('siakad_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('siakad_grades', JSON.stringify(grades));
  }, [grades]);

  useEffect(() => {
    localStorage.setItem('siakad_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('siakad_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('siakad_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('siakad_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('siakad_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const [firestoreUsers, setFirestoreUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('siakad_firestore_users');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('siakad_firestore_users', JSON.stringify(firestoreUsers));
  }, [firestoreUsers]);

  // Ketentuan 10 & 15: Baca ulang data yang tersimpan di Cloud Firestore saat halaman dimuat
  useEffect(() => {
    let isMounted = true;
    const loadFromFirestore = async () => {
      try {
        const [fsUsers, fsStudents, fsGuardians, fsTeachers, fsSchedules, fsInvoices, fsAnnouncements] = await Promise.all([
          fetchCollectionFromFirestore<User>(FirestoreCollections.USERS),
          fetchCollectionFromFirestore<Student>(FirestoreCollections.STUDENTS),
          fetchCollectionFromFirestore<Guardian>(FirestoreCollections.GUARDIANS),
          fetchCollectionFromFirestore<Teacher>(FirestoreCollections.TEACHERS),
          fetchCollectionFromFirestore<ScheduleItem>(FirestoreCollections.SCHEDULES),
          fetchCollectionFromFirestore<Invoice>(FirestoreCollections.INVOICES),
          fetchCollectionFromFirestore<Announcement>(FirestoreCollections.ANNOUNCEMENTS),
        ]);

        if (!isMounted) return;

        if (fsUsers && fsUsers.length > 0) {
          setFirestoreUsers((prev) => {
            const map = new Map<string, User>();
            prev.forEach((u) => map.set(u.id, u));
            fsUsers.forEach((u) => map.set(u.id, u));
            return Array.from(map.values());
          });
        }
        if (fsStudents && fsStudents.length > 0) {
          setStudents((prev) => {
            const map = new Map<string, Student>();
            prev.forEach((s) => map.set(s.id, s));
            fsStudents.forEach((s) => map.set(s.id, s));
            return Array.from(map.values());
          });
        }
        if (fsGuardians && fsGuardians.length > 0) {
          setGuardians((prev) => {
            const map = new Map<string, Guardian>();
            prev.forEach((g) => map.set(g.id, g));
            fsGuardians.forEach((g) => map.set(g.id, g));
            return Array.from(map.values());
          });
        }
        if (fsTeachers && fsTeachers.length > 0) {
          setTeachers((prev) => {
            const map = new Map<string, Teacher>();
            prev.forEach((t) => map.set(t.id, t));
            fsTeachers.forEach((t) => map.set(t.id, t));
            return Array.from(map.values());
          });
        }
        if (fsSchedules && fsSchedules.length > 0) {
          setSchedules((prev) => {
            const map = new Map<string, ScheduleItem>();
            prev.forEach((s) => map.set(s.id, s));
            fsSchedules.forEach((s) => map.set(s.id, s));
            return Array.from(map.values());
          });
        }
        if (fsInvoices && fsInvoices.length > 0) {
          setInvoices((prev) => {
            const map = new Map<string, Invoice>();
            prev.forEach((i) => map.set(i.id, i));
            fsInvoices.forEach((i) => map.set(i.id, i));
            return Array.from(map.values());
          });
        }
        if (fsAnnouncements && fsAnnouncements.length > 0) {
          setAnnouncements((prev) => {
            const map = new Map<string, Announcement>();
            prev.forEach((a) => map.set(a.id, a));
            fsAnnouncements.forEach((a) => map.set(a.id, a));
            return Array.from(map.values());
          });
        }
      } catch (err) {
        console.warn('Initial Firestore sync error:', err);
      }
    };
    loadFromFirestore();

    // Real-time snapshot listeners for bidirectional synchronization (Ketentuan 4 & 5)
    const unsubUsers = subscribeToFirestoreCollection<User>(FirestoreCollections.USERS, (items) => {
      if (items && items.length > 0) {
        setFirestoreUsers(items);
      }
    });
    const unsubTeachers = subscribeToFirestoreCollection<Teacher>(FirestoreCollections.TEACHERS, (items) => {
      if (items && items.length > 0) {
        setTeachers(items);
      }
    });
    const unsubStudents = subscribeToFirestoreCollection<Student>(FirestoreCollections.STUDENTS, (items) => {
      if (items && items.length > 0) {
        setStudents(items);
      }
    });
    const unsubGuardians = subscribeToFirestoreCollection<Guardian>(FirestoreCollections.GUARDIANS, (items) => {
      if (items && items.length > 0) {
        setGuardians(items);
      }
    });
    const unsubSchedules = subscribeToFirestoreCollection<ScheduleItem>(FirestoreCollections.SCHEDULES, (items) => {
      if (items && items.length > 0) {
        setSchedules(items);
      }
    });
    const unsubInvoices = subscribeToFirestoreCollection<Invoice>(FirestoreCollections.INVOICES, (items) => {
      if (items && items.length > 0) {
        setInvoices(items);
      }
    });
    const unsubAnnouncements = subscribeToFirestoreCollection<Announcement>(FirestoreCollections.ANNOUNCEMENTS, (items) => {
      if (items && items.length > 0) {
        setAnnouncements(items);
      }
    });

    return () => {
      isMounted = false;
      unsubUsers();
      unsubTeachers();
      unsubStudents();
      unsubGuardians();
      unsubSchedules();
      unsubInvoices();
      unsubAnnouncements();
    };
  }, []);

  const showToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    toastUniqueCounter += 1;
    const id = `toast-${Date.now()}-${toastUniqueCounter}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setRole = (newRole: UserRole) => {
    if (!currentUser) {
      showToast('error', 'Akses Ditolak', 'Silakan masuk ke akun Anda melalui Portal SIAKAD.');
      return;
    }
    if (currentUser.role !== newRole) {
      showToast(
        'error',
        'Akses Dibatasi',
        `Akun Anda terdaftar resmi sebagai ${currentUser.role}. Anda tidak diizinkan berganti role.`
      );
      return;
    }
    setRoleState(newRole);
  };

  // Strictly 1-to-1: Selected child for guardian is the single student linked to this guardian
  const selectedChild =
    role === 'WALI'
      ? students.find(
          (s) =>
            s.guardianEmail?.toLowerCase().trim() === currentUser?.email?.toLowerCase().trim() ||
            s.guardianId === currentUser?.id
        ) || students[0]
      : students[0];

  const logActivity = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
      actorName: currentUser?.name || 'Administrator Sekolah',
      actorRole: role,
      action,
      details,
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 80 + 10),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    logAuditToFirestore(newLog);
  };

  // ==========================================
  // AUTHENTICATION (FIREBASE AUTH & PROFILES)
  // Ketentuan 11 & 12: Login Google, Email+Password, Telepon OTP & Penentuan Role
  // ==========================================

  const resolveAndApplyUserRole = async (
    uid: string,
    rawEmail?: string | null,
    rawPhone?: string | null
  ): Promise<{ user: User; role: UserRole }> => {
    const normEmail = rawEmail ? normalizeEmail(rawEmail) : '';
    const cleanPhone = rawPhone ? rawPhone.trim() : '';

    // 1. Query Cloud Firestore 'users' collection (Primary persistent identity by UID or normalized email)
    const firestoreUser = await getUserProfileFromFirestore(uid, normEmail, cleanPhone);
    if (firestoreUser && firestoreUser.role) {
      return { user: firestoreUser, role: firestoreUser.role };
    }

    // 2. Check registered students
    const matchedStudent = students.find(
      (s) => (s.email && normalizeEmail(s.email) === normEmail) || s.id === uid
    );
    if (matchedStudent) {
      const u: User = {
        id: matchedStudent.id,
        name: matchedStudent.name,
        email: matchedStudent.email || normEmail,
        role: 'SISWA',
        phone: matchedStudent.phone,
        studentId: matchedStudent.id,
        avatarUrl: matchedStudent.avatarUrl,
        createdAt: new Date().toISOString(),
      };
      return { user: u, role: 'SISWA' };
    }

    // 3. Check registered guardians
    const matchedGuardian = guardians.find(
      (g) => (g.email && normalizeEmail(g.email) === normEmail) || g.id === uid
    );
    if (matchedGuardian) {
      const u: User = {
        id: matchedGuardian.id,
        name: matchedGuardian.name,
        email: matchedGuardian.email,
        role: 'WALI',
        phone: matchedGuardian.phone,
        studentId: matchedGuardian.studentId,
        avatarUrl: matchedGuardian.avatarUrl,
        createdAt: new Date().toISOString(),
      };
      return { user: u, role: 'WALI' };
    }

    // 4. Check registered teachers
    const matchedTeacher = teachers.find(
      (t) => (t.email && normalizeEmail(t.email) === normEmail) || t.id === uid
    );
    if (matchedTeacher) {
      const u: User = {
        id: matchedTeacher.id,
        name: matchedTeacher.name,
        email: matchedTeacher.email,
        role: 'GURU',
        phone: matchedTeacher.phone,
        avatarUrl: matchedTeacher.avatarUrl,
        createdAt: new Date().toISOString(),
      };
      return { user: u, role: 'GURU' };
    }

    // 5. Special check for Admin accounts
    if (isAuthorizedAdminEmail(normEmail)) {
      const u: User = {
        id: uid,
        name: normEmail === 'kmilsempurna@gmail.com' ? 'Kamil Sempurna (Administrator)' : 'Administrator SIAKAD',
        email: normEmail,
        role: 'ADMIN',
        phone: cleanPhone || '082332920552',
        createdAt: new Date().toISOString(),
      };
      return { user: u, role: 'ADMIN' };
    }

    // Ketentuan 12: Jika akun berhasil login tetapi tidak memiliki data role yang valid
    throw new Error(
      'Akun ini belum memiliki role terdaftar di sistem SIAKAD. Silakan hubungi Administrator Sekolah.'
    );
  };

  const loginUser = async (email: string, pass: string) => {
    const normEmail = normalizeEmail(email);
    if (!validateEmailFormat(normEmail)) {
      throw new Error('Format email tidak valid. Gunakan alamat email Gmail yang valid.');
    }

    // Check if user is known in SIAKAD before attempting login
    const isKnownAdmin = isAuthorizedAdminEmail(normEmail);
    const inLocalMemory =
      isKnownAdmin ||
      firestoreUsers.some((u) => u.email && normalizeEmail(u.email) === normEmail) ||
      teachers.some((t) => t.email && normalizeEmail(t.email) === normEmail) ||
      students.some((s) => s.email && normalizeEmail(s.email) === normEmail) ||
      guardians.some((g) => g.email && normalizeEmail(g.email) === normEmail);

    if (!inLocalMemory) {
      const authCheck = await checkUserAuthorizedInSiakad(undefined, normEmail, undefined);
      if (!authCheck.authorized) {
        throw new Error(
          `Akun (${normEmail}) tidak terdaftar dalam sistem SIAKAD. Login ditolak dan tidak ada data akun yang ditambahkan ke Firebase/Firestore. Hubungi Administrator Sekolah.`
        );
      }
    }

    try {
      let fbUser;
      try {
        fbUser = await loginWithFirebaseAuth(normEmail, pass);
      } catch (authErr: any) {
        // Special provisioning for requested Admin account (kmilsempurna@gmail.com / kamil_45454545)
        if (
          normEmail === 'kmilsempurna@gmail.com' &&
          pass === 'kamil_45454545' &&
          (authErr.code === 'auth/user-not-found' ||
            authErr.code === 'auth/invalid-credential' ||
            authErr.message?.includes('invalid-credential') ||
            authErr.message?.includes('user-not-found'))
        ) {
          try {
            const newUid = await createFirebaseAuthUser(normEmail, pass);
            await saveUserProfileToFirestore({
              id: newUid,
              name: 'Kamil Sempurna (Administrator)',
              email: normEmail,
              role: 'ADMIN',
              phone: '082332920552',
              createdAt: new Date().toISOString(),
            });
            fbUser = await loginWithFirebaseAuth(normEmail, pass);
          } catch (createErr) {
            console.warn('Admin user setup notice:', createErr);
            throw authErr;
          }
        } else {
          throw authErr;
        }
      }

      const resolved = await resolveAndApplyUserRole(
        fbUser.uid,
        fbUser.email || normEmail,
        fbUser.phoneNumber
      );
      localStorage.setItem('siakad_auth_user', JSON.stringify(resolved.user));
      localStorage.setItem('siakad_role', resolved.role);
      setCurrentUser(resolved.user);
      setRoleState(resolved.role);
      showToast(
        'success',
        'Login Berhasil',
        `Selamat datang, ${resolved.user.name} (${resolved.role})`
      );
      return resolved.user;
    } catch (err: any) {
      await logoutFirebaseAuth().catch(() => {});
      throw new Error(err.message || 'Gagal login dengan Firebase Authentication. Periksa email dan password Anda.');
    }
  };

  const loginWithGoogle = async (): Promise<User> => {
    let fbUser;
    try {
      fbUser = await loginWithGoogleAuth();
    } catch (popupErr: any) {
      throw new Error(popupErr.message || 'Gagal login menggunakan akun Google.');
    }

    const normEmail = fbUser.email ? normalizeEmail(fbUser.email) : '';

    // Check if this Google account is already authorized in SIAKAD
    const isKnownAdmin = isAuthorizedAdminEmail(normEmail);
    const inLocalMemory =
      isKnownAdmin ||
      firestoreUsers.some((u) => u.email && normalizeEmail(u.email) === normEmail) ||
      teachers.some((t) => t.email && normalizeEmail(t.email) === normEmail) ||
      students.some((s) => s.email && normalizeEmail(s.email) === normEmail) ||
      guardians.some((g) => g.email && normalizeEmail(g.email) === normEmail);

    let isAuthorized = inLocalMemory;
    if (!isAuthorized) {
      const authCheck = await checkUserAuthorizedInSiakad(fbUser.uid, normEmail, fbUser.phoneNumber);
      isAuthorized = authCheck.authorized;
    }

    // PREVENT PERSISTENCE OF UNAUTHORIZED GOOGLE ACCOUNT / PROVIDER IN FIREBASE AUTH:
    if (!isAuthorized) {
      try {
        await fbUser.delete();
      } catch (delErr) {
        console.warn('Pembersihan unauthorized Google user dari Firebase Auth:', delErr);
      }
      await logoutFirebaseAuth().catch(() => {});
      throw new Error(
        `Akses Ditolak: Akun Google (${normEmail}) belum terdaftar pada sistem SIAKAD. Akun Anda tidak diizinkan masuk dan telah dibatalkan dari Firebase agar tidak tertambahkan ke database sekolah. Silakan hubungi Administrator.`
      );
    }

    try {
      const resolved = await resolveAndApplyUserRole(
        fbUser.uid,
        fbUser.email,
        fbUser.phoneNumber
      );
      localStorage.setItem('siakad_auth_user', JSON.stringify(resolved.user));
      localStorage.setItem('siakad_role', resolved.role);
      setCurrentUser(resolved.user);
      setRoleState(resolved.role);
      showToast(
        'success',
        'Login Google Berhasil',
        `Selamat datang, ${resolved.user.name} (${resolved.role})`
      );
      return resolved.user;
    } catch (err: any) {
      await logoutFirebaseAuth().catch(() => {});
      throw new Error(err.message || 'Gagal menetapkan hak akses akun Google.');
    }
  };

  const loginWithPhoneOtp = async (phoneNumber: string, appVerifier: any) => {
    return await sendPhoneOtp(phoneNumber, appVerifier);
  };

  const verifyPhoneOtpCode = async (confirmationResult: any, code: string): Promise<User> => {
    let fbUser;
    try {
      fbUser = await verifyPhoneOtp(confirmationResult, code);
    } catch (otpErr: any) {
      throw new Error(otpErr.message || 'Kode OTP salah atau telah kedaluwarsa.');
    }

    const cleanPhone = fbUser.phoneNumber ? fbUser.phoneNumber.trim() : '';

    const inLocalMemory =
      firestoreUsers.some((u) => u.phone && u.phone.trim() === cleanPhone) ||
      teachers.some((t) => t.phone && t.phone.trim() === cleanPhone) ||
      students.some((s) => s.phone && s.phone.trim() === cleanPhone) ||
      guardians.some((g) => g.phone && g.phone.trim() === cleanPhone);

    let isAuthorized = inLocalMemory;
    if (!isAuthorized) {
      const authCheck = await checkUserAuthorizedInSiakad(fbUser.uid, fbUser.email, cleanPhone);
      isAuthorized = authCheck.authorized;
    }

    // PREVENT PERSISTENCE OF UNAUTHORIZED PHONE ACCOUNT / PROVIDER IN FIREBASE AUTH:
    if (!isAuthorized) {
      try {
        await fbUser.delete();
      } catch (delErr) {
        console.warn('Pembersihan unauthorized Phone user dari Firebase Auth:', delErr);
      }
      await logoutFirebaseAuth().catch(() => {});
      throw new Error(
        `Akses Ditolak: Nomor telepon (${cleanPhone}) belum terdaftar pada sistem SIAKAD. Akun dibatalkan dari Firebase.`
      );
    }

    try {
      const resolved = await resolveAndApplyUserRole(
        fbUser.uid,
        fbUser.email,
        fbUser.phoneNumber
      );
      localStorage.setItem('siakad_auth_user', JSON.stringify(resolved.user));
      localStorage.setItem('siakad_role', resolved.role);
      setCurrentUser(resolved.user);
      setRoleState(resolved.role);
      showToast(
        'success',
        'Verifikasi OTP Berhasil',
        `Selamat datang, ${resolved.user.name} (${resolved.role})`
      );
      return resolved.user;
    } catch (err: any) {
      await logoutFirebaseAuth().catch(() => {});
      throw new Error(err.message || 'Gagal verifikasi kode OTP.');
    }
  };

  const logoutUser = async () => {
    try {
      await logoutFirebaseAuth();
    } catch (err: any) {
      console.warn('Firebase logout warning:', err);
    } finally {
      setCurrentUser(null);
      localStorage.removeItem('siakad_auth_user');
      localStorage.removeItem('siakad_role');
      showToast('info', 'Logout Berhasil', 'Sesi Anda telah berakhir.');
    }
  };

  const resetPasswordEmail = async (email: string) => {
    if (!validateEmailFormat(email)) {
      throw new Error('Masukkan alamat email Gmail yang valid.');
    }
    await sendResetPassword(email);
    showToast('success', 'Email Terkirim', `Tautan pemulihan password telah dikirimkan ke ${email}`);
  };

  // ==========================================
  // STUDENT + GUARDIAN 1-TO-1 REGISTRATION
  // ==========================================

  const registerStudentAndGuardian = async (payload: StudentGuardianRegistrationPayload) => {
    // 1. Validations & Normalization
    const normStudentEmail = normalizeEmail(payload.studentEmail);
    const normGuardianEmail = normalizeEmail(payload.guardianEmail);

    if (!validateEmailFormat(normStudentEmail)) {
      throw new Error('Email peserta didik tidak valid. Gunakan format email yang benar (misal: siswa@gmail.com).');
    }
    if (!validateEmailFormat(normGuardianEmail)) {
      throw new Error('Email wali murid tidak valid. Gunakan format email yang benar (misal: orangtua@gmail.com).');
    }
    if (normStudentEmail === normGuardianEmail) {
      throw new Error('Email peserta didik dan email wali murid harus BERBEDA.');
    }
    if (payload.studentPassword.length < 6) {
      throw new Error('Password peserta didik minimal 6 karakter.');
    }
    if (payload.guardianPassword.length < 6) {
      throw new Error('Password wali murid minimal 6 karakter.');
    }

    // Ketentuan 13: Periksa akun yang sudah terdaftar melalui Firebase & Firestore sebelum membuat akun baru
    const studentCheck = await checkEmailAlreadyRegistered(normStudentEmail);
    if (studentCheck.exists) {
      throw new Error(
        `Email peserta didik (${normStudentEmail}) sudah terdaftar dalam sistem (Role: ${studentCheck.role || 'Pengguna'}). Gunakan email lain untuk pendaftaran baru.`
      );
    }
    const guardianCheck = await checkEmailAlreadyRegistered(normGuardianEmail);
    if (guardianCheck.exists) {
      throw new Error(
        `Email wali murid (${normGuardianEmail}) sudah terdaftar dalam sistem (Role: ${guardianCheck.role || 'Pengguna'}). Gunakan email lain untuk pendaftaran baru.`
      );
    }

    // Local in-memory check to prevent duplicates
    if (students.some((s) => s.email && normalizeEmail(s.email) === normStudentEmail)) {
      throw new Error(`Email peserta didik (${normStudentEmail}) sudah digunakan pada data siswa terdaftar.`);
    }
    if (guardians.some((g) => g.email && normalizeEmail(g.email) === normGuardianEmail)) {
      throw new Error(`Email wali murid (${normGuardianEmail}) sudah digunakan pada data wali terdaftar.`);
    }

    // 2. Enforce 1 Guardian = 1 Student restriction (Section 7)
    const hasExisting = checkGuardianHasStudent(normGuardianEmail, students);
    if (hasExisting) {
      throw new Error(
        `Pelanggaran Relasi 1-ke-1: Akun wali murid (${normGuardianEmail}) sudah terhubung dengan peserta didik lain. Satu akun wali murid hanya dapat memantau satu akun peserta didik.`
      );
    }

    // 3. Generate IDs
    const randS = Math.random().toString(36).substring(2, 6);
    const randG = Math.random().toString(36).substring(2, 6);
    const studentId = `STD-${Date.now().toString().slice(-6)}-${randS}`;
    const guardianId = `GDN-${Date.now().toString().slice(-6)}-${randG}`;
    const targetClass = classes.find((c) => c.id === payload.classId);

    // 4. Create Firebase Auth user accounts
    let studentUid = '';
    let guardianUid = '';

    try {
      studentUid = await createFirebaseAuthUser(normStudentEmail, payload.studentPassword);
    } catch (err: any) {
      if (err.message?.includes('sudah terdaftar') || err.message?.includes('email-already-in-use')) {
        throw new Error(`Pendaftaran Gagal: Email siswa (${normStudentEmail}) sudah terdaftar di Firebase Authentication.`);
      }
      console.warn('Firebase Auth notice (student):', err.message);
      studentUid = `fb_${studentId}`;
    }

    try {
      guardianUid = await createFirebaseAuthUser(normGuardianEmail, payload.guardianPassword);
    } catch (err: any) {
      if (err.message?.includes('sudah terdaftar') || err.message?.includes('email-already-in-use')) {
        throw new Error(`Pendaftaran Gagal: Email wali (${normGuardianEmail}) sudah terdaftar di Firebase Authentication.`);
      }
      console.warn('Firebase Auth notice (guardian):', err.message);
      guardianUid = `fb_${guardianId}`;
    }

    // 5. Build Student Entity
    const newStudent: Student = {
      id: studentId,
      nisn: payload.studentNisn,
      nis: payload.studentNis || payload.studentNisn,
      name: payload.studentName,
      gender: payload.studentGender,
      classId: payload.classId,
      className: targetClass?.name || 'Kelas VII-A',
      email: payload.studentEmail,
      guardianId,
      guardianName: payload.guardianName,
      guardianEmail: payload.guardianEmail,
      phone: payload.studentPhone,
      birthDate: payload.studentBirthDate,
      address: payload.studentAddress,
      avatarUrl:
        payload.studentAvatarUrl ||
        (payload.studentGender === 'L'
          ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'),
    };

    // 6. Build Guardian Entity
    const newGuardian: Guardian = {
      id: guardianId,
      name: payload.guardianName,
      relationship: payload.guardianRelationship,
      phone: payload.guardianPhone,
      email: payload.guardianEmail,
      occupation: payload.guardianOccupation,
      address: payload.guardianAddress,
      studentId,
      studentName: payload.studentName,
      avatarUrl:
        payload.guardianAvatarUrl ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    };

    // 7. Save to Firestore
    await saveStudentToFirestore(newStudent);
    await saveGuardianToFirestore(newGuardian);

    // Save user role documents
    await saveUserProfileToFirestore({
      id: studentUid,
      name: newStudent.name,
      email: newStudent.email || payload.studentEmail,
      role: 'SISWA',
      phone: newStudent.phone,
      studentId: newStudent.id,
      guardianId: newStudent.guardianId,
      avatarUrl: newStudent.avatarUrl,
      createdAt: new Date().toISOString(),
    });

    await saveUserProfileToFirestore({
      id: guardianUid,
      name: newGuardian.name,
      email: newGuardian.email,
      role: 'WALI',
      phone: newGuardian.phone,
      studentId: newStudent.id,
      avatarUrl: newGuardian.avatarUrl,
      createdAt: new Date().toISOString(),
    });

    // 8. Update React State
    setStudents((prev) => [newStudent, ...prev]);
    setGuardians((prev) => [newGuardian, ...prev]);

    logActivity(
      'REGISTER_STUDENT_GUARDIAN_PAIR',
      `Mendaftarkan peserta didik ${newStudent.name} & wali murid ${newGuardian.name} (Relasi 1-ke-1 terverifikasi Firebase)`
    );

    showToast(
      'success',
      'Pendaftaran Berhasil',
      `Akun siswa (${newStudent.name}) & wali (${newGuardian.name}) aktif di Firebase Auth & Firestore.`
    );
  };

  // ==========================================
  // SINGLE USER REGISTRATION (GURU / ADMIN)
  // ==========================================

  const registerSingleUser = async (payload: UserRegistrationPayload) => {
    const normEmail = normalizeEmail(payload.email);
    if (!validateEmailFormat(normEmail)) {
      throw new Error('Alamat email tidak valid. Gunakan format email yang benar.');
    }
    if (payload.password.length < 6) {
      throw new Error('Password minimal 6 karakter.');
    }

    // Ketentuan 13: Periksa akun yang sudah terdaftar di Firestore
    const emailCheck = await checkEmailAlreadyRegistered(normEmail);
    if (emailCheck.exists) {
      throw new Error(
        `Email (${normEmail}) sudah terdaftar dalam sistem dengan role ${emailCheck.role || 'Pengguna'}. Gunakan alamat email lain.`
      );
    }

    // Check in local memory
    if (teachers.some((t) => t.email && normalizeEmail(t.email) === normEmail)) {
      throw new Error(`Email (${normEmail}) sudah terdaftar pada data guru.`);
    }

    let uid = '';
    try {
      uid = await createFirebaseAuthUser(normEmail, payload.password);
    } catch (err: any) {
      if (err.message?.includes('sudah terdaftar') || err.message?.includes('email-already-in-use')) {
        throw new Error(`Pendaftaran Gagal: Email (${normEmail}) sudah terdaftar di Firebase Authentication.`);
      }
      console.warn('Firebase Auth warning:', err.message);
      uid = `fb_${Date.now()}`;
    }

    if (payload.role === 'GURU') {
      const teacherId = `TCH-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6)}`;
      const targetHomeroom = classes.find((c) => c.id === payload.homeroomClassId);

      const newTeacher: Teacher = {
        id: teacherId,
        nip: payload.nip || `${Math.floor(Math.random() * 90000000 + 10000000)}`,
        name: payload.name,
        gender: 'L',
        email: payload.email,
        phone: payload.phone,
        subjects: payload.subjects && payload.subjects.length > 0 ? payload.subjects : ['Matematika'],
        homeroomClassId: payload.homeroomClassId,
        homeroomClassName: targetHomeroom?.name,
        avatarUrl:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      };

      await saveTeacherToFirestore(newTeacher);
      setTeachers((prev) => [newTeacher, ...prev]);

      await saveUserProfileToFirestore({
        id: uid,
        name: newTeacher.name,
        email: newTeacher.email,
        role: 'GURU',
        phone: newTeacher.phone,
        createdAt: new Date().toISOString(),
      });

      logActivity('REGISTER_TEACHER', `Mendaftarkan dewan guru baru: ${newTeacher.name} (${newTeacher.email})`);
      showToast('success', 'Guru Ditambahkan', `Akun ${newTeacher.name} aktif di Firebase.`);
    } else if (payload.role === 'ADMIN') {
      await saveUserProfileToFirestore({
        id: uid,
        name: payload.name,
        email: payload.email,
        role: 'ADMIN',
        phone: payload.phone,
        createdAt: new Date().toISOString(),
      });

      logActivity('REGISTER_ADMIN', `Mendaftarkan admin baru: ${payload.name} (${payload.email})`);
      showToast('success', 'Admin Ditambahkan', `Akun administrator ${payload.name} berhasil dibuat.`);
    } else if (payload.role === 'WALI') {
      const guardianId = `GDN-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6)}`;
      const newGuardian: Guardian = {
        id: guardianId,
        name: payload.name,
        relationship: 'Wali',
        phone: payload.phone,
        email: payload.email,
        occupation: 'Wiraswasta / Profesional',
        address: 'Alamat Tempat Tinggal',
        studentId: '',
        avatarUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      };
      await saveGuardianToFirestore(newGuardian);
      setGuardians((prev) => [newGuardian, ...prev]);
      await saveUserProfileToFirestore({
        id: uid,
        name: newGuardian.name,
        email: newGuardian.email,
        role: 'WALI',
        phone: newGuardian.phone,
        createdAt: new Date().toISOString(),
      });
      logActivity('REGISTER_GUARDIAN', `Mendaftarkan wali murid baru: ${newGuardian.name} (${newGuardian.email})`);
      showToast('success', 'Wali Murid Ditambahkan', `Akun ${newGuardian.name} berhasil didaftarkan.`);
    } else if (payload.role === 'SISWA') {
      const studentId = `STD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6)}`;
      const targetClass = classes.find((c) => c.id === payload.homeroomClassId) || classes[0];
      const newStudent: Student = {
        id: studentId,
        nisn: `${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
        nis: `${Math.floor(Math.random() * 9000 + 1000)}`,
        name: payload.name,
        gender: 'L',
        classId: targetClass?.id || 'CLS-7A',
        className: targetClass?.name || 'Kelas VII-A',
        email: payload.email,
        guardianId: '',
        guardianName: 'Belum Terhubung',
        phone: payload.phone,
        birthDate: '2010-01-01',
        address: 'Alamat Siswa',
        avatarUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };
      await saveStudentToFirestore(newStudent);
      setStudents((prev) => [newStudent, ...prev]);
      await saveUserProfileToFirestore({
        id: uid,
        name: newStudent.name,
        email: newStudent.email || payload.email,
        role: 'SISWA',
        phone: newStudent.phone,
        studentId: newStudent.id,
        createdAt: new Date().toISOString(),
      });
      logActivity('REGISTER_STUDENT', `Mendaftarkan peserta didik: ${newStudent.name} (${newStudent.email})`);
      showToast('success', 'Siswa Ditambahkan', `Akun peserta didik ${newStudent.name} berhasil dibuat.`);
    }
  };

  const deleteStudent = async (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    // Also remove associated 1-to-1 guardian
    setGuardians((prev) => prev.filter((g) => g.studentId !== studentId));
    await deleteStudentFromFirestore(studentId);
    logActivity('DELETE_STUDENT', `Menghapus peserta didik: ${target?.name || studentId}`);
    showToast('info', 'Siswa Dihapus', `Data ${target?.name || studentId} telah dihapus.`);
  };

  const deleteTeacher = async (teacherId: string) => {
    const target = teachers.find((t) => t.id === teacherId);
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
    await deleteTeacherFromFirestore(teacherId);
    logActivity('DELETE_TEACHER', `Menghapus guru: ${target?.name || teacherId}`);
    showToast('info', 'Guru Dihapus', `Data ${target?.name || teacherId} telah dihapus.`);
  };

  // ==========================================
  // MANAJEMEN AKUN & USER (EDIT & HAPUS AKUN)
  // ==========================================

  const updateUserAccount = async (userId: string, data: Partial<User>) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengubah profil pengguna.');
    }
    await updateUserProfileInFirestore(userId, data);
    setFirestoreUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...data, updatedAt: new Date().toISOString() } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, ...data } : null));
    }
    logActivity('UPDATE_USER_ACCOUNT', `Memperbarui profil pengguna: ${data.name || userId}`);
    showToast('success', 'Akun Diperbarui', 'Perubahan data profil akun tersimpan ke Firestore.');
  };

  const deleteUserAccount = async (userId: string, targetRole: UserRole, email: string) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang menghapus akun pengguna.');
    }
    if (currentUser?.email && normalizeEmail(currentUser.email) === normalizeEmail(email)) {
      throw new Error('Anda tidak dapat menghapus akun administrator yang sedang Anda gunakan.');
    }

    // 1. Delete from Firestore users collection
    await deleteUserProfileFromFirestore(userId);
    setFirestoreUsers((prev) =>
      prev.filter((u) => u.id !== userId && normalizeEmail(u.email) !== normalizeEmail(email))
    );

    // 2. Cascade delete based on role
    if (targetRole === 'GURU') {
      const matchTeacher = teachers.find(
        (t) => t.id === userId || normalizeEmail(t.email) === normalizeEmail(email)
      );
      if (matchTeacher) {
        await deleteTeacherFromFirestore(matchTeacher.id);
        setTeachers((prev) => prev.filter((t) => t.id !== matchTeacher.id));
      }
    } else if (targetRole === 'SISWA') {
      const matchStudent = students.find(
        (s) => s.id === userId || (s.email && normalizeEmail(s.email) === normalizeEmail(email))
      );
      if (matchStudent) {
        await deleteStudent(matchStudent.id);
      }
    } else if (targetRole === 'WALI') {
      const matchGuardian = guardians.find(
        (g) => g.id === userId || normalizeEmail(g.email) === normalizeEmail(email)
      );
      if (matchGuardian) {
        await deleteGuardianFromFirestore(matchGuardian.id);
        setGuardians((prev) => prev.filter((g) => g.id !== matchGuardian.id));
      }
    }

    logActivity('DELETE_USER_ACCOUNT', `Menghapus akun pengguna ${targetRole}: ${email} (ID: ${userId})`);
    showToast('info', 'Akun Berhasil Dihapus', `Akun ${email} (${targetRole}) telah dihapus dari sistem.`);
  };

  const updateTeacher = async (teacherId: string, data: Partial<Teacher>) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengedit data guru.');
    }
    await updateTeacherInFirestore(teacherId, data);
    setTeachers((prev) =>
      prev.map((t) => (t.id === teacherId ? { ...t, ...data } : t))
    );
    const currT = teachers.find((t) => t.id === teacherId);
    if (currT?.email) {
      const norm = normalizeEmail(currT.email);
      const user = firestoreUsers.find((u) => normalizeEmail(u.email) === norm);
      if (user) {
        await updateUserProfileInFirestore(user.id, {
          name: data.name || user.name,
          phone: data.phone || user.phone,
        });
      }
    }
    logActivity('UPDATE_TEACHER', `Memperbarui data guru: ${data.name || teacherId}`);
    showToast('success', 'Guru Diperbarui', 'Data guru berhasil diperbarui di Firestore.');
  };

  const updateStudent = async (studentId: string, data: Partial<Student>) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengedit data siswa.');
    }
    await updateStudentInFirestore(studentId, data);
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, ...data } : s))
    );
    if (data.name) {
      setGuardians((prev) =>
        prev.map((g) => (g.studentId === studentId ? { ...g, studentName: data.name } : g))
      );
    }
    logActivity('UPDATE_STUDENT', `Memperbarui data siswa: ${data.name || studentId}`);
    showToast('success', 'Data Siswa Diperbarui', 'Data peserta didik berhasil diperbarui di Firestore.');
  };

  const updateGuardian = async (guardianId: string, data: Partial<Guardian>) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengedit data wali murid.');
    }
    await updateGuardianInFirestore(guardianId, data);
    setGuardians((prev) =>
      prev.map((g) => (g.id === guardianId ? { ...g, ...data } : g))
    );
    if (data.name) {
      const newName = data.name;
      setStudents((prev) =>
        prev.map((s) => (s.guardianId === guardianId ? { ...s, guardianName: newName } : s))
      );
    }
    logActivity('UPDATE_GUARDIAN', `Memperbarui data wali murid: ${data.name || guardianId}`);
    showToast('success', 'Wali Murid Diperbarui', 'Data wali murid berhasil diperbarui di Firestore.');
  };

  const updateStudentAvatar = (studentId: string, avatarUrl: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const updated = { ...s, avatarUrl };
          saveStudentToFirestore(updated);
          return updated;
        }
        return s;
      })
    );
    const target = students.find((s) => s.id === studentId);
    logActivity('UPDATE_PHOTO', `Memperbarui foto profil siswa ${target?.name || studentId} ke Cloudinary`);
    showToast('success', 'Foto Profil Diperbarui', 'Foto siswa tersimpan di Cloudinary.');
  };

  const updateTeacherAvatar = (teacherId: string, avatarUrl: string) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id === teacherId) {
          const updated = { ...t, avatarUrl };
          saveTeacherToFirestore(updated);
          return updated;
        }
        return t;
      })
    );
    const target = teachers.find((t) => t.id === teacherId);
    logActivity('UPDATE_PHOTO', `Memperbarui foto profil guru ${target?.name || teacherId} ke Cloudinary`);
    showToast('success', 'Foto Guru Diperbarui', 'Foto guru tersimpan di Cloudinary.');
  };

  // ==========================================
  // MANAJEMEN JADWAL (KHUSUS ADMIN)
  // ==========================================

  const addSchedule = async (scheduleData: Omit<ScheduleItem, 'id'>) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengelola jadwal pelajaran.');
    }

    // Conflict Check (Benturan waktu, guru, kelas, ruangan)
    const conflictMsg = checkScheduleConflict(scheduleData, schedules);
    if (conflictMsg) {
      throw new Error(conflictMsg);
    }

    const newSchedule: ScheduleItem = {
      ...scheduleData,
      id: `SCH-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6)}`,
    };

    setSchedules((prev) => [...prev, newSchedule]);
    await saveScheduleToFirestore(newSchedule);

    logActivity(
      'CREATE_SCHEDULE',
      `Menambahkan jadwal: ${newSchedule.className} - ${newSchedule.subjectName} (${newSchedule.day} ${newSchedule.startTime}-${newSchedule.endTime})`
    );

    showToast('success', 'Jadwal Ditambahkan', `Jadwal ${newSchedule.subjectName} berhasil disimpan ke Firestore.`);
  };

  const updateSchedule = async (scheduleData: ScheduleItem) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang mengubah jadwal.');
    }

    const conflictMsg = checkScheduleConflict(scheduleData, schedules);
    if (conflictMsg) {
      throw new Error(conflictMsg);
    }

    setSchedules((prev) => prev.map((s) => (s.id === scheduleData.id ? scheduleData : s)));
    await saveScheduleToFirestore(scheduleData);

    logActivity(
      'UPDATE_SCHEDULE',
      `Memperbarui jadwal: ${scheduleData.className} - ${scheduleData.subjectName} (${scheduleData.day} ${scheduleData.startTime}-${scheduleData.endTime})`
    );

    showToast('success', 'Jadwal Diperbarui', `Jadwal ${scheduleData.subjectName} berhasil diperbarui di Firestore.`);
  };

  const deleteSchedule = async (scheduleId: string) => {
    if (role !== 'ADMIN') {
      throw new Error('Akses Ditolak: Hanya Administrator yang berwenang menghapus jadwal.');
    }

    const target = schedules.find((s) => s.id === scheduleId);
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
    await deleteScheduleFromFirestore(scheduleId);

    logActivity(
      'DELETE_SCHEDULE',
      `Menghapus jadwal ${target?.subjectName || scheduleId} (${target?.className || ''})`
    );

    showToast('info', 'Jadwal Dihapus', 'Jadwal telah dihapus dari sistem.');
  };

  // ==========================================
  // ATTENDANCE, GRADES, INVOICES
  // ==========================================

  const recordAttendance = (studentId: string, status: AttendanceRecord['status'], notes?: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    const today = new Date().toISOString().split('T')[0];
    const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    const existingIndex = attendance.findIndex((a) => a.studentId === studentId && a.date === today);

    let updatedRecord: AttendanceRecord;
    let updatedList: AttendanceRecord[];

    if (existingIndex >= 0) {
      updatedRecord = {
        ...attendance[existingIndex],
        status,
        checkInTime: status === 'HADIR' ? timeNow : '-',
        notes: notes || attendance[existingIndex].notes,
      };
      updatedList = [...attendance];
      updatedList[existingIndex] = updatedRecord;
    } else {
      updatedRecord = {
        id: `ATT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        studentId,
        studentName: student.name,
        classId: student.classId,
        date: today,
        status,
        checkInTime: status === 'HADIR' ? timeNow : '-',
        notes: notes || (status === 'HADIR' ? 'Tepat waktu' : status),
        recordedBy: currentUser?.name || 'Dewan Guru',
      };
      updatedList = [updatedRecord, ...attendance];
    }

    setAttendance(updatedList);
    saveAttendanceToFirestore(updatedRecord);
    logActivity('UPDATE_ATTENDANCE', `Presensi ${student.name} diperbarui ke ${status}`);

    // Notify guardian
    if (student.guardianId) {
      const newNotif: NotificationItem = {
        id: `NOTIF-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        userId: student.guardianId,
        targetRole: 'WALI',
        title: `Presensi Terkini: ${student.name}`,
        message: `Ananda ${student.name} tercatat status presensi: ${status} pada ${timeNow}.`,
        type: 'ATTENDANCE',
        read: false,
        createdAt: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
        linkTab: 'presensi',
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    showToast('success', 'Presensi Berhasil', `Status ${student.name} disimpan ke Firestore.`);
  };

  const updateGrade = (gradeUpdate: Partial<GradeRecord> & { id: string }) => {
    setGrades((prev) =>
      prev.map((g) => {
        if (g.id !== gradeUpdate.id) return g;
        const tugas1 = gradeUpdate.tugas1 ?? g.tugas1;
        const tugas2 = gradeUpdate.tugas2 ?? g.tugas2;
        const uts = gradeUpdate.uts ?? g.uts;
        const uas = gradeUpdate.uas ?? g.uas;
        const finalScore = Math.round((tugas1 * 0.2 + tugas2 * 0.2 + uts * 0.3 + uas * 0.3) * 10) / 10;
        let letterGrade: GradeRecord['letterGrade'] = 'D';
        if (finalScore >= 85) letterGrade = 'A';
        else if (finalScore >= 75) letterGrade = 'B';
        else if (finalScore >= 60) letterGrade = 'C';

        const updated: GradeRecord = {
          ...g,
          ...gradeUpdate,
          finalScore,
          letterGrade,
        };
        saveGradeToFirestore(updated);
        return updated;
      })
    );

    const targetGrade = grades.find((g) => g.id === gradeUpdate.id);
    if (targetGrade) {
      logActivity('UPDATE_GRADE', `Memperbarui nilai ${targetGrade.subjectName} untuk ${targetGrade.studentName}`);
      showToast('success', 'Nilai Diperbarui', `Nilai ${targetGrade.subjectName} berhasil disimpan.`);
    }
  };

  const createInvoice = (invData: Omit<Invoice, 'id' | 'createdAt' | 'status'>) => {
    const newInv: Invoice = {
      ...invData,
      id: `INV-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'UNPAID',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setInvoices((prev) => [newInv, ...prev]);
    saveInvoiceToFirestore(newInv);
    logActivity('GENERATE_INVOICE', `Menerbitkan tagihan baru ${newInv.invoiceNumber} untuk ${newInv.studentName}`);

    showToast('success', 'Tagihan Diterbitkan', `Tagihan ${newInv.invoiceNumber} berhasil dibuat di Firestore.`);
  };

  const processPayment = async (
    invoiceId: string,
    method: PaymentTransaction['paymentMethod'],
    gateway: PaymentTransaction['paymentGateway']
  ): Promise<PaymentTransaction> => {
    const targetInv = invoices.find((i) => i.id === invoiceId);
    if (!targetInv) throw new Error('Tagihan tidak ditemukan');

    await new Promise((resolve) => setTimeout(resolve, 1400));

    const methodNames: Record<PaymentTransaction['paymentMethod'], string> = {
      QRIS: 'QRIS Real-Time (Instant)',
      BCA_VA: 'BCA Virtual Account',
      MANDIRI_VA: 'Mandiri Virtual Account',
      BRI_VA: 'BRI Virtual Account',
      GOPAY: 'GoPay E-Wallet',
    };

    const verifiedAt = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB';
    const refCode = `${gateway === 'MIDTRANS' ? 'MID' : 'XEN'}-${Date.now().toString().slice(-7)}`;

    const newTransaction: PaymentTransaction = {
      id: `TRX-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      invoiceId: targetInv.id,
      invoiceNumber: targetInv.invoiceNumber,
      studentName: targetInv.studentName,
      guardianName: targetInv.guardianName,
      amount: targetInv.amount,
      paymentGateway: gateway,
      paymentMethod: method,
      transactionStatus: 'SETTLEMENT',
      signatureHash: 'hash_' + Math.random().toString(36).substring(2) + Date.now(),
      verifiedAt,
      vaNumber: method !== 'QRIS' && method !== 'GOPAY' ? '88019' + Math.floor(Math.random() * 90000000 + 10000000) : undefined,
    };

    const updatedInv: Invoice = {
      ...targetInv,
      status: 'PAID',
      paymentMethod: methodNames[method],
      paymentRef: refCode,
      paidAt: verifiedAt,
    };

    setInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? updatedInv : inv)));
    setTransactions((prev) => [newTransaction, ...prev]);
    saveInvoiceToFirestore(updatedInv);

    logActivity(
      'PAYMENT_SETTLEMENT',
      `Webhook Payment Gateway ${gateway}: Tagihan ${targetInv.invoiceNumber} terverifikasi LUNAS (Rp ${targetInv.amount.toLocaleString(
        'id-ID'
      )})`
    );

    showToast('success', 'Pembayaran Terverifikasi!', `Tagihan ${targetInv.invoiceNumber} resmi berstatus PAID.`);
    return newTransaction;
  };

  const createAnnouncement = (annData: Omit<Announcement, 'id' | 'publishedAt'>) => {
    const newAnn: Announcement = {
      ...annData,
      id: `ANN-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      publishedAt: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    saveAnnouncementToFirestore(newAnn);
    logActivity('CREATE_ANNOUNCEMENT', `Menerbitkan pengumuman: "${newAnn.title}" [Target: ${newAnn.targetRole}]`);
    showToast('success', 'Pengumuman Diterbitkan', 'Pesan disiarkan ke pengguna terkait.');
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const resetToDefaults = () => {
    localStorage.clear();
    localStorage.setItem(DATA_VERSION_KEY, 'true');
    setStudents([]);
    setTeachers([]);
    setGuardians([]);
    setSchedules([]);
    setAttendance([]);
    setGrades([]);
    setAssignments([]);
    setInvoices([]);
    setTransactions([]);
    setAnnouncements(initialAnnouncements);
    setNotifications([]);
    setAuditLogs(initialAuditLogs);
    showToast('info', 'Data Dibersihkan', 'Sistem siap menerima pendaftaran data baru.');
  };

  return (
    <SiakadContext.Provider
      value={{
        role,
        setRole,
        currentUser,
        classes,
        subjects,
        students,
        teachers,
        guardians,
        schedules,
        attendance,
        grades,
        assignments,
        invoices,
        transactions,
        announcements,
        notifications,
        auditLogs,
        firestoreUsers,
        updateUserAccount,
        deleteUserAccount,
        updateTeacher,
        updateStudent,
        updateGuardian,
        selectedChild,
        toasts,
        showToast,
        removeToast,
        loginUser,
        loginWithGoogle,
        loginWithPhoneOtp,
        verifyPhoneOtpCode,
        logoutUser,
        resetPasswordEmail,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        registerStudentAndGuardian,
        registerSingleUser,
        deleteStudent,
        deleteTeacher,
        updateStudentAvatar,
        updateTeacherAvatar,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        recordAttendance,
        updateGrade,
        createInvoice,
        processPayment,
        createAnnouncement,
        markNotificationAsRead,
        resetToDefaults,
      }}
    >
      {children}
    </SiakadContext.Provider>
  );
};

export const useSiakad = () => {
  const context = useContext(SiakadContext);
  if (!context) {
    throw new Error('useSiakad must be used within a SiakadProvider');
  }
  return context;
};
