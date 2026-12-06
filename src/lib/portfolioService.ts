import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_CONNECT,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_STORY,
} from '../data/defaultPortfolio';
import {
  EMAIL_REGEX,
  FIELD_LIMITS,
  type CertificateItem,
  type ConnectContent,
  type ContactMessageRecord,
  type ContactStatus,
  type EducationContent,
  type FilePurpose,
  type PortfolioState,
  type ProfileContent,
  type ProjectItem,
  type SkillsContent,
  type StoryContent,
  type UploadedFileRecord,
} from '../types/portfolio';

function clampString(val: string | undefined | null, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

export function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

const fileMemoryCache = new Map<string, UploadedFileRecord>();

export async function fetchUploadedFile(fileId: string): Promise<UploadedFileRecord | null> {
  if (!fileId) return null;
  const cached = fileMemoryCache.get(fileId);
  if (cached) return cached;

  const path = `uploaded_files/${fileId}`;
  try {
    const snap = await getDoc(doc(db, 'uploaded_files', fileId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const record: UploadedFileRecord = {
      id: snap.id,
      fileName: String(data.fileName ?? 'file'),
      mimeType: data.mimeType,
      purpose: data.purpose,
      dataUrl: String(data.dataUrl ?? ''),
      sizeBytes: Number(data.sizeBytes ?? 0),
    };
    fileMemoryCache.set(fileId, record);
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1200,
  quality = 0.82
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/webp' }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({ dataUrl, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function readPdfToDataUrl(file: File): Promise<string> {
  if (file.type !== 'application/pdf') {
    throw new Error('Please choose a valid PDF document.');
  }
  if (file.size > 650 * 1024) {
    throw new Error(
      'PDF file exceeds the 650 KB direct upload limit. Compress the PDF or paste an external Google Drive / cloud link instead.'
    );
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function uploadAssetToFirestore(
  file: File,
  purpose: FilePurpose
): Promise<UploadedFileRecord> {
  const isPdf = file.type === 'application/pdf';
  const isImage = file.type.startsWith('image/');

  if (!isPdf && !isImage) {
    throw new Error('Supported formats: JPG, PNG, WebP images or PDF documents.');
  }

  let dataUrl = '';
  let mimeType: UploadedFileRecord['mimeType'] = 'image/jpeg';

  if (isImage) {
    const compressed = await compressImageToDataUrl(file, purpose === 'profile' ? 900 : 1280, 0.8);
    dataUrl = compressed.dataUrl;
    mimeType = compressed.mimeType;
    if (dataUrl.length > FIELD_LIMITS.maxUploadDataUrlChars) {
      const tighter = await compressImageToDataUrl(file, 800, 0.65);
      dataUrl = tighter.dataUrl;
    }
  } else {
    dataUrl = await readPdfToDataUrl(file);
    mimeType = 'application/pdf';
  }

  if (dataUrl.length > FIELD_LIMITS.maxUploadDataUrlChars) {
    throw new Error('File is too large for direct database storage. Please compress it or link a hosted URL.');
  }

  const fileId = generateSafeId(purpose);
  const cleanName = clampString(file.name, 160) || `${purpose}-asset`;
  const path = `uploaded_files/${fileId}`;

  try {
    await setDoc(doc(db, 'uploaded_files', fileId), {
      fileName: cleanName,
      mimeType,
      purpose,
      dataUrl,
      sizeBytes: dataUrl.length,
      createdAt: serverTimestamp(),
    });
    const record: UploadedFileRecord = {
      id: fileId,
      fileName: cleanName,
      mimeType,
      purpose,
      dataUrl,
      sizeBytes: dataUrl.length,
    };
    fileMemoryCache.set(fileId, record);
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadPortfolioData(includeDrafts = false): Promise<PortfolioState> {
  const safeGetSection = async <T,>(sectionId: string, fallback: T): Promise<T> => {
    try {
      const snap = await getDoc(doc(db, 'portfolio_content', sectionId));
      if (!snap.exists()) return fallback;
      return { ...fallback, ...snap.data() } as T;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `portfolio_content/${sectionId}`);
    }
  };

  const [profile, story, education, skills, connect] = await Promise.all([
    safeGetSection<ProfileContent>('profile', DEFAULT_PROFILE),
    safeGetSection<StoryContent>('story', DEFAULT_STORY),
    safeGetSection<EducationContent>('education', DEFAULT_EDUCATION),
    safeGetSection<SkillsContent>('skills', DEFAULT_SKILLS),
    safeGetSection<ConnectContent>('connect', DEFAULT_CONNECT),
  ]);

  let projects: ProjectItem[] = DEFAULT_PROJECTS;
  try {
    const projectsQuery = includeDrafts
      ? query(collection(db, 'projects'), limit(50))
      : query(collection(db, 'projects'), where('isPublished', '==', true), limit(50));
    const projSnap = await getDocs(projectsQuery);
    if (!projSnap.empty) {
      projects = projSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            category: data.category,
            role: String(data.role ?? ''),
            timeframe: String(data.timeframe ?? ''),
            summary: String(data.summary ?? ''),
            outcomes: String(data.outcomes ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            imageFileId: String(data.imageFileId ?? ''),
            externalUrl: String(data.externalUrl ?? ''),
            isFeatured: Boolean(data.isFeatured),
            isPublished: Boolean(data.isPublished),
            sortOrder: Number(data.sortOrder ?? 99),
          } as ProjectItem;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }

  let certificates: CertificateItem[] = [];
  try {
    const certsQuery = includeDrafts
      ? query(collection(db, 'certificates'), limit(50))
      : query(collection(db, 'certificates'), where('isPublished', '==', true), limit(50));
    const certSnap = await getDocs(certsQuery);
    certificates = certSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          issuer: String(data.issuer ?? ''),
          category: data.category,
          dateLabel: String(data.dateLabel ?? ''),
          description: String(data.description ?? ''),
          credentialUrl: String(data.credentialUrl ?? ''),
          fileId: String(data.fileId ?? ''),
          fileType: data.fileType ?? 'none',
          fileName: String(data.fileName ?? ''),
          isPublished: Boolean(data.isPublished),
          sortOrder: Number(data.sortOrder ?? 99),
        } as CertificateItem;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'certificates');
  }

  return {
    profile,
    story,
    education,
    skills,
    connect,
    projects,
    certificates,
  };
}

export async function saveProfileSection(profile: ProfileContent): Promise<void> {
  const roles = profile.rotatingRoles
    .map((r) => clampString(r, 80))
    .filter(Boolean)
    .slice(0, 8);
  const payload = {
    brandName: clampString(profile.brandName, FIELD_LIMITS.brandName) || "SWASTIK'S SKYVERSE",
    fullName: clampString(profile.fullName, FIELD_LIMITS.fullName) || 'Swastik Subas Pradhan',
    tagline: clampString(profile.tagline, FIELD_LIMITS.tagline) || 'Dream Beyond Limits. Explore Beyond Horizons.',
    greeting: clampString(profile.greeting, FIELD_LIMITS.greeting) || 'Welcome to My Skyverse.',
    heroHeadline:
      clampString(profile.heroHeadline, FIELD_LIMITS.heroHeadline) ||
      'Exploring the World of Aviation, Technology & Innovation.',
    heroIntro: clampString(profile.heroIntro, FIELD_LIMITS.heroIntro) || DEFAULT_PROFILE.heroIntro,
    rotatingRoles: roles.length > 0 ? roles : DEFAULT_PROFILE.rotatingRoles,
    profileImageUrl: clampString(profile.profileImageUrl, 2000),
    profileImageFileId: clampString(profile.profileImageFileId, 128),
    cvUrl: clampString(profile.cvUrl, 2000),
    cvFileId: clampString(profile.cvFileId, 128),
    cvFileName: clampString(profile.cvFileName, 160),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_content', 'profile'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio_content/profile');
  }
}

export async function saveStorySection(story: StoryContent): Promise<void> {
  const payload = {
    whoIAm: clampString(story.whoIAm, FIELD_LIMITS.storyBlock) || DEFAULT_STORY.whoIAm,
    educationalBackground:
      clampString(story.educationalBackground, FIELD_LIMITS.storyBlock) ||
      DEFAULT_STORY.educationalBackground,
    passions: clampString(story.passions, FIELD_LIMITS.storyBlock) || DEFAULT_STORY.passions,
    mindset: clampString(story.mindset, FIELD_LIMITS.storyBlock) || DEFAULT_STORY.mindset,
    ambitions: clampString(story.ambitions, FIELD_LIMITS.storyBlock) || DEFAULT_STORY.ambitions,
    vision: clampString(story.vision, FIELD_LIMITS.storyBlock) || DEFAULT_STORY.vision,
    timeline: story.timeline.slice(0, 12).map((item) => ({
      id: clampString(item.id, 60) || generateSafeId('tl'),
      period: clampString(item.period, 60),
      title: clampString(item.title, 120),
      subtitle: clampString(item.subtitle, 120),
      description: clampString(item.description, 400),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_content', 'story'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio_content/story');
  }
}

export async function saveEducationSection(education: EducationContent): Promise<void> {
  const payload = {
    institution: clampString(education.institution, FIELD_LIMITS.institution) || 'GIET University',
    location: clampString(education.location, FIELD_LIMITS.location) || 'Gunupur, Odisha, India',
    field: clampString(education.field, FIELD_LIMITS.field) || 'Aeronautical Engineering',
    degree: clampString(education.degree, FIELD_LIMITS.degree),
    academicYear: clampString(education.academicYear, FIELD_LIMITS.academicYear),
    grades: clampString(education.grades, FIELD_LIMITS.grades),
    coursework: clampString(education.coursework, FIELD_LIMITS.coursework),
    highlights: clampString(education.highlights, FIELD_LIMITS.highlights),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_content', 'education'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio_content/education');
  }
}

export async function saveSkillsSection(skills: SkillsContent): Promise<void> {
  const sanitizeList = (list: SkillsContent['personalStrengths']) =>
    list.slice(0, 20).map((item) => ({
      id: clampString(item.id, 60) || generateSafeId('sk'),
      name: clampString(item.name, 80),
      summary: clampString(item.summary, 280),
    }));

  const payload = {
    personalStrengths: sanitizeList(skills.personalStrengths),
    technicalSkills: sanitizeList(skills.technicalSkills),
    professionalSkills: sanitizeList(skills.professionalSkills),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_content', 'skills'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio_content/skills');
  }
}

export async function saveConnectSection(connect: ConnectContent): Promise<void> {
  const email = clampString(connect.email, FIELD_LIMITS.email);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  const payload = {
    fullName: clampString(connect.fullName, FIELD_LIMITS.fullName) || 'Swastik Subas Pradhan',
    email,
    phone: clampString(connect.phone, FIELD_LIMITS.phone) || '+91 73496 33015',
    location: clampString(connect.location, FIELD_LIMITS.location),
    whatsappUrl: clampString(connect.whatsappUrl, FIELD_LIMITS.socialUrl),
    linkedinUrl: clampString(connect.linkedinUrl, FIELD_LIMITS.socialUrl),
    instagramUrl: clampString(connect.instagramUrl, FIELD_LIMITS.socialUrl),
    twitterUrl: clampString(connect.twitterUrl, FIELD_LIMITS.socialUrl),
    threadsUrl: clampString(connect.threadsUrl, FIELD_LIMITS.socialUrl),
    personalProfileUrl: clampString(connect.personalProfileUrl, FIELD_LIMITS.socialUrl),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_content', 'connect'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portfolio_content/connect');
  }
}

export async function saveProjectItem(project: ProjectItem): Promise<ProjectItem> {
  const safeId = project.id && /^[a-zA-Z0-9_-]{1,128}$/.test(project.id)
    ? project.id
    : generateSafeId('proj');
  const ref = doc(db, 'projects', safeId);
  const path = `projects/${safeId}`;

  const cleanBase = {
    title: clampString(project.title, FIELD_LIMITS.projectTitle),
    category: project.category,
    role: clampString(project.role, 140),
    timeframe: clampString(project.timeframe, 80),
    summary: clampString(project.summary, FIELD_LIMITS.projectSummary),
    outcomes: clampString(project.outcomes, FIELD_LIMITS.projectOutcomes),
    imageUrl: clampString(project.imageUrl, 2000),
    imageFileId: clampString(project.imageFileId, 128),
    externalUrl: clampString(project.externalUrl, 500),
    isFeatured: Boolean(project.isFeatured),
    isPublished: Boolean(project.isPublished),
    sortOrder: Number.isFinite(project.sortOrder) ? project.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };

  if (!cleanBase.title || !cleanBase.summary) {
    throw new Error('Project title and summary are required.');
  }

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, cleanBase);
    } else {
      await setDoc(ref, {
        ...cleanBase,
        createdAt: serverTimestamp(),
      });
    }
    return {
      ...project,
      ...cleanBase,
      id: safeId,
      isDefaultSeed: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProjectItem(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCertificateItem(cert: CertificateItem): Promise<CertificateItem> {
  const safeId = cert.id && /^[a-zA-Z0-9_-]{1,128}$/.test(cert.id)
    ? cert.id
    : generateSafeId('cert');
  const ref = doc(db, 'certificates', safeId);
  const path = `certificates/${safeId}`;

  const cleanBase = {
    title: clampString(cert.title, FIELD_LIMITS.certTitle),
    issuer: clampString(cert.issuer, FIELD_LIMITS.certIssuer),
    category: cert.category,
    dateLabel: clampString(cert.dateLabel, 80),
    description: clampString(cert.description, FIELD_LIMITS.certDesc),
    credentialUrl: clampString(cert.credentialUrl, 500),
    fileId: clampString(cert.fileId, 128),
    fileType: cert.fileType,
    fileName: clampString(cert.fileName, 160),
    isPublished: Boolean(cert.isPublished),
    sortOrder: Number.isFinite(cert.sortOrder) ? cert.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };

  if (!cleanBase.title || !cleanBase.issuer) {
    throw new Error('Title and issuing organization are required.');
  }

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, cleanBase);
    } else {
      await setDoc(ref, {
        ...cleanBase,
        createdAt: serverTimestamp(),
      });
    }
    return {
      ...cert,
      ...cleanBase,
      id: safeId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCertificateItem(certId: string): Promise<void> {
  const path = `certificates/${certId}`;
  try {
    await deleteDoc(doc(db, 'certificates', certId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(input: {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}): Promise<void> {
  const senderName = clampString(input.senderName, FIELD_LIMITS.contactNameMax);
  const senderEmail = clampString(input.senderEmail, FIELD_LIMITS.email);
  const subject = clampString(input.subject, FIELD_LIMITS.contactSubjectMax);
  const message = clampString(input.message, FIELD_LIMITS.contactMessageMax);

  if (senderName.length < FIELD_LIMITS.contactNameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!EMAIL_REGEX.test(senderEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (subject.length < FIELD_LIMITS.contactSubjectMin) {
    throw new Error('Please provide a clear subject line.');
  }
  if (message.length < FIELD_LIMITS.contactMessageMin) {
    throw new Error('Please write a message of at least 10 characters.');
  }

  const msgId = generateSafeId('msg');
  const path = `contact_messages/${msgId}`;

  try {
    await setDoc(doc(db, 'contact_messages', msgId), {
      senderName,
      senderEmail,
      subject,
      message,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadContactMessages(): Promise<ContactMessageRecord[]> {
  const path = 'contact_messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const created = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
      return {
        id: d.id,
        senderName: String(data.senderName ?? ''),
        senderEmail: String(data.senderEmail ?? ''),
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        status: (data.status as ContactStatus) ?? 'new',
        createdAtLabel: created
          ? created.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(
  messageId: string,
  status: ContactStatus
): Promise<void> {
  const path = `contact_messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  const path = `contact_messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
