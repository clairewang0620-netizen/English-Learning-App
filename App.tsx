import React, { useState, useEffect, useRef } from 'react';
import { VOCABULARY_GROUPS, ARTICLES } from './data';
import { Category, ArticleCategory, Word, Group, Article } from './types';
import { speak, stopSpeech, isSpeaking } from './services/audioService';

// --- Icons ---
const SpeakerIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

const ApplauseIcon = () => (
  <span className="text-4xl animate-bounce">👏</span>
);

// --- Sub-components ---

const Header: React.FC<{ activeTab: string; setTab: (t: string) => void }> = ({ activeTab, setTab }) => (
  <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
    <div className="max-w-6xl mx-auto flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">A</div>
        <h1 className="text-xl font-bold text-slate-800">Apex English</h1>
      </div>
      <nav className="flex space-x-1 md:space-x-4">
        {[
          { id: 'vocab', label: '单词学习' },
          { id: 'dictation', label: '单词听写' },
          { id: 'reading', label: '精选外刊' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { stopSpeech(); setTab(tab.id); }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  </header>
);

// --- Modules ---

const VocabularyModule: React.FC = () => {
  const [view, setView] = useState<'groups' | 'list' | 'card'>('groups');
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [filteredWords, setFilteredWords] = useState<Word[]>([]);
  const [showEnDef, setShowEnDef] = useState(false);

  const categories: Category[] = ['CET-4', 'CET-6', 'TEM-4', 'TEM-8', 'IELTS', '商务', '金融', '科技', '文化', '社交', '通用', '其他'];

  useEffect(() => {
    setShowEnDef(false);
  }, [currentWordIndex, selectedGroup, selectedCategory, view]);

  if (view === 'groups') {
    return (
      <div className="p-4 max-w-4xl mx-auto space-y-8">
        <section>
          <h2 className="text-lg font-bold mb-4 flex items-center text-slate-700">
            <span className="w-1.5 h-6 bg-indigo-600 rounded-full mr-2"></span>
            学习单元 (Groups)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VOCABULARY_GROUPS.map((g, idx) => (
              <button
                key={g.id}
                onClick={() => { setSelectedGroup(g); setFilteredWords(g.words); setView('list'); }}
                className="p-6 bg-white border border-slate-200 rounded-2xl text-left hover:shadow-md transition-all group"
              >
                <div className="text-emerald-600 font-bold mb-1 text-sm">Group {idx + 1}</div>
                <div className="text-xl font-bold text-slate-800">{g.name}</div>
                <div className="text-slate-400 text-sm mt-4 flex justify-between items-center">
                  <span>{g.words.length} Words</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-4 flex items-center text-slate-700">
            <span className="w-1.5 h-6 bg-emerald-500 rounded-full mr-2"></span>
            分类筛选 (Categories)
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  const allWords = VOCABULARY_GROUPS.flatMap(g => g.words);
                  const filtered = allWords.filter(w => w.categories.includes(cat as Category));
                  setFilteredWords(filtered);
                  setSelectedCategory(cat as Category);
                  setView('list');
                }}
                className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-medium hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (view === 'list') {
    const groupIdx = selectedGroup ? VOCABULARY_GROUPS.findIndex(g => g.id === selectedGroup.id) + 1 : 0;
    return (
      <div className="p-4 max-w-3xl mx-auto">
        <button onClick={() => { setView('groups'); setSelectedCategory(null); }} className="mb-6 text-slate-500 flex items-center text-sm font-medium">
          <span className="mr-1">←</span> 返回目录
        </button>
        <h2 className="text-2xl font-bold mb-6 text-slate-800">
          <span className="text-emerald-600 mr-2">{selectedCategory ? `分类: ${selectedCategory}` : `Group ${groupIdx}`}</span>
          <span className="text-slate-800">{!selectedCategory && selectedGroup?.name}</span>
          <span className="ml-3 text-sm font-normal text-slate-400">({filteredWords.length} 词)</span>
        </h2>
        <div className="space-y-3">
          {filteredWords.map((word, idx) => (
            <div 
              key={word.id}
              onClick={() => { setCurrentWordIndex(idx); setView('card'); }}
              className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-indigo-300 cursor-pointer transition-colors group"
            >
              <div>
                <div className="text-lg font-bold text-slate-800">{word.en}</div>
                <div className="text-slate-500 font-serif text-sm italic">{word.ipa}</div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-slate-600 text-sm text-right hidden sm:block">{word.cn}</div>
                <button 
                  onClick={(e) => { e.stopPropagation(); speak(word.en); }}
                  className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors"
                >
                  <SpeakerIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'card') {
    const word = filteredWords[currentWordIndex];
    // Find the original group index for this word
    const originalGroup = VOCABULARY_GROUPS.find(g => g.words.some(w => w.id === word.id));
    const groupIdx = VOCABULARY_GROUPS.findIndex(g => g.id === originalGroup?.id) + 1;
    
    return (
      <div className="p-4 max-w-2xl mx-auto h-[calc(100vh-100px)] flex flex-col">
        <button onClick={() => setView('list')} className="mb-4 text-slate-500 flex items-center text-sm">
          <span className="mr-1">←</span> 返回列表
        </button>
        
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
          <div className="bg-indigo-600 p-8 text-white text-center relative">
            {/* Unified Group Label: Emerald Green, format "Group X" */}
            <div className="absolute top-4 left-6 text-xs font-bold text-emerald-400">Group {groupIdx}</div>
            <div className="text-sm font-bold opacity-60 mb-2">{currentWordIndex + 1} / {filteredWords.length}</div>
            <h3 className="text-5xl font-black mb-2">{word.en}</h3>
            <p className="text-xl font-serif italic opacity-90">{word.ipa}</p>
            <button 
              onClick={() => speak(word.en)}
              className="mt-6 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 rounded-full mx-auto flex items-center justify-center text-2xl transition-all shadow-lg"
            >
              <SpeakerIcon className="w-8 h-8" />
            </button>
          </div>

          <div className="p-8 space-y-6 overflow-y-auto">
            <section>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">中文释义</h4>
              <p className="text-2xl font-bold text-slate-800">{word.cn}</p>
            </section>

            {word.definitionEn && (
              <section className="border-t border-slate-100 pt-4">
                <button 
                  onClick={() => setShowEnDef(!showEnDef)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center transition-colors"
                >
                  <span className={`mr-2 transform transition-transform duration-200 ${showEnDef ? 'rotate-90' : ''}`}>▶</span>
                  English Explanation
                </button>
                {showEnDef && (
                  <div className="mt-3 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50 animate-in fade-in slide-in-from-top-1 duration-200">
                    <p className="text-sm text-slate-600 leading-relaxed italic font-serif">
                      {word.definitionEn}
                    </p>
                  </div>
                )}
              </section>
            )}

            <section className="space-y-6 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">双语例句</h4>
              {word.sentences.map((s, i) => (
                <div key={i} className="bg-slate-50 p-4 rounded-2xl space-y-2 relative group border border-slate-100">
                  <p className="text-slate-800 font-medium leading-relaxed pr-10">{s.en}</p>
                  <p className="text-slate-500 text-sm">{s.cn}</p>
                  <button 
                    onClick={() => speak(s.en)}
                    className="absolute top-4 right-4 w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <SpeakerIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </section>
          </div>

          <div className="p-4 border-t border-slate-100 grid grid-cols-2 gap-4">
            <button 
              disabled={currentWordIndex === 0}
              onClick={() => { stopSpeech(); setCurrentWordIndex(i => i - 1); }}
              className="py-4 rounded-2xl bg-slate-100 text-slate-600 font-bold disabled:opacity-30 hover:bg-slate-200 transition-colors"
            >
              PREV
            </button>
            <button 
              disabled={currentWordIndex === filteredWords.length - 1}
              onClick={() => { stopSpeech(); setCurrentWordIndex(i => i + 1); }}
              className="py-4 rounded-2xl bg-indigo-600 text-white font-bold disabled:opacity-30 hover:bg-indigo-700 transition-colors"
            >
              NEXT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

const DictationModule: React.FC = () => {
  const [view, setView] = useState<'groups' | 'quiz' | 'errors'>('groups');
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [errorSet, setErrorSet] = useState<Word[]>([]);
  const lastViewRef = useRef<'groups' | 'quiz'>('groups');

  useEffect(() => {
    const saved = localStorage.getItem('error_set');
    if (saved) setErrorSet(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('error_set', JSON.stringify(errorSet));
  }, [errorSet]);

  const handleCheck = () => {
    const currentWord = selectedGroup!.words[currentIndex];
    if (userInput.trim().toLowerCase() === currentWord.en.toLowerCase()) {
      setStatus('correct');
    } else {
      setStatus('wrong');
      if (!errorSet.find(w => w.id === currentWord.id)) {
        setErrorSet([...errorSet, currentWord]);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < selectedGroup!.words.length - 1) {
      setCurrentIndex(i => i + 1);
      setUserInput('');
      setStatus('idle');
      setShowHint(false);
    } else {
      setView('groups');
    }
  };

  const BackToDictationBtn = () => (
    <button 
      onClick={() => { stopSpeech(); setView('groups'); }} 
      className="absolute top-4 left-4 text-slate-400 hover:text-indigo-600 font-bold flex items-center text-sm z-10"
    >
      ← 返回听写目录
    </button>
  );

  if (view === 'groups') {
    return (
      <div className="p-4 max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">单词听写</h2>
          <button 
            onClick={() => { lastViewRef.current = 'groups'; setView('errors'); }}
            className="flex items-center px-4 py-2 bg-rose-50 text-rose-600 rounded-full font-bold text-sm hover:bg-rose-100 transition-colors"
          >
            错题集 ({errorSet.length})
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {VOCABULARY_GROUPS.map((g, idx) => (
            <button
              key={g.id}
              onClick={() => { setSelectedGroup(g); setCurrentIndex(0); setView('quiz'); setStatus('idle'); setUserInput(''); setShowHint(false); }}
              className="p-6 bg-white border border-slate-200 rounded-2xl flex items-center justify-between hover:border-indigo-400 group transition-all text-left"
            >
              <div>
                <div className="font-bold text-lg text-emerald-600">Group {idx + 1}</div>
                <div className="text-sm text-slate-400 mt-1">{g.words.length} 个单词</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                ▶
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'quiz') {
    const word = selectedGroup!.words[currentIndex];
    const groupIdx = VOCABULARY_GROUPS.findIndex(g => g.id === selectedGroup!.id) + 1;
    return (
      <div className="p-4 max-w-xl mx-auto space-y-6 h-[80vh] flex flex-col justify-center relative">
        <BackToDictationBtn />

        <div className="text-center space-y-2 mt-12">
          <div className="text-emerald-600 font-bold uppercase tracking-widest text-xs">
            {selectedGroup!.id === 'errors' ? '错题集' : `Group ${groupIdx}`}
          </div>
          <div className="text-slate-400 text-xs font-bold">{currentIndex + 1} / {selectedGroup!.words.length}</div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6 relative">
          <div className="flex justify-center">
            <button 
              onClick={() => speak(word.en)}
              className="w-24 h-24 bg-emerald-500 rounded-full text-white hover:scale-105 transition-transform shadow-lg shadow-emerald-100 flex items-center justify-center"
            >
              <SpeakerIcon className="w-12 h-12" />
            </button>
          </div>

          <div className="space-y-4">
            <input 
              type="text"
              autoFocus
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="请输入拼写..."
              className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 text-center text-2xl font-bold focus:border-indigo-500 focus:outline-none transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && status === 'idle' && handleCheck()}
            />
            
            <div className="flex justify-between">
              <button onClick={() => setShowHint(!showHint)} className="text-indigo-600 text-sm font-bold">
                {showHint ? "隐藏提示" : "显示中文提示"}
              </button>
              {showHint && <div className="text-slate-500 font-medium">{word.cn}</div>}
            </div>
          </div>

          {status === 'correct' && (
            <div className="p-8 bg-emerald-50 text-emerald-700 rounded-2xl text-center space-y-3">
              <ApplauseIcon />
              <div className="font-black text-3xl">Bravo</div>
            </div>
          )}

          {status === 'wrong' && (
            <div className="p-6 bg-rose-50 text-rose-700 rounded-2xl text-center space-y-2">
              <div className="font-black text-3xl">{word.en}</div>
              <div className="font-bold opacity-80">{word.cn}</div>
              <div className="text-xs font-bold bg-rose-200 text-rose-800 px-3 py-1 rounded-full inline-block mt-2">
                已自动加入错题集
              </div>
              <button 
                onClick={() => { lastViewRef.current = 'quiz'; setView('errors'); }}
                className="block w-full mt-4 py-2 text-sm font-bold text-rose-600 hover:underline"
              >
                进入错题集，加强记忆 →
              </button>
            </div>
          )}

          <div className="pt-4">
            {status === 'idle' ? (
              <button 
                onClick={handleCheck}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 shadow-md transition-all"
              >
                提交检查
              </button>
            ) : (
              <button 
                onClick={handleNext}
                className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black hover:bg-slate-900 shadow-md transition-all"
              >
                下一个
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'errors') {
    return (
      <div className="p-4 max-w-3xl mx-auto space-y-6 relative">
        <div className="flex items-center space-x-4 mb-4">
          <button onClick={() => setView(lastViewRef.current)} className="text-slate-500 font-bold text-sm">← 返回上一页</button>
          <h2 className="text-2xl font-bold text-rose-600">错题强化集</h2>
        </div>
        {errorSet.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 text-slate-400">
            暂无错题，继续加油！
          </div>
        ) : (
          <div className="space-y-3">
            {errorSet.map(word => (
              <div key={word.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold text-slate-800">{word.en}</div>
                  <div className="text-slate-500 text-sm">{word.cn}</div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => speak(word.en)} className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600"><SpeakerIcon /></button>
                  <button 
                    onClick={() => setErrorSet(errorSet.filter(w => w.id !== word.id))}
                    className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
            <button 
              onClick={() => {
                const dummyGroup: Group = { id: 'errors', name: '错题集', words: errorSet };
                setSelectedGroup(dummyGroup);
                setCurrentIndex(0);
                setStatus('idle');
                setView('quiz');
              }}
              className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black mt-6 shadow-lg shadow-rose-100"
            >
              重新测试错题集
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
};

const ReadingModule: React.FC = () => {
  const [view, setView] = useState<'list' | 'article'>('list');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | 'ALL'>('ALL');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeTranslations, setActiveTranslations] = useState<Record<number, boolean>>({});

  const [shadowingIdx, setShadowingIdx] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [shadowingFeedback, setShadowingFeedback] = useState<{ speed: string; pauses: string; note: string } | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);

  const filteredArticles = selectedCategory === 'ALL' 
    ? ARTICLES 
    : ARTICLES.filter(a => a.category === selectedCategory);

  const startShadowing = async (idx: number, text: string) => {
    stopSpeech();
    setShadowingIdx(idx);
    setRecordedUrl(null);
    setShadowingFeedback(null);
    setRecording(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedUrl(URL.createObjectURL(blob));
        const durationSec = (Date.now() - startTimeRef.current) / 1000;
        const wordCount = text.split(' ').length;
        const wpm = (wordCount / durationSec) * 60;
        setShadowingFeedback({
          speed: wpm > 130 ? "语速过快，注意清晰度" : wpm < 70 ? "语速较慢，可以尝试加快连读" : "语速接近母语节奏",
          pauses: durationSec > (wordCount * 0.8) ? "句中停顿略多，可以优化意群连接" : "节奏感良好，停顿自然",
          note: "建议关注长难句的重音落点。"
        });
        setRecording(false);
      };
      startTimeRef.current = Date.now();
      recorder.start();
    } catch (err) {
      console.error("Shadowing recording failed", err);
      setRecording(false);
      setShadowingIdx(null);
    }
  };

  const stopShadowing = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
  };

  if (view === 'list') {
    return (
      <div className="p-4 max-w-4xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-slate-800">精选外刊</h2>
        <div className="flex flex-wrap gap-2">
          {['ALL', '商业', '科技', '社会', '文化', '教育', '其他'].map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat as any)} className={`px-4 py-1.5 rounded-full text-sm font-medium border ${selectedCategory === cat ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>{cat === 'ALL' ? '全部' : cat}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map(art => (
            <div key={art.id} onClick={() => { setSelectedArticle(art); setView('article'); }} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group">
              <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded">{art.category}</span>
              <h3 className="text-xl font-bold text-slate-800 mt-2 mb-4 group-hover:text-indigo-600">{art.title}</h3>
              <div className="flex justify-between items-center text-slate-400 text-sm">
                <span>{art.paragraphs.length} 段落</span>
                <span className="font-bold">READ →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-3xl mx-auto space-y-6 pb-24">
      <button onClick={() => setView('list')} className="text-slate-500 font-bold text-sm">← 返回目录</button>
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-500">发音语速:</span>
        <div className="flex space-x-2">
          {[{ label: '慢速', val: 0.6 }, { label: '正常', val: 1.0 }, { label: '快速', val: 1.4 }].map(r => (
            <button key={r.val} onClick={() => { setSpeechRate(r.val); stopSpeech(); }} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${speechRate === r.val ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{r.label}</button>
          ))}
        </div>
      </div>
      <article className="space-y-8 bg-white p-8 md:p-12 rounded-[2rem] border border-slate-200 shadow-sm">
        <header className="space-y-4">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-black rounded-full uppercase">{selectedArticle?.category}</span>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 leading-tight">{selectedArticle?.title}</h1>
          <button onClick={() => speak(selectedArticle!.paragraphs.map(p => p.en).join(' '), speechRate)} className="flex items-center space-x-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-4 py-2 rounded-full"><SpeakerIcon className="w-4 h-4" /> <span>播放全文音频</span></button>
        </header>
        <div className="space-y-12">
          {selectedArticle?.paragraphs.map((p, idx) => (
            <div key={idx} className="space-y-4 relative group border-l-4 border-slate-100 pl-6 hover:border-indigo-400 transition-colors">
              <p className="text-lg text-slate-700 leading-relaxed font-serif">{p.en}</p>
              {activeTranslations[idx] && <p className="text-slate-500 text-base leading-relaxed animate-in fade-in duration-300 bg-slate-50 p-3 rounded-lg">{p.cn}</p>}
              <div className="flex flex-wrap gap-3">
                <button onClick={() => speak(p.en, speechRate)} className="flex items-center space-x-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full"><SpeakerIcon className="w-3 h-3" /> <span>播放本段</span></button>
                <button onClick={() => setActiveTranslations(prev => ({ ...prev, [idx]: !prev[idx] }))} className="flex items-center space-x-1 text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full">🌐 <span>{activeTranslations[idx] ? '隐藏翻译' : '段落翻译'}</span></button>
                <button onClick={() => recording ? stopShadowing() : startShadowing(idx, p.en)} className={`flex items-center space-x-1 text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${recording && shadowingIdx === idx ? 'bg-rose-500 text-white animate-pulse' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}>🎙️ <span>{recording && shadowingIdx === idx ? '停止录音' : '影子跟读'}</span></button>
              </div>
              {shadowingIdx === idx && (
                <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
                  {recording ? <div className="flex items-center space-x-3 text-amber-700 font-bold"><span className="w-3 h-3 bg-rose-500 rounded-full animate-ping" /><span>正在录音中... 请跟随朗读</span></div> : recordedUrl ? <div className="space-y-3"><div className="text-xs font-bold text-amber-800">跟读完成！回放您的录音：</div><audio src={recordedUrl} controls className="w-full h-8" />{shadowingFeedback && <div className="bg-white p-3 rounded-xl text-xs space-y-1 border border-amber-100 animate-in slide-in-from-top-1"><div className="text-indigo-600 font-bold">优化建议:</div><ul className="list-disc pl-4 text-slate-600"><li>语速评估：{shadowingFeedback.speed}</li><li>节奏分析：{shadowingFeedback.pauses}</li><li>专家提醒：{shadowingFeedback.note}</li></ul></div>}</div> : null}
                </div>
              )}
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('vocab');
  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      <Header activeTab={activeTab} setTab={setActiveTab} />
      <main className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'vocab' && <VocabularyModule />}
        {activeTab === 'dictation' && <DictationModule />}
        {activeTab === 'reading' && <ReadingModule />}
      </main>
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50 shadow-lg">
        {[ { id: 'vocab', icon: '📖', label: '学习' }, { id: 'dictation', icon: '✍️', label: '听写' }, { id: 'reading', icon: '📰', label: '外刊' } ].map(item => (
          <button key={item.id} onClick={() => { stopSpeech(); setActiveTab(item.id); }} className="flex flex-col items-center space-y-1"><span className={`text-xl ${activeTab === item.id ? 'opacity-100 scale-110' : 'opacity-40'} transition-all`}>{item.icon}</span><span className={`text-[10px] font-bold ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}`}>{item.label}</span></button>
        ))}
      </div>
    </div>
  );
};

export default App;