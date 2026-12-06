import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ADMIN_EMAILS, auth, db, googleProvider } from '../firebase';
import {
  deleteCertificateItem,
  deleteContactMessage,
  deleteProjectItem,
  generateSafeId,
  loadContactMessages,
  loadPortfolioData,
  saveCertificateItem,
  saveConnectSection,
  saveEducationSection,
  saveProfileSection,
  saveProjectItem,
  saveSkillsSection,
  saveStorySection,
  updateContactMessageStatus,
  uploadAssetToFirestore,
} from '../lib/portfolioService';
import type {
  CertificateCategory,
  CertificateItem,
  ConnectContent,
  ContactMessageRecord,
  EducationContent,
  PortfolioState,
  ProfileContent,
  ProjectCategory,
  ProjectItem,
  SkillsContent,
  StoryContent,
} from '../types/portfolio';

export type AdminTab =
  | 'identity'
  | 'story'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certificates'
  | 'connect'
  | 'messages';

interface AdminDashboardModalProps {
  open: boolean;
  initialTab?: AdminTab;
  user: User | null;
  portfolio: PortfolioState;
  onClose: () => void;
  onRefreshPublic: () => Promise<void>;
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'identity', label: 'Identity & CV' },
  { id: 'story', label: 'My Story' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'connect', label: 'Connect & Socials' },
  { id: 'messages', label: 'Messages' },
];

export function AdminDashboardModal({
  open,
  initialTab = 'identity',
  user,
  portfolio,
  onClose,
  onRefreshPublic,
}: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Editable drafts
  const [profileDraft, setProfileDraft] = useState<ProfileContent>(portfolio.profile);
  const [rolesText, setRolesText] = useState(portfolio.profile.rotatingRoles.join('\n'));
  const [storyDraft, setStoryDraft] = useState<StoryContent>(portfolio.story);
  const [educationDraft, setEducationDraft] = useState<EducationContent>(portfolio.education);
  const [skillsDraft, setSkillsDraft] = useState<SkillsContent>(portfolio.skills);
  const [connectDraft, setConnectDraft] = useState<ConnectContent>(portfolio.connect);
  const [adminProjects, setAdminProjects] = useState<ProjectItem[]>(portfolio.projects);
  const [adminCerts, setAdminCerts] = useState<CertificateItem[]>(portfolio.certificates);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  // Active item editors
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setToast(null);
      setAuthError(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    setProfileDraft(portfolio.profile);
    setRolesText(portfolio.profile.rotatingRoles.join('\n'));
    setStoryDraft(portfolio.story);
    setEducationDraft(portfolio.education);
    setSkillsDraft(portfolio.skills);
    setConnectDraft(portfolio.connect);
  }, [portfolio]);

  useEffect(() => {
    if (!open || !user) {
      setIsAdminVerified(false);
      return;
    }

    let mounted = true;
    const verifyAdmin = async () => {
      setCheckingAdmin(true);
      try {
        const email = (user.email ?? '').toLowerCase();
        if (user.emailVerified && ADMIN_EMAILS.includes(email)) {
          if (mounted) setIsAdminVerified(true);
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          if (mounted) setIsAdminVerified(Boolean(user.emailVerified && adminDoc.exists()));
        }
      } catch {
        if (mounted) setIsAdminVerified(false);
      } finally {
        if (mounted) setCheckingAdmin(false);
      }
    };

    void verifyAdmin();
    return () => {
      mounted = false;
    };
  }, [open, user]);

  useEffect(() => {
    if (!open || !isAdminVerified) return;
    let mounted = true;
    const loadAdminData = async () => {
      try {
        const [fullData, inbox] = await Promise.all([
          loadPortfolioData(true),
          loadContactMessages(),
        ]);
        if (!mounted) return;
        setAdminProjects(fullData.projects);
        setAdminCerts(fullData.certificates);
        setMessages(inbox);
      } catch (err) {
        if (mounted) {
          setToast({
            kind: 'error',
            text: err instanceof Error ? err.message : 'Unable to load Owner Studio data.',
          });
        }
      }
    };
    void loadAdminData();
    return () => {
      mounted = false;
    };
  }, [open, isAdminVerified]);

  if (!open) return null;

  const notify = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdminVerified(false);
  };

  const handleUploadProfilePhoto = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadAssetToFirestore(file, 'profile');
      const next = {
        ...profileDraft,
        profileImageFileId: uploaded.id,
        profileImageUrl: '',
      };
      setProfileDraft(next);
      await saveProfileSection(next);
      await onRefreshPublic();
      notify('success', 'Profile photograph updated and published.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to upload profile photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadCv = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadAssetToFirestore(file, 'cv');
      const next = {
        ...profileDraft,
        cvFileId: uploaded.id,
        cvFileName: uploaded.fileName,
      };
      setProfileDraft(next);
      await saveProfileSection(next);
      await onRefreshPublic();
      notify('success', `CV "${uploaded.fileName}" uploaded and live on Download CV.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to upload CV.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async () => {
    setBusy(true);
    try {
      const parsedRoles = rolesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);
      const next: ProfileContent = {
        ...profileDraft,
        rotatingRoles: parsedRoles.length > 0 ? parsedRoles : profileDraft.rotatingRoles,
      };
      await saveProfileSection(next);
      await onRefreshPublic();
      notify('success', 'Identity & Hero settings saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save identity settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveStory = async () => {
    setBusy(true);
    try {
      await saveStorySection(storyDraft);
      await onRefreshPublic();
      notify('success', 'Story & Journey Timeline saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save story.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEducation = async () => {
    setBusy(true);
    try {
      await saveEducationSection(educationDraft);
      await onRefreshPublic();
      notify('success', 'Education details saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save education.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSkills = async () => {
    setBusy(true);
    try {
      await saveSkillsSection(skillsDraft);
      await onRefreshPublic();
      notify('success', 'Skills & Strengths saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save skills.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveConnect = async () => {
    setBusy(true);
    try {
      await saveConnectSection(connectDraft);
      await onRefreshPublic();
      notify('success', 'Contact info & social links saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save connect settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProject = async () => {
    if (!editingProject) return;
    setBusy(true);
    try {
      const saved = await saveProjectItem(editingProject);
      setAdminProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
      });
      setEditingProject(null);
      await onRefreshPublic();
      notify('success', `Project "${saved.title}" saved.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadProjectImage = async (file: File | undefined) => {
    if (!file || !editingProject) return;
    setBusy(true);
    try {
      const uploaded = await uploadAssetToFirestore(file, 'project');
      setEditingProject({ ...editingProject, imageFileId: uploaded.id, imageUrl: '' });
      notify('success', 'Project image uploaded. Click Save Project to publish.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Project image upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (proj: ProjectItem) => {
    setBusy(true);
    try {
      if (!proj.isDefaultSeed) {
        await deleteProjectItem(proj.id);
      }
      setAdminProjects((prev) => prev.filter((p) => p.id !== proj.id));
      await onRefreshPublic();
      notify('success', 'Project removed.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not delete project.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCert = async () => {
    if (!editingCert) return;
    setBusy(true);
    try {
      const saved = await saveCertificateItem(editingCert);
      setAdminCerts((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved];
      });
      setEditingCert(null);
      await onRefreshPublic();
      notify('success', `Credential "${saved.title}" saved.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not save certificate.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadCertFile = async (file: File | undefined) => {
    if (!file || !editingCert) return;
    setBusy(true);
    try {
      const uploaded = await uploadAssetToFirestore(file, 'certificate');
      setEditingCert({
        ...editingCert,
        fileId: uploaded.id,
        fileName: uploaded.fileName,
        fileType: uploaded.mimeType === 'application/pdf' ? 'pdf' : 'image',
      });
      notify('success', `Uploaded "${uploaded.fileName}". Click Save Certificate to publish.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCert = async (certId: string) => {
    setBusy(true);
    try {
      await deleteCertificateItem(certId);
      setAdminCerts((prev) => prev.filter((c) => c.id !== certId));
      await onRefreshPublic();
      notify('success', 'Certificate deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not delete certificate.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Owner Studio Admin Dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060f]/90 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
    >
      <div className="my-auto flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-sky-200/15 bg-[#070f21] shadow-2xl">
        {/* Studio Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 bg-[#050a18]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Owner Studio
              </h2>
              <p className="text-xs text-slate-400">
                Protected customization dashboard for SWASTIK&apos;S SKYVERSE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Owner Studio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!user ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 sm:p-12 text-center">
            <div className="max-w-md space-y-5">
              <h3 className="font-display text-2xl font-bold text-white">
                Owner Authentication Required
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Sign in with Swastik&apos;s verified Google account to update profile photos, biography, education, projects, certificates, CV, social links, and view visitor messages.
              </p>

              {authError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 text-left text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-400" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <span>Sign In with Google</span>
              </button>
            </div>
          </div>
        ) : checkingAdmin ? (
          <div className="flex flex-1 items-center justify-center p-12 text-sm text-slate-300">
            Verifying owner permissions...
          </div>
        ) : !isAdminVerified ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 sm:p-12 text-center">
            <div className="max-w-md space-y-4">
              <h3 className="font-display text-2xl font-bold text-white">
                Access Restricted
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Signed in as <span className="text-sky-300">{user.email}</span>. Owner Studio edits are restricted strictly to Swastik Subas Pradhan&apos;s authorized owner account.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Workspace */
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Tabs Bar */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#060c1b] px-4 py-2.5">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                const badgeCount =
                  tab.id === 'messages'
                    ? messages.filter((m) => m.status === 'new').length
                    : 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setToast(null);
                    }}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {tab.label}
                    {badgeCount > 0 ? ` (${badgeCount})` : ''}
                  </button>
                );
              })}
            </div>

            {/* Feedback Banner */}
            {toast && (
              <div
                role="status"
                className={`mx-6 mt-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs ${
                  toast.kind === 'success'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  {toast.kind === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                  )}
                  <span>{toast.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="text-slate-300 hover:text-white cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Scrollable Editor Pane */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: IDENTITY & CV */}
              {activeTab === 'identity' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Brand Name</label>
                      <input
                        type="text"
                        value={profileDraft.brandName}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, brandName: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Full Name</label>
                      <input
                        type="text"
                        value={profileDraft.fullName}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, fullName: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Greeting</label>
                      <input
                        type="text"
                        value={profileDraft.greeting}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, greeting: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Tagline</label>
                      <input
                        type="text"
                        value={profileDraft.tagline}
                        onChange={(e) =>
                          setProfileDraft({ ...profileDraft, tagline: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Hero Statement</label>
                    <input
                      type="text"
                      value={profileDraft.heroHeadline}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, heroHeadline: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Hero Introduction</label>
                    <textarea
                      rows={3}
                      value={profileDraft.heroIntro}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, heroIntro: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Rotating Hero Roles (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={rolesText}
                      onChange={(e) => setRolesText(e.target.value)}
                      className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  {/* Uploads: Profile Photo & CV */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-sky-300">Profile Photograph</p>
                      <label className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-4 py-2 text-xs font-medium text-sky-200 cursor-pointer">
                        <Upload className="h-4 w-4" />
                        <span>Upload New Photo (JPG/PNG/WebP)</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleUploadProfilePhoto(e.target.files?.[0])}
                        />
                      </label>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Or paste direct image URL
                        </label>
                        <input
                          type="url"
                          value={profileDraft.profileImageUrl}
                          onChange={(e) =>
                            setProfileDraft({
                              ...profileDraft,
                              profileImageUrl: e.target.value,
                              profileImageFileId: e.target.value ? '' : profileDraft.profileImageFileId,
                            })
                          }
                          placeholder="https://..."
                          className="w-full rounded-lg border border-white/12 bg-[#050914] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-sky-300">Curriculum Vitae (CV)</p>
                      <label className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-4 py-2 text-xs font-medium text-sky-200 cursor-pointer">
                        <Upload className="h-4 w-4" />
                        <span>Upload CV PDF (max 650 KB)</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={(e) => void handleUploadCv(e.target.files?.[0])}
                        />
                      </label>
                      {profileDraft.cvFileName && (
                        <p className="text-xs text-emerald-300">
                          Active CV File: {profileDraft.cvFileName}
                        </p>
                      )}
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Or link external CV (Google Drive / PDF URL)
                        </label>
                        <input
                          type="url"
                          value={profileDraft.cvUrl}
                          onChange={(e) =>
                            setProfileDraft({ ...profileDraft, cvUrl: e.target.value })
                          }
                          placeholder="https://drive.google.com/..."
                          className="w-full rounded-lg border border-white/12 bg-[#050914] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveProfile()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{busy ? 'Saving...' : 'Save Identity & CV'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: MY STORY & TIMELINE */}
              {activeTab === 'story' && (
                <div className="space-y-6">
                  {(
                    [
                      ['whoIAm', 'Who I Am'],
                      ['educationalBackground', 'Educational Background'],
                      ['passions', 'Interests & Passions'],
                      ['mindset', 'Personality & Mindset'],
                      ['ambitions', 'Ambitions'],
                      ['vision', 'Vision for the Future'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-xs text-slate-300 mb-1.5">{label}</label>
                      <textarea
                        rows={3}
                        value={storyDraft[key]}
                        onChange={(e) => setStoryDraft({ ...storyDraft, [key]: e.target.value })}
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  ))}

                  <div className="pt-4 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">Journey Timeline</p>
                      <button
                        type="button"
                        onClick={() =>
                          setStoryDraft({
                            ...storyDraft,
                            timeline: [
                              ...storyDraft.timeline,
                              {
                                id: generateSafeId('tl'),
                                period: 'New Milestone',
                                title: '',
                                subtitle: '',
                                description: '',
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 px-3 py-1.5 text-xs text-sky-200 hover:bg-sky-500/10 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Milestone</span>
                      </button>
                    </div>

                    {storyDraft.timeline.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="rounded-xl border border-white/10 bg-[#050914]/70 p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Period (e.g. 2025)"
                            value={item.period}
                            onChange={(e) => {
                              const next = [...storyDraft.timeline];
                              next[idx] = { ...item, period: e.target.value };
                              setStoryDraft({ ...storyDraft, timeline: next });
                            }}
                            className="rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Milestone Title"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...storyDraft.timeline];
                              next[idx] = { ...item, title: e.target.value };
                              setStoryDraft({ ...storyDraft, timeline: next });
                            }}
                            className="rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Subtitle"
                              value={item.subtitle}
                              onChange={(e) => {
                                const next = [...storyDraft.timeline];
                                next[idx] = { ...item, subtitle: e.target.value };
                                setStoryDraft({ ...storyDraft, timeline: next });
                              }}
                              className="flex-1 rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              aria-label="Remove milestone"
                              onClick={() =>
                                setStoryDraft({
                                  ...storyDraft,
                                  timeline: storyDraft.timeline.filter((_, i) => i !== idx),
                                })
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...storyDraft.timeline];
                            next[idx] = { ...item, description: e.target.value };
                            setStoryDraft({ ...storyDraft, timeline: next });
                          }}
                          className="w-full rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveStory()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{busy ? 'Saving...' : 'Save Story & Timeline'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Institution</label>
                      <input
                        type="text"
                        value={educationDraft.institution}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, institution: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Location</label>
                      <input
                        type="text"
                        value={educationDraft.location}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, location: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Field of Study</label>
                      <input
                        type="text"
                        value={educationDraft.field}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, field: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Degree Program</label>
                      <input
                        type="text"
                        value={educationDraft.degree}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, degree: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">Academic Year</label>
                      <input
                        type="text"
                        value={educationDraft.academicYear}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, academicYear: e.target.value })
                        }
                        placeholder="e.g. 2024 – 2028"
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        Grades / CGPA (optional)
                      </label>
                      <input
                        type="text"
                        value={educationDraft.grades}
                        onChange={(e) =>
                          setEducationDraft({ ...educationDraft, grades: e.target.value })
                        }
                        placeholder="Leave blank if you prefer not to list"
                        className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Coursework & Focus</label>
                    <textarea
                      rows={3}
                      value={educationDraft.coursework}
                      onChange={(e) =>
                        setEducationDraft({ ...educationDraft, coursework: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Highlights</label>
                    <textarea
                      rows={3}
                      value={educationDraft.highlights}
                      onChange={(e) =>
                        setEducationDraft({ ...educationDraft, highlights: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveEducation()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{busy ? 'Saving...' : 'Save Education'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-8">
                  {(
                    [
                      ['personalStrengths', 'Personal Strengths'],
                      ['technicalSkills', 'Technical Foundations'],
                      ['professionalSkills', 'Professional Capabilities'],
                    ] as const
                  ).map(([groupKey, label]) => (
                    <div key={groupKey} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold text-white">{label}</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setSkillsDraft({
                              ...skillsDraft,
                              [groupKey]: [
                                ...skillsDraft[groupKey],
                                { id: generateSafeId('sk'), name: '', summary: '' },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-400/30 px-3 py-1.5 text-xs text-sky-200 hover:bg-sky-500/10 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Skill</span>
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {skillsDraft[groupKey].map((skill, idx) => (
                          <div
                            key={skill.id || idx}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 rounded-xl border border-white/10 bg-[#050914]/70 p-3"
                          >
                            <input
                              type="text"
                              placeholder="Skill name"
                              value={skill.name}
                              onChange={(e) => {
                                const list = [...skillsDraft[groupKey]];
                                list[idx] = { ...skill, name: e.target.value };
                                setSkillsDraft({ ...skillsDraft, [groupKey]: list });
                              }}
                              className="sm:col-span-4 rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Concise description"
                              value={skill.summary}
                              onChange={(e) => {
                                const list = [...skillsDraft[groupKey]];
                                list[idx] = { ...skill, summary: e.target.value };
                                setSkillsDraft({ ...skillsDraft, [groupKey]: list });
                              }}
                              className="sm:col-span-7 rounded-lg border border-white/10 bg-[#081024] px-3 py-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              aria-label="Remove skill"
                              onClick={() =>
                                setSkillsDraft({
                                  ...skillsDraft,
                                  [groupKey]: skillsDraft[groupKey].filter((_, i) => i !== idx),
                                })
                              }
                              className="sm:col-span-1 inline-flex h-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveSkills()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{busy ? 'Saving...' : 'Save Skills'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  {editingProject ? (
                    <div className="space-y-4 rounded-xl border border-sky-400/25 bg-[#050914]/90 p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold text-white">
                          {editingProject.title ? `Edit: ${editingProject.title}` : 'New Project'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Project Title</label>
                          <input
                            type="text"
                            value={editingProject.title}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, title: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Category</label>
                          <select
                            value={editingProject.category}
                            onChange={(e) =>
                              setEditingProject({
                                ...editingProject,
                                category: e.target.value as ProjectCategory,
                              })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          >
                            <option value="aerospace">Aerospace</option>
                            <option value="aeromodelling">Aeromodelling</option>
                            <option value="startup">Startup & Entrepreneurship</option>
                            <option value="team">Team Project</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Your Role</label>
                          <input
                            type="text"
                            value={editingProject.role}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, role: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Date / Timeframe</label>
                          <input
                            type="text"
                            value={editingProject.timeframe}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, timeframe: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Summary</label>
                        <textarea
                          rows={3}
                          value={editingProject.summary}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, summary: e.target.value })
                          }
                          className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Outcomes & Learnings
                        </label>
                        <textarea
                          rows={2}
                          value={editingProject.outcomes}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, outcomes: e.target.value })
                          }
                          className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            External Link (optional)
                          </label>
                          <input
                            type="url"
                            value={editingProject.externalUrl}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, externalUrl: e.target.value })
                            }
                            placeholder="https://..."
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs text-sky-200 cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Cover Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => void handleUploadProjectImage(e.target.files?.[0])}
                            />
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editingProject.isPublished}
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  isPublished: e.target.checked,
                                })
                              }
                            />
                            <span>Published</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="rounded-lg border border-white/15 px-4 py-2 text-xs text-slate-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveProject()}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          <span>Save Project</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-300">
                          Manage aeromodelling builds, startup experiences, and engineering projects.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              id: generateSafeId('proj'),
                              title: '',
                              category: 'aerospace',
                              role: '',
                              timeframe: '',
                              summary: '',
                              outcomes: '',
                              imageUrl: '',
                              imageFileId: '',
                              externalUrl: '',
                              isFeatured: false,
                              isPublished: true,
                              sortOrder: adminProjects.length + 1,
                            })
                          }
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Project</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {adminProjects.map((proj) => (
                          <div
                            key={proj.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#050914]/75 p-4"
                          >
                            <div>
                              <p className="font-display text-base font-semibold text-white">
                                {proj.title}
                              </p>
                              <p className="text-xs text-slate-400">
                                {proj.category} · {proj.isPublished ? 'Published' : 'Draft'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingProject(proj)}
                                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteProject(proj)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 6: CERTIFICATES & ACHIEVEMENTS */}
              {activeTab === 'certificates' && (
                <div className="space-y-6">
                  {editingCert ? (
                    <div className="space-y-4 rounded-xl border border-sky-400/25 bg-[#050914]/90 p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold text-white">
                          {editingCert.title ? `Edit: ${editingCert.title}` : 'Add Certificate or Achievement'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingCert(null)}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Title</label>
                          <input
                            type="text"
                            value={editingCert.title}
                            onChange={(e) =>
                              setEditingCert({ ...editingCert, title: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            Issuing Organization / Event
                          </label>
                          <input
                            type="text"
                            value={editingCert.issuer}
                            onChange={(e) =>
                              setEditingCert({ ...editingCert, issuer: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Category</label>
                          <select
                            value={editingCert.category}
                            onChange={(e) =>
                              setEditingCert({
                                ...editingCert,
                                category: e.target.value as CertificateCategory,
                              })
                            }
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          >
                            <option value="certificate">Certificate</option>
                            <option value="academic">Academic Achievement</option>
                            <option value="competition">Competition Participation</option>
                            <option value="workshop">Workshop</option>
                            <option value="technical">Technical Event</option>
                            <option value="leadership">Leadership Experience</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Date</label>
                          <input
                            type="text"
                            value={editingCert.dateLabel}
                            onChange={(e) =>
                              setEditingCert({ ...editingCert, dateLabel: e.target.value })
                            }
                            placeholder="e.g. March 2026"
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Description</label>
                        <textarea
                          rows={2}
                          value={editingCert.description}
                          onChange={(e) =>
                            setEditingCert({ ...editingCert, description: e.target.value })
                          }
                          className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            Credential Link (optional)
                          </label>
                          <input
                            type="url"
                            value={editingCert.credentialUrl}
                            onChange={(e) =>
                              setEditingCert({ ...editingCert, credentialUrl: e.target.value })
                            }
                            placeholder="https://..."
                            className="w-full rounded-lg border border-white/12 bg-[#081024] px-3 py-2 text-sm text-white"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs text-sky-200 cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Image or PDF</span>
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              className="hidden"
                              onChange={(e) => void handleUploadCertFile(e.target.files?.[0])}
                            />
                          </label>
                          {editingCert.fileName && (
                            <span className="text-xs text-emerald-300 truncate max-w-[180px]">
                              {editingCert.fileName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingCert(null)}
                          className="rounded-lg border border-white/15 px-4 py-2 text-xs text-slate-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveCert()}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          <span>Save Certificate</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-300">
                          Upload certificates (JPG/PNG/WebP or PDF), workshops, and competition records.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCert({
                              id: generateSafeId('cert'),
                              title: '',
                              issuer: '',
                              category: 'certificate',
                              dateLabel: '',
                              description: '',
                              credentialUrl: '',
                              fileId: '',
                              fileType: 'none',
                              fileName: '',
                              isPublished: true,
                              sortOrder: adminCerts.length + 1,
                            })
                          }
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Certificate</span>
                        </button>
                      </div>

                      {adminCerts.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-[#050914]/60 p-8 text-center text-sm text-slate-400">
                          No certificates uploaded yet. Click &ldquo;Add Certificate&rdquo; above to add your first credential.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {adminCerts.map((cert) => (
                            <div
                              key={cert.id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#050914]/75 p-4"
                            >
                              <div>
                                <p className="font-display text-base font-semibold text-white">
                                  {cert.title}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {cert.issuer} · {cert.category}
                                  {cert.fileType !== 'none' ? ` · ${cert.fileType.toUpperCase()} attached` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingCert(cert)}
                                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteCert(cert.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 7: CONNECT & SOCIALS */}
              {activeTab === 'connect' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(
                      [
                        ['fullName', 'Full Name'],
                        ['email', 'Email Address'],
                        ['phone', 'Phone Number'],
                        ['location', 'Location'],
                        ['whatsappUrl', 'WhatsApp URL'],
                        ['linkedinUrl', 'LinkedIn URL'],
                        ['instagramUrl', 'Instagram URL'],
                        ['twitterUrl', 'X (Twitter) URL'],
                        ['threadsUrl', 'Threads URL'],
                        ['personalProfileUrl', 'Personal Profile URL'],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field}>
                        <label className="block text-xs text-slate-300 mb-1.5">{label}</label>
                        <input
                          type="text"
                          value={connectDraft[field]}
                          onChange={(e) =>
                            setConnectDraft({ ...connectDraft, [field]: e.target.value })
                          }
                          className="w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2.5 text-sm text-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveConnect()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{busy ? 'Saving...' : 'Save Contact & Social Links'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 8: PRIVATE CONTACT MESSAGES INBOX */}
              {activeTab === 'messages' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    Private submissions sent through your Digital Connect form.
                  </p>
                  {messages.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#050914]/60 p-8 text-center text-sm text-slate-400">
                      No messages received yet.
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="rounded-xl border border-white/10 bg-[#050914]/80 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-base font-semibold text-white">
                              {msg.subject}
                            </p>
                            <p className="text-xs text-sky-300">
                              {msg.senderName} · {msg.senderEmail} · {msg.createdAtLabel} ·{' '}
                              <span className="capitalize text-slate-300">{msg.status}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {msg.status === 'new' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateContactMessageStatus(msg.id, 'read');
                                  setMessages((prev) =>
                                    prev.map((m) =>
                                      m.id === msg.id ? { ...m, status: 'read' } : m
                                    )
                                  );
                                }}
                                className="rounded-lg border border-sky-400/30 px-3 py-1.5 text-xs text-sky-200 hover:bg-sky-500/15 cursor-pointer"
                              >
                                Mark Read
                              </button>
                            )}
                            <a
                              href={`mailto:${msg.senderEmail}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                              className="rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-medium text-white"
                            >
                              Reply
                            </a>
                            <button
                              type="button"
                              aria-label="Delete message"
                              onClick={async () => {
                                await deleteContactMessage(msg.id);
                                setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                          {msg.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
