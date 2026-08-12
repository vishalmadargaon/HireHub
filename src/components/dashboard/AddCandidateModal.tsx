import React, { useState } from 'react';
import { Candidate, AppTheme } from '../../types';
import { UserPlus, Mail, Phone, Briefcase, GraduationCap, Code2, Upload, FileCheck, CheckCircle2, AlertCircle, X, Stamp, ArrowLeft, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LiquidButton } from '../ui/LiquidButton';

interface AddCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCandidate: (candidate: Candidate) => void;
  availableRoles: string[];
  theme?: AppTheme;
  isEmbeddedView?: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  skills?: string;
  education?: string;
  experience?: string;
  resume?: string;
}

export const AddCandidateModal: React.FC<AddCandidateModalProps> = ({
  isOpen,
  onClose,
  onAddCandidate,
  availableRoles,
  theme = 'dark',
  isEmbeddedView = false
}) => {
  if (!isOpen && !isEmbeddedView) return null;

  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(availableRoles[1] || 'Software Engineer');
  const [skillsInput, setSkillsInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('Fresher');
  const [projects, setProjects] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [envelopePhase, setEnvelopePhase] = useState<'idle' | 'sliding' | 'closing' | 'stamped'>('idle');

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Theme-aware styles
  const modalPanelBg = isDark
    ? 'glass-panel bg-[#090d16]/95 border-white/20 text-white'
    : 'bg-white border-slate-200 text-slate-900 shadow-2xl';

  const inputBg = isDark
    ? 'bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-blue-500/50'
    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white';

  const labelText = isDark ? 'text-white/80' : 'text-slate-700';
  const headerText = isDark ? 'text-white' : 'text-slate-900';
  const subText = isDark ? 'text-white/60' : 'text-slate-500';

  // Inline Validation Helper
  const validateField = (field: string, value: any): string | undefined => {
    switch (field) {
      case 'name':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        return undefined;

      case 'email':
        if (!value.trim()) return 'Email address is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return undefined;

      case 'phone':
        if (!value.trim()) return 'Phone number is required';
        if (value.trim().length < 8) return 'Please enter a valid phone number';
        return undefined;

      case 'skills':
        if (!value.trim()) return 'At least one skill is required';
        return undefined;

      case 'education':
        if (!value.trim()) return 'Education details are required';
        return undefined;

      case 'resume':
        if (!resumeFile) return 'Resume upload (PDF/DOC) is required';
        return undefined;

      default:
        return undefined;
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = field === 'name' ? name : field === 'email' ? email : field === 'phone' ? phone : field === 'skills' ? skillsInput : field === 'education' ? education : '';
    const err = validateField(field, val);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setResumeFile(file);
      setErrors((prev) => ({ ...prev, resume: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nameErr = validateField('name', name);
    const emailErr = validateField('email', email);
    const phoneErr = validateField('phone', phone);
    const skillsErr = validateField('skills', skillsInput);
    const eduErr = validateField('education', education);
    const resumeErr = validateField('resume', resumeFile);

    const newErrors: FormErrors = {
      name: nameErr,
      email: emailErr,
      phone: phoneErr,
      skills: skillsErr,
      education: eduErr,
      resume: resumeErr,
    };

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      skills: true,
      education: true,
      resume: true,
    });

    if (Object.values(newErrors).some((err) => err !== undefined)) {
      return;
    }

    setIsSubmitting(true);
    setEnvelopePhase('sliding');

    setTimeout(() => {
      setEnvelopePhase('closing');
    }, 600);

    setTimeout(() => {
      setEnvelopePhase('stamped');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 1200);

    setTimeout(() => {
      const skillsArray = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const tagsArray = tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase().replace(/\s+/g, '-'))
        .filter((t) => t.length > 0);

      const newCand: Candidate = {
        id: `cand-${Date.now()}`,
        name,
        email,
        phone,
        role,
        experience,
        skills: skillsArray.length > 0 ? skillsArray : ['General'],
        tags: tagsArray,
        education,
        projects: projects || 'Portfolio submitted via application form.',
        resumeUrl: '#',
        resumeFileName: resumeFile ? resumeFile.name : `${name.replace(/\s+/g, '_')}_Resume.pdf`,
        status: 'Applied',
        appliedDate: new Date().toISOString().split('T')[0],
        location: 'Remote / Unspecified'
      };

      onAddCandidate(newCand);
      setIsSubmitting(false);
      setEnvelopePhase('idle');
      onClose();
    }, 2000);
  };

  const content = (
    <div className={`w-full max-w-2xl rounded-3xl border ${modalPanelBg} p-6 sm:p-8 shadow-2xl relative overflow-hidden my-4`}>
      {/* Envelope Submission Overlay Animation */}
      {isSubmitting && (
        <div className="absolute inset-0 z-30 bg-[#090d16] flex flex-col items-center justify-center p-6 space-y-6 animate-in fade-in duration-300">
          <div className="relative w-64 h-44 bg-[#141b2d] rounded-2xl border-2 border-white/20 flex flex-col items-center justify-center shadow-2xl overflow-hidden">
            <div
              className={`absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-blue-600 to-indigo-700 border-b border-white/30 transition-all duration-500 origin-top ${
                envelopePhase === 'closing' || envelopePhase === 'stamped' ? 'scale-y-100' : 'scale-y-0'
              }`}
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
            />

            <div
              className={`w-52 h-28 bg-white rounded-xl p-3 shadow-lg flex flex-col justify-between transition-all duration-500 ${
                envelopePhase === 'sliding' ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-8 opacity-0 scale-95'
              }`}
            >
              <div className="space-y-1 text-black">
                <div className="h-2 w-24 bg-gray-300 rounded" />
                <div className="h-2 w-36 bg-gray-200 rounded" />
              </div>
              <div className="text-[10px] text-gray-500 font-mono text-right">HIREME PIPELINE</div>
            </div>

            {envelopePhase === 'stamped' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs animate-in zoom-in-50 duration-300">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-black flex items-center justify-center font-black shadow-2xl border-2 border-white animate-bounce">
                  <Stamp className="w-8 h-8 text-black" />
                </div>
              </div>
            )}
          </div>

          <p className="text-sm font-mono font-bold text-white tracking-widest uppercase">
            {envelopePhase === 'stamped' ? 'Candidate Registered in HireMe!' : 'Sealing Candidate Application...'}
          </p>
        </div>
      )}

      {/* Prominent Return / Header Navigation Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-blue-500/20 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>

          <div>
            <h3 className={`text-base font-bold ${headerText} flex items-center gap-2`}>
              <UserPlus className="w-4 h-4 text-blue-500" />
              Add New Candidate
            </h3>
            <p className={`text-xs ${subText}`}>Register candidate profile directly into HireMe pipeline.</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors"
          title="Close & Return"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-4 text-xs mt-6">
        {/* Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <UserPlus className="w-3.5 h-3.5 text-blue-500" /> Full Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (touched.name) setErrors((prev) => ({ ...prev, name: validateField('name', e.target.value) }));
              }}
              onBlur={() => handleBlur('name')}
              placeholder="e.g. Vikramaditya Rao"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg} ${
                errors.name && touched.name ? 'border-rose-500/80 bg-rose-500/5' : ''
              }`}
            />
            {errors.name && touched.name && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Mail className="w-3.5 h-3.5 text-amber-500" /> Email Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (touched.email) setErrors((prev) => ({ ...prev, email: validateField('email', e.target.value) }));
              }}
              onBlur={() => handleBlur('email')}
              placeholder="e.g. vikram@example.com"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg} ${
                errors.email && touched.email ? 'border-rose-500/80 bg-rose-500/5' : ''
              }`}
            />
            {errors.email && touched.email && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.email}
              </p>
            )}
          </div>
        </div>

        {/* Phone & Role */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Phone className="w-3.5 h-3.5 text-emerald-500" /> Phone Number *
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (touched.phone) setErrors((prev) => ({ ...prev, phone: validateField('phone', e.target.value) }));
              }}
              onBlur={() => handleBlur('phone')}
              placeholder="e.g. +91 98765 43210"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg} ${
                errors.phone && touched.phone ? 'border-rose-500/80 bg-rose-500/5' : ''
              }`}
            />
            {errors.phone && touched.phone && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.phone}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Briefcase className="w-3.5 h-3.5 text-purple-500" /> Target Role *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${
                isDark ? 'bg-[#121826] border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              {availableRoles.filter((r) => r !== 'All').map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Skills & Experience */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Code2 className="w-3.5 h-3.5 text-cyan-500" /> Key Skills (Comma Separated) *
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => {
                setSkillsInput(e.target.value);
                if (touched.skills) setErrors((prev) => ({ ...prev, skills: validateField('skills', e.target.value) }));
              }}
              onBlur={() => handleBlur('skills')}
              placeholder="e.g. React, TypeScript, Node.js, AWS"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg} ${
                errors.skills && touched.skills ? 'border-rose-500/80 bg-rose-500/5' : ''
              }`}
            />
            {errors.skills && touched.skills && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.skills}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" /> Experience Level *
            </label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${
                isDark ? 'bg-[#121826] border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="Fresher">Fresher (0 yrs)</option>
              <option value="1-2 yrs">1-2 yrs</option>
              <option value="2 yrs">2 yrs</option>
              <option value="3-5 yrs">3-5 yrs</option>
              <option value="5+ yrs">5+ yrs</option>
            </select>
          </div>
        </div>

        {/* Education & Custom Tags */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <GraduationCap className="w-3.5 h-3.5 text-teal-500" /> Education Background *
            </label>
            <input
              type="text"
              value={education}
              onChange={(e) => {
                setEducation(e.target.value);
                if (touched.education) setErrors((prev) => ({ ...prev, education: validateField('education', e.target.value) }));
              }}
              onBlur={() => handleBlur('education')}
              placeholder="e.g. B.Tech in CS, IIT Bombay (2025)"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg} ${
                errors.education && touched.education ? 'border-rose-500/80 bg-rose-500/5' : ''
              }`}
            />
            {errors.education && touched.education && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.education}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Tag className="w-3.5 h-3.5 text-emerald-500" /> Profile Custom Tags (Comma Separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. urgent, referral, remote-only"
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${inputBg}`}
            />
          </div>
        </div>

        {/* Drag & Drop Resume Upload */}
        <div className="space-y-1">
          <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
            <Upload className="w-3.5 h-3.5 text-blue-500" /> Resume Upload (PDF / DOC) *
          </label>

          <div className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer ${
            resumeFile
              ? 'border-emerald-500 bg-emerald-500/10'
              : errors.resume && touched.resume
              ? 'border-rose-500 bg-rose-500/10'
              : isDark
              ? 'border-white/20 bg-white/5 hover:border-white/40'
              : 'border-slate-300 bg-slate-50 hover:border-slate-400'
          }`}>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />

            {resumeFile ? (
              <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                <FileCheck className="w-5 h-5" />
                <span>{resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)</span>
              </div>
            ) : (
              <div className={`space-y-1 ${subText}`}>
                <Upload className="w-6 h-6 mx-auto opacity-60" />
                <p className="text-xs">Drag & drop candidate CV or <span className="text-blue-500 underline font-semibold">Browse file</span></p>
                <p className="text-[10px] opacity-60">Supports .PDF, .DOC, .DOCX up to 10MB</p>
              </div>
            )}
          </div>
          {errors.resume && touched.resume && (
            <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
              <AlertCircle className="w-3 h-3" /> {errors.resume}
            </p>
          )}
        </div>

        {/* Submit Actions Bar */}
        <div className="pt-4 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel & Return</span>
          </button>

          <LiquidButton
            type="submit"
            variant="silver"
            label="Register Candidate"
            icon={<CheckCircle2 className="w-4 h-4" />}
          />
        </div>
      </form>
    </div>
  );

  if (isEmbeddedView) {
    return <div className="w-full flex justify-center py-4">{content}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      {content}
    </div>
  );
};
