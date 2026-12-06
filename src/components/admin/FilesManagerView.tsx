import React from 'react';
import { FolderKanban, FileText, Image as ImageIcon, Video, Upload, Download, Trash2 } from 'lucide-react';

export const FilesManagerView: React.FC = () => {
  const files = [
    {
      id: 'f1',
      name: 'بروشور-شقق-لوران-البحرية-2026.pdf',
      type: 'pdf',
      size: '4.8 MB',
      updatedAt: '2026-08-19',
      downloads: 142
    },
    {
      id: 'f2',
      name: 'صور-تشطيبات-فيلات-كينج-مريوط.zip',
      type: 'image',
      size: '28.5 MB',
      updatedAt: '2026-08-18',
      downloads: 89
    },
    {
      id: 'f3',
      name: 'فيديو-معاينة-واقعية-سموحة.mp4',
      type: 'video',
      size: '14.2 MB',
      updatedAt: '2026-08-17',
      downloads: 210
    },
    {
      id: 'f4',
      name: 'جدول-أقساط-وحدات-المول-التجاري.pdf',
      type: 'pdf',
      size: '1.2 MB',
      updatedAt: '2026-08-16',
      downloads: 65
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 text-cyan-400">
            <FolderKanban className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">إدارة الملفات والمرفقات (Media & Files Manager)</h2>
            <p className="text-xs text-[#94a3b8]">رفع البروشورات، الفيديوهات، وملفات الـ PDF لإرفاقها آلياً في رسائل WhatsApp.</p>
          </div>
        </div>

        <button className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>رفع ملف جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {files.map((file) => (
          <div key={file.id} className="bg-[#0f1017] border border-white/[0.08] hover:border-cyan-500/40 rounded-2xl p-4 space-y-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              {file.type === 'pdf' ? <FileText className="w-5 h-5" /> : file.type === 'video' ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-xs font-black text-white truncate" title={file.name}>{file.name}</h3>
              <div className="text-[10px] text-[#94a3b8] mt-1 flex justify-between">
                <span>{file.size}</span>
                <span>{file.downloads} إرسال</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
