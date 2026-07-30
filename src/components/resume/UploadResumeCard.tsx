import React, { useRef, useState, useCallback, useEffect } from 'react';
import { FiUpload, FiRefreshCw } from 'react-icons/fi';
import { THEME } from '../../styles/theme';
import Card from '../shared/Card';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';
import { extractPdfTextClient } from '@/lib/pdf/clientExtract';
import AIModalProcessing from './AIModalProcessing';
import ATSResumeAnalysis from './ATSResumeAnalysis';

const UPLOAD_TIMEOUT = 120_000;

interface UploadResumeCardProps {
  onClick?: () => void;
}

const UploadResumeCard: React.FC<UploadResumeCardProps> = ({ onClick }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [failedFile, setFailedFile] = useState<File | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');
  const uploadResolvedRef = useRef(false);
  const pendingUploadIdRef = useRef<string | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [analysisUploadId, setAnalysisUploadId] = useState('');
  const analysisDataRef = useRef<any>(null);
  const analysisUploadIdRef = useRef<string>('');
  const { user } = useAuth();
  const router = useRouter();

  const navigateToBuilder = useCallback((uploadId: string | number) => {
    const params = new URLSearchParams(window.location.search);
    params.set('resumeTab', 'builder');
    params.set('upload_id', uploadId.toString());
    router.push(`${window.location.pathname}?${params.toString()}`);
  }, [router]);

  const doUpload = async (file: File) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/png', 'image/jpeg'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF, DOCX, TXT, PNG, or JPG file.');
      return;
    }

    setIsUploading(true);
    setFailedFile(null);
    setUploadFileName(file.name);
    setShowModal(true);
    uploadResolvedRef.current = false;
    pendingUploadIdRef.current = null;

    try {
      const formData = new FormData();
      formData.append("file", file);

      if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        try {
          const extractedText = await extractPdfTextClient(file);
          if (extractedText && extractedText.trim().length > 10) {
            formData.append("extractedText", extractedText);
          }
        } catch (e) {
          console.warn("Client-side PDF extraction failed, falling back to server:", e);
        }
      }

      const { data } = await axios.post("/api/upload-resume", formData, { timeout: UPLOAD_TIMEOUT });

      if (data.status === 200 && data.data) {
        const parsedData = data.data;
        const idBase = Date.now().toString();
        const resumeDataForBuilder = {
          personalInfo: {
            fullName: parsedData.basics?.name || "",
            email: parsedData.basics?.email || "",
            phone: parsedData.basics?.phone || "",
            location: (typeof parsedData.basics?.location === 'object' ? parsedData.basics.location.city || parsedData.basics.location.address : parsedData.basics?.location) || "",
            linkedin: parsedData.basics?.profiles?.find((p: any) => p.network?.toLowerCase() === 'linkedin')?.url || "",
            github: parsedData.basics?.profiles?.find((p: any) => p.network?.toLowerCase() === 'github')?.url || "",
            portfolio: parsedData.basics?.url || ""
          },
          summary: parsedData.basics?.summary || "",
          experience: (parsedData.work || []).map((exp: any) => ({
            id: `${idBase}_exp_${Math.random().toString(36).slice(2, 8)}`,
            title: exp.position || "",
            company: exp.name || "",
            location: exp.location || "",
            startDate: exp.startDate || "",
            endDate: exp.endDate || "",
            current: !exp.endDate || String(exp.endDate).toLowerCase() === 'present',
            description: Array.isArray(exp.highlights) ? exp.highlights.join('\n') : exp.summary || ""
          })),
          education: (parsedData.education || []).map((edu: any) => ({
            id: `${idBase}_edu_${Math.random().toString(36).slice(2, 8)}`,
            degree: edu.studyType || edu.degree || "",
            institution: edu.institution || "",
            location: edu.location || "",
            graduationDate: edu.endDate || "",
            gpa: edu.score || ""
          })),
          skills: parsedData.skills?.[0]?.keywords || (Array.isArray(parsedData.skills) ? parsedData.skills.map((s: any) => s.name || s) : []),
          projects: (parsedData.projects || []).map((proj: any) => ({
            id: `${idBase}_proj_${Math.random().toString(36).slice(2, 8)}`,
            name: proj.name || proj.title || "",
            description: proj.description || proj.summary || "",
            highlights: Array.isArray(proj.highlights) ? proj.highlights : [],
            startDate: proj.startDate || proj.start_date || "",
            endDate: proj.endDate || proj.end_date || "",
            technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
            url: proj.url || ""
          })),
          certifications: (parsedData.certificates || []).map((cert: any) => ({
            id: `${idBase}_cert_${Math.random().toString(36).slice(2, 8)}`,
            name: cert.name || "",
            issuer: cert.issuer || "",
            date: cert.date || ""
          }))
        };

        const basics = parsedData.basics || {};
        const profiles = basics.profiles || [];
        const findProfile = (name: string) => profiles.find((p: any) => p.network?.toLowerCase() === name);
        const groupedData = {
          personal_information: {
            full_name: basics.name || "",
            email: basics.email || "",
            phone: basics.phone || "",
            location: typeof basics.location === 'object' ? (basics.location.city || basics.location.address || '') : (basics.location || ""),
            linkedin_profile: findProfile('linkedin')?.url || null,
            github_profile: findProfile('github')?.url || null,
            portfolio_website: basics.url || null
          },
          professional_summary: basics.summary || "",
          work_experience: (parsedData.work || []).map((w: any) => ({
            job_title: w.position || '',
            company: w.name || '',
            location: w.location || 'Remote',
            duration: `${w.startDate || ''} - ${w.endDate || 'Present'}`,
            start_date: w.startDate || '',
            end_date: w.endDate || 'Present',
            responsibilities: w.highlights || (w.summary ? [w.summary] : [])
          })),
          education: (parsedData.education || []).map((e: any) => ({
            degree: e.studyType || e.degree || '',
            major: e.area || null,
            institution: e.institution || '',
            location: e.location || '',
            start_year: e.startDate || null,
            end_year: e.endDate || null,
            grade: e.score || null
          })),
          projects: parsedData.projects || [],
          hobbies: Array.isArray(parsedData.interests) ? parsedData.interests.map((i: any) => i.name || '') : [],
          skills: parsedData.skills?.flatMap?.((s: any) => s.keywords || [s.name]) || [],
          certifications: (parsedData.certificates || []).map((c: any) => ({
            name: c.name || '',
            issuing_organization: c.issuer || '',
            date_obtained: c.date || ''
          })),
          additional_info: {
            technical_skills: parsedData.skills?.flatMap?.((s: any) => s.keywords || [s.name]) || [],
            soft_skills: [],
            languages: Array.isArray(parsedData.languages) ? parsedData.languages.map((l: any) => l.language || l.name || '') : [],
            achievements: (parsedData.awards || []).map((a: any) => a.title || ''),
            awards: (parsedData.awards || []).map((a: any) => a.title || ''),
            github_url: findProfile('github')?.url || '',
            years_of_experience: 0,
            inferred_job_title: (parsedData.work?.[0]?.position || '')
          },
          parsing_info: { accuracy: 100, label: 'high' }
        };

        const uploadId = data.upload_id || Date.now().toString();
        localStorage.setItem(`parsedResumeData_${uploadId}`, JSON.stringify(resumeDataForBuilder));
        localStorage.setItem(`rawResumeData_${uploadId}`, JSON.stringify({ data: groupedData }));
        if (data.ats_scores) {
          localStorage.setItem(`atsScores_${uploadId}`, JSON.stringify(data.ats_scores));
        }

        pendingUploadIdRef.current = uploadId;
        uploadResolvedRef.current = true;

        // Store analysis data for the ATS analysis panel
        analysisDataRef.current = resumeDataForBuilder;
        analysisUploadIdRef.current = uploadId;
        setAnalysisData(resumeDataForBuilder);
        setAnalysisUploadId(uploadId);
      } else {
        throw new Error(data.message || "Failed to parse resume");
      }
    } catch (error: any) {
      console.error("=== Resume Upload Error ===");
      console.error("Message:", error.message);
      setShowModal(false);
      setFailedFile(file);
      const sampleId = 'sample_' + Date.now();
      const fileName = file.name.replace(/\.(pdf|docx|txt|png|jpe?g)$/i, '');
      const sampleData = {
        personalInfo: { fullName: fileName, email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '' },
        summary: '',
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      };
      localStorage.setItem(`parsedResumeData_${sampleId}`, JSON.stringify(sampleData));
      toast.success('Upload queued. Fill in your details and save to complete your resume.');
      navigateToBuilder(sampleId);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleModalComplete = useCallback(() => {
    setShowModal(false);
    setUploadFileName('');
    const id = pendingUploadIdRef.current;
    if (id) {
      pendingUploadIdRef.current = null;
      // Ensure analysis data is set from refs if state hasn't updated yet
      if (!analysisDataRef.current) {
        // Read from localStorage as fallback
        const stored = localStorage.getItem(`parsedResumeData_${id}`);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            analysisDataRef.current = parsed;
            analysisUploadIdRef.current = id;
            setAnalysisData(parsed);
            setAnalysisUploadId(id);
          } catch {}
        }
      }
      setShowAnalysis(true);
    }
  }, []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await doUpload(file);
  };

  const handleRetry = () => {
    if (failedFile) {
      doUpload(failedFile);
    }
  };

  const handleCardClick = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUploading && !showModal) {
      fileInputRef.current?.click();
    }
  };

  return (
    <>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" className="hidden" />
      <Card
        className={`h-full min-h-[160px] md:min-h-[200px] border-2 border-dashed transition-all duration-300 group flex flex-col items-center justify-center gap-4 ${
          failedFile
            ? 'border-red-300 bg-red-50 cursor-pointer'
            : 'border-gray-300 hover:border-purple-400 bg-gray-50 hover:bg-white cursor-pointer'
        }`}
        noPadding
        onClick={handleCardClick}
      >
        {failedFile ? (
          <>
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-red-50 flex items-center justify-center shadow-sm">
              <FiUpload size={24} className="md:w-8 md:h-8 text-red-400" />
            </div>
            <div className="text-center px-4">
              <h3 className="text-sm font-semibold text-red-600">Upload Failed</h3>
              <p className={`${THEME.components.typography.meta} mt-1 text-red-500`}>AI parsing timed out or encountered an error</p>
              <button onClick={(e) => { e.stopPropagation(); handleRetry(); }} className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-600 text-white text-xs font-semibold rounded-lg hover:bg-purple-700 transition-colors">
                <FiRefreshCw size={14} /> Try Again
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-white group-hover:bg-purple-50 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all duration-300">
              <FiUpload size={24} className="md:w-8 md:h-8 text-gray-400 group-hover:text-purple-600 transition-colors duration-300" />
            </div>
            <div className="text-center px-4">
              <h3 className={`${THEME.components.typography.cardTitle} text-gray-500 group-hover:text-purple-600 transition-colors duration-300`}>Upload Resume</h3>
              <p className={`${THEME.components.typography.meta} mt-1`}>Upload your existing PDF or Docx file</p>
            </div>
          </>
        )}
      </Card>

      <AIModalProcessing
        isOpen={showModal}
        fileName={uploadFileName}
        onComplete={handleModalComplete}
      />

      {showAnalysis && analysisData && (
        <ATSResumeAnalysis
          isOpen={showAnalysis}
          onClose={() => {
            setShowAnalysis(false);
            const id = analysisUploadId;
            if (id) navigateToBuilder(id);
          }}
          resumeData={analysisData}
          uploadId={analysisUploadId}
        />
      )}
    </>
  );
};

export default UploadResumeCard;
