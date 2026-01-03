
import React, { useState } from 'react';
import { processLectureContent } from './geminiService';
import { ProcessedLecture, ContentStatus } from './types';
import { LectureCard } from './components/LectureCard';
import { TermDisplay } from './components/TermDisplay';

const App: React.FC = () => {
  const [status, setStatus] = useState<ContentStatus>(ContentStatus.IDLE);
  const [lecture, setLecture] = useState<ProcessedLecture | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus(ContentStatus.UPLOADING);
    const reader = new FileReader();
    
    if (file.type.startsWith('image/')) {
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        try {
          setStatus(ContentStatus.PROCESSING);
          const result = await processLectureContent("يرجى تحليل هذه المحاضرة بدقة.", base64);
          setLecture(result);
          setStatus(ContentStatus.READY);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'عذراً، حدث خطأ غير متوقع.');
          setStatus(ContentStatus.ERROR);
        }
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        setInputText(text);
        try {
          setStatus(ContentStatus.PROCESSING);
          const result = await processLectureContent(text);
          setLecture(result);
          setStatus(ContentStatus.READY);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'فشل في تحليل محتوى النص.');
          setStatus(ContentStatus.ERROR);
        }
      };
      reader.readAsText(file);
    }
  };

  const processManualText = async () => {
    if (!inputText.trim()) return;
    try {
      setStatus(ContentStatus.PROCESSING);
      const result = await processLectureContent(inputText);
      setLecture(result);
      setStatus(ContentStatus.READY);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في معالجة النص اليدوي.');
      setStatus(ContentStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      <header className="sticky top-0 z-50 glass shadow-sm px-8 py-5 flex justify-between items-center border-b border-slate-200/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-indigo-200 float-animation">
            ذ
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">المحاضرة الذكية</h1>
            <p className="text-[10px] text-indigo-500 font-sans tracking-[0.2em] uppercase font-bold">Smart Analysis Engine</p>
          </div>
        </div>

        {status === ContentStatus.READY && (
          <button 
            onClick={() => { setLecture(null); setStatus(ContentStatus.IDLE); setInputText(''); }}
            className="text-sm font-bold bg-slate-900 text-white px-6 py-2.5 rounded-2xl hover:bg-indigo-600 transition-all shadow-lg hover:shadow-indigo-200"
          >
            تحميل محاضرة جديدة
          </button>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-16">
        {status === ContentStatus.IDLE && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center animate-in fade-in duration-1000">
            <div className="relative mb-12">
              <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center text-6xl border border-slate-50 float-animation">
                🧠
              </div>
              <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-xl animate-bounce">
                ✨
              </div>
            </div>
            
            <h2 className="text-5xl font-black text-slate-900 mb-6 tracking-tight leading-tight">
              حول محاضرتك إلى <span className="text-indigo-600">تجربة تفاعلية</span>
            </h2>
            <p className="text-xl text-slate-500 mb-16 max-w-2xl leading-relaxed font-medium">
              نظام ذكاء اصطناعي مخصص للطلاب، يقوم بتحليل المحاضرات، ترجمة المصطلحات، وتحديد أهم نقاط الامتحانات.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
              <label className="flex flex-col items-center justify-center p-12 border-4 border-dashed border-slate-200 rounded-[3rem] hover:border-indigo-500 hover:bg-indigo-50/50 transition-all cursor-pointer group bg-white shadow-sm">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                  📂
                </div>
                <span className="text-xl font-bold text-slate-800 mb-2">رفع الملفات</span>
                <span className="text-sm text-slate-400 font-medium">صور، نصوص، أو ملفات PDF</span>
                <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.txt,.jpg,.jpeg,.png" />
              </label>

              <div className="flex flex-col p-12 border-2 border-slate-100 rounded-[3rem] bg-white shadow-2xl shadow-slate-200/50">
                 <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="أو الصق محتوى المحاضرة هنا..."
                    className="w-full h-40 p-6 bg-slate-50 border-none rounded-[2rem] text-right resize-none focus:ring-4 focus:ring-indigo-500/10 mb-6 text-lg font-medium"
                 />
                 <button 
                  onClick={processManualText}
                  disabled={!inputText.trim()}
                  className="w-full bg-slate-900 text-white font-bold py-5 rounded-2xl shadow-xl shadow-slate-200 hover:bg-indigo-600 disabled:opacity-50 transition-all text-lg"
                 >
                  بدء التحليل الذكي
                 </button>
              </div>
            </div>
          </div>
        )}

        {status === ContentStatus.PROCESSING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
            <div className="relative w-32 h-32 mb-12">
              <div className="absolute inset-0 border-[12px] border-indigo-100 rounded-[2.5rem]"></div>
              <div className="absolute inset-0 border-[12px] border-indigo-600 rounded-[2.5rem] border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-3xl">⚡</div>
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">يتم الآن تشريح المحاضرة...</h3>
            <p className="text-slate-500 text-lg font-medium">يقوم المحرك باستخراج المفاهيم وترجمتها بدقة</p>
          </div>
        )}

        {status === ContentStatus.READY && lecture && (
          <div className="animate-in fade-in slide-in-from-bottom-20 duration-1000 ease-out">
            <div className="mb-24 text-center">
              <TermDisplay pair={lecture.mainTitle} size="xl" className="mb-10" />
              <div className="max-w-3xl mx-auto p-10 rounded-[3rem] glass shadow-2xl border-indigo-50 relative">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl">
                  ملخص المحاضرة
                </div>
                <p className="text-2xl text-slate-700 leading-relaxed font-medium italic">
                  "{lecture.summary}"
                </p>
              </div>
            </div>

            <div className="space-y-16">
              {lecture.sections.map((section) => (
                <LectureCard key={section.id} section={section} />
              ))}
            </div>

            <div className="mt-32 p-16 bg-slate-900 rounded-[4rem] text-white relative overflow-hidden group shadow-3xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/30 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                <div className="relative z-10 text-center">
                  <div className="text-6xl mb-8">🚀</div>
                  <h3 className="text-4xl font-black mb-6">انتهت الجولة التعليمية!</h3>
                  <p className="text-indigo-200/70 mb-12 text-xl max-w-xl mx-auto font-medium">
                    لقد قمنا بتحليل كافة الجوانب الأساسية المذكورة في المحاضرة. هل تود طباعة هذا الملخص؟
                  </p>
                  <button 
                    onClick={() => window.print()}
                    className="bg-white text-slate-900 font-bold px-12 py-5 rounded-[2rem] hover:scale-105 transition-all duration-500 flex items-center gap-4 mx-auto shadow-2xl text-xl"
                  >
                    <span>🖨️</span>
                    استخراج نسخة PDF
                  </button>
                </div>
            </div>
          </div>
        )}

        {status === ContentStatus.ERROR && (
          <div className="bg-white border-2 border-red-100 p-16 rounded-[3.5rem] text-center shadow-2xl animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center text-5xl mx-auto mb-8">⚠️</div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">عذراً، واجهنا مشكلة</h3>
            <p className="text-slate-500 text-lg mb-10 max-w-md mx-auto leading-relaxed">{error}</p>
            <button 
              onClick={() => setStatus(ContentStatus.IDLE)}
              className="bg-red-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-red-700 shadow-xl shadow-red-100 transition-all"
            >
              العودة للبداية
            </button>
          </div>
        )}
      </main>

      <footer className="fixed bottom-8 left-1/2 -translate-x-1/2 glass px-8 py-4 rounded-3xl shadow-2xl border border-white/50 z-40 backdrop-blur-xl">
        <p className="text-sm font-bold text-slate-600 flex items-center gap-3">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
            محرك التحليل: 
            <span className="text-indigo-600 font-black">Gemini 3 Pro</span>
          </span>
          <span className="w-1 h-6 bg-slate-200 rounded-full"></span>
          <span>المصدر: <span className="text-slate-900 underline decoration-indigo-300 decoration-2 underline-offset-4">نص المحاضرة فقط</span></span>
        </p>
      </footer>
    </div>
  );
};

export default App;
