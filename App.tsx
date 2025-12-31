
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Trash2, Save, 
  Menu, X, Brain, Heart, BookOpen, PenTool,
  ChevronRight, Activity, Search,
  Settings as SettingsIcon,
  Award, Zap as Energy, CheckCircle,
  Sparkles, Palette, Youtube, Upload, Send, 
  Image as ImageIcon, Eye, Timer,
  MessageSquare, LogIn, UserPlus, LogOut, Play, Pause, RefreshCw, Key, ShieldCheck, Smartphone, Mail, Bell,
  ChevronLeft, GraduationCap, ClipboardList, CheckSquare as CheckIcon, Info, Gamepad2, Trophy, Clock,
  Layers, Star, Rocket, Hexagon, Square, Circle
} from 'lucide-react';
import { ThemeMood, UserState, TodoItem, QuizQuestion, CalendarEvent, VideoResource, ChatMessage } from './types';
import { THEMES, NAV_ITEMS } from './constants';
import { BackgroundAnimations } from './components/BackgroundAnimations';
import { OctopiiMascot } from './components/OctopiiMascot';
import { DraggableMascot } from './components/DraggableMascot';
import { 
  generateQuizAndTips, 
  sendPalMessage,
  generateCustomQuiz
} from './services/geminiService';

const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMood>('PACIFIC');
  const [activeTab, setActiveTab] = useState('study');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authStep, setAuthStep] = useState<'initial' | 'otp'>('initial');
  const [showMockNotification, setShowMockNotification] = useState<string | null>(null);
  const [missionToast, setMissionToast] = useState(false);
  
  const [user, setUser] = useState<UserState>(() => {
    const saved = localStorage.getItem('octomind_user');
    const defaultUser: UserState = {
      name: 'Explorer',
      points: 1250,
      progress: 74,
      todos: [],
      events: [],
      attendance: {},
      notes: '',
      isLoggedIn: false,
      isVerified: false,
      isFocusMode: false,
      focusDuration: 25,
      chatHistory: [],
      gameScores: {}
    };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { 
          ...defaultUser, 
          ...parsed, 
          todos: Array.isArray(parsed.todos) ? parsed.todos : [],
          events: Array.isArray(parsed.events) ? parsed.events : []
        };
      } catch (e) { return defaultUser; }
    }
    return defaultUser;
  });

  const [loginData, setLoginData] = useState({ identifier: '', password: '', name: '', otp: '' });
  const [studyTopic, setStudyTopic] = useState('');
  const [studyNotes, setStudyNotes] = useState('');
  const [quizData, setQuizData] = useState<QuizQuestion[]>([]);
  const [studyTips, setStudyTips] = useState<string[]>([]);
  const [videoResources, setVideoResources] = useState<VideoResource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [quizSettings, setQuizSettings] = useState({ topic: '', count: 5, difficulty: 'Medium', timer: 10 });
  const [activeQuiz, setActiveQuiz] = useState<QuizQuestion[]>([]);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'taking'>('idle');

  const [currentDate, setCurrentDate] = useState(new Date());
  const [timeLeft, setTimeLeft] = useState(user.focusDuration * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTheme = THEMES[theme];
  const isDark = theme === 'ORCA' || theme === 'CASPIAN';

  useEffect(() => {
    localStorage.setItem('octomind_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [user.chatHistory]);

  useEffect(() => {
    if (user.isFocusMode && isTimerRunning && timeLeft > 0) {
      timerRef.current = window.setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (timeLeft <= 0) setIsTimerRunning(false);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [user.isFocusMode, isTimerRunning, timeLeft]);

  const startAuthFlow = (e: React.FormEvent) => { e.preventDefault(); setAuthStep('otp'); setShowMockNotification("OTP sent: 123456"); setTimeout(() => setShowMockNotification(null), 5000); };
  const verifyOtpAndFinish = (e: React.FormEvent) => {
    e.preventDefault(); if (loginData.otp !== '123456') return alert("Code is 123456");
    const finalName = authMode === 'signup' ? loginData.name : (user.name || 'Explorer');
    setUser(prev => ({ ...prev, isLoggedIn: true, isVerified: true, name: finalName }));
    setAuthStep('initial');
  };
  const handleLogout = () => { setUser(prev => ({ ...prev, isLoggedIn: false })); setActiveTab('study'); };

  const handleAddTodo = (text: string) => {
    if (!text.trim()) return;
    const newTodo: TodoItem = { id: Date.now().toString(), text, completed: false, date: new Date().toLocaleDateString() };
    setUser(prev => ({ ...prev, todos: [newTodo, ...prev.todos] }));
    setMissionToast(true);
    setTimeout(() => setMissionToast(false), 3000);
  };

  const handleDayClick = (day: number) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = targetDate.toISOString().split('T')[0];
    const type = window.prompt("Schedule Item Type:\n1: Class\n2: Test\n3: Task\n4: Event") as string;
    
    let typeMap: Record<string, string> = { '1': 'Class', '2': 'Test', '3': 'Task', '4': 'Event' };
    const selectedType = typeMap[type];
    if (!selectedType) return;
    
    const text = window.prompt(`Mission details for ${dateStr} (${selectedType}):`);
    if (text) {
      const newEv: CalendarEvent = { id: Date.now().toString(), date: dateStr, text, type: selectedType as any };
      setUser(prev => ({ ...prev, events: [...prev.events, newEv] }));
      setMissionToast(true);
      setTimeout(() => setMissionToast(false), 3000);
    }
  };

  const toggleAttendance = (dateStr: string) => {
    setUser(prev => ({ ...prev, attendance: { ...prev.attendance, [dateStr]: !prev.attendance[dateStr] } }));
  };

  const startCustomQuiz = async () => {
    if (!quizSettings.topic) return;
    setIsLoading(true);
    try {
      const questions = await generateCustomQuiz(quizSettings.topic, quizSettings.count, quizSettings.difficulty);
      setActiveQuiz(questions);
      setQuizStatus('taking');
    } catch(e) {
      alert("Failed to load neural scan. Try again.");
    }
    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() && !chatImage) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, image: chatImage || undefined, timestamp: Date.now() };
    setUser(prev => ({ ...prev, chatHistory: [...prev.chatHistory, userMsg] }));
    setChatInput(''); setChatImage(null); setIsLoading(true);
    try {
      const response = await sendPalMessage(chatInput, user.chatHistory, chatImage || undefined);
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: response, timestamp: Date.now() };
      setUser(prev => ({ ...prev, chatHistory: [...prev.chatHistory, aiMsg] }));
    } catch(e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

  const LoadingOverlay = () => (
    <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-white/60 backdrop-blur-xl rounded-[48px] animate-in fade-in">
      <OctopiiMascot beanieColor={activeTheme.beanieColor} size={150} className="animate-octo" />
      <div className="mt-8 text-center">
        <h3 className={`text-2xl font-black tracking-tighter ${isDark ? 'text-zinc-100' : 'text-slate-800'}`}>OCTOMIND SYNC</h3>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40 animate-pulse">Syncing Neural Core...</p>
      </div>
    </div>
  );

  if (!user.isLoggedIn) {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${activeTheme.bgGradient} ${activeTheme.text} flex items-center justify-center p-6`}>
        <BackgroundAnimations theme={theme} />
        <div className={`bento-card max-w-md w-full p-12 relative z-10 ${isDark ? 'bg-zinc-800/40' : 'bg-white/60'}`}>
          <div className="flex flex-col items-center mb-10 text-center">
            <OctopiiMascot beanieColor={activeTheme.beanieColor} size={100} className="mb-6" />
            <h1 className="text-4xl font-black tracking-tighter uppercase">OCTOMIND</h1>
          </div>
          <form onSubmit={authStep === 'initial' ? startAuthFlow : verifyOtpAndFinish} className="space-y-6">
            {authStep === 'initial' ? (
              <>
                {authMode === 'signup' && (
                  <input type="text" className={`w-full p-4 rounded-2xl border-none outline-none font-bold ${isDark ? 'bg-zinc-900 text-white' : 'bg-white shadow-inner text-slate-800'}`} placeholder="Full Name" value={loginData.name} onChange={e => setLoginData({...loginData, name: e.target.value})} required />
                )}
                <input type="text" className={`w-full p-4 rounded-2xl border-none outline-none font-bold ${isDark ? 'bg-zinc-900 text-white' : 'bg-white shadow-inner text-slate-800'}`} placeholder="Email/Phone" value={loginData.identifier} onChange={e => setLoginData({...loginData, identifier: e.target.value})} required />
                <input type="password" className={`w-full p-4 rounded-2xl border-none outline-none font-bold ${isDark ? 'bg-zinc-900 text-white' : 'bg-white shadow-inner text-slate-800'}`} placeholder="Password" value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} required />
                <button type="submit" className={`w-full py-5 rounded-3xl font-black text-white ${activeTheme.accent}`}>Access Portal</button>
              </>
            ) : (
              <>
                <p className="text-center text-xs font-bold opacity-40">Verification Code: 123456</p>
                <input type="text" maxLength={6} className={`w-full p-6 text-center text-3xl rounded-2xl border-none outline-none font-black ${isDark ? 'bg-zinc-900 text-white' : 'bg-white shadow-inner text-slate-800'}`} placeholder="000000" value={loginData.otp} onChange={e => setLoginData({...loginData, otp: e.target.value})} required />
                <button type="submit" className={`w-full py-5 rounded-3xl font-black text-white ${activeTheme.accent}`}>Verify Identity</button>
              </>
            )}
          </form>
          <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="w-full text-center text-[10px] font-black uppercase opacity-40 mt-8 tracking-widest">{authMode === 'login' ? "Initialize New Agent" : "Return to Login"}</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${activeTheme.bgGradient} ${activeTheme.text}`}>
      <BackgroundAnimations theme={theme} />
      {missionToast && (
        <div className="fixed top-8 right-8 z-[110] px-8 py-4 bg-green-500 text-white rounded-[24px] shadow-2xl font-black flex items-center gap-4 animate-in fade-in slide-in-from-right-10">
          <Rocket size={20} /> Data Recorded
        </div>
      )}

      {user.isFocusMode && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/90 text-white animate-in fade-in">
          <OctopiiMascot beanieColor={activeTheme.beanieColor} size={100} className="mb-12" />
          <div className="text-[120px] font-black tracking-tighter leading-none mb-12">{formatTime(timeLeft)}</div>
          <div className="flex gap-8">
            <button onClick={() => setIsTimerRunning(!isTimerRunning)} className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">{isTimerRunning ? <Pause size={32}/> : <Play size={32}/>}</button>
            <button onClick={() => { setIsTimerRunning(false); setTimeLeft(user.focusDuration * 60); }} className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all"><RefreshCw size={32}/></button>
          </div>
          <button onClick={() => setUser(prev => ({...prev, isFocusMode: false}))} className="mt-20 px-12 py-5 border-2 border-white rounded-full font-black uppercase tracking-widest text-xs">Exit Focus</button>
        </div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transition-all duration-700 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full opacity-0'}`}>
        <div className={`h-[calc(100%-2rem)] m-4 ${isDark ? 'bg-zinc-800/80' : 'bg-white/70'} backdrop-blur-3xl rounded-[48px] p-8 flex flex-col shadow-2xl border-r border-white/20`}>
          <div className="flex items-center gap-4 mb-10"><OctopiiMascot beanieColor={activeTheme.beanieColor} size={40} /><h2 className="text-[10px] font-black uppercase tracking-widest opacity-40">OCTOMIND</h2></div>
          
          <nav className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-2">
              {NAV_ITEMS.map(item => (
                <button key={item.id} onClick={() => { if (item.id === 'focus') { setUser(prev => ({ ...prev, isFocusMode: true })); setTimeLeft(user.focusDuration * 60); } else setActiveTab(item.id); }} className={`flex items-center w-full px-6 py-4 rounded-[24px] transition-all ${activeTab === item.id ? `${activeTheme.accent} text-white shadow-xl scale-105` : 'opacity-40 hover:opacity-100 hover:bg-current/5'}`}>
                  <span className="mr-4">{item.icon}</span><span className="text-xs font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          </nav>
          
          <div className="mt-6 pt-6 border-t border-current/10 flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-current/10 flex items-center justify-center font-black">{user.name[0]}</div>
             <div className="flex-1 truncate text-[10px] font-black uppercase tracking-widest">{user.name}</div>
             <button onClick={handleLogout} className="text-red-400 p-2 hover:bg-red-50 rounded-xl transition-colors"><LogOut size={18}/></button>
          </div>
        </div>
      </aside>

      <main className={`transition-all duration-700 ${isSidebarOpen ? 'pl-80' : 'pl-0'} p-10`}>
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`w-14 h-14 rounded-[24px] border-2 flex items-center justify-center ${isDark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-white shadow-sm'}`}>{isSidebarOpen ? <X /> : <Menu />}</button>
            <div>
              <h1 className="text-3xl font-black tracking-tighter uppercase">Hi, {user.name}! ✨</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Welcome to your neural core</p>
            </div>
          </div>
          <button onClick={() => setActiveTab('profile')} className={`w-14 h-14 rounded-[24px] border-2 flex items-center justify-center ${isDark ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-white shadow-sm'}`}><SettingsIcon /></button>
        </header>

        <div className="max-w-6xl mx-auto">
          {activeTab === 'study' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative">
              {isLoading && <LoadingOverlay />}
              <div className="md:col-span-8 space-y-8">
                <div className={`bento-card p-10 ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white'}`}>
                  <div className="flex gap-4 mb-12">
                    <input type="text" placeholder="Explore topic..." className={`flex-1 p-6 rounded-[28px] outline-none font-bold text-lg ${isDark ? 'bg-zinc-900 text-white' : 'bg-white text-slate-800 shadow-inner'}`} value={studyTopic} onChange={e => setStudyTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && document.getElementById('discover')?.click()} />
                    <button id="discover" onClick={async () => { if (!studyTopic) return; setIsLoading(true); const data = await generateQuizAndTips(studyTopic); setQuizData(data.quiz); setStudyTips(data.tips); setVideoResources(data.videos); setStudyNotes(data.notes); setIsLoading(false); }} disabled={isLoading} className={`px-12 rounded-[28px] font-black text-white ${activeTheme.accent} squishy-click`}>GENERATE</button>
                  </div>
                  {studyNotes && (
                    <div className="animate-in fade-in slide-in-from-bottom-5">
                      <h3 className={`text-2xl font-black mb-8 flex items-center gap-3 ${isDark ? 'text-white' : 'text-slate-900'}`}><Info size={28} /> Neural Discovery</h3>
                      <div className={`p-10 rounded-[48px] border-2 leading-relaxed font-bold text-sm shadow-xl ${isDark ? 'bg-zinc-900 border-zinc-700 text-zinc-100' : 'bg-white border-blue-50 text-slate-800'}`}>
                        {studyNotes.split('\n').map((para, i) => <p key={i} className="mb-6 last:mb-0">{para}</p>)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="md:col-span-4 space-y-8">
                 <div className={`bento-card p-10 ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-8 flex items-center gap-3"><Youtube size={18} color="red" /> Nodes</h4>
                    <div className="space-y-6">
                       {videoResources.map((vid, i) => (
                         <a key={i} href={vid.url} target="_blank" className={`block p-5 rounded-[24px] border-2 hover:scale-[1.05] transition-all ${isDark ? 'bg-zinc-900/40 border-zinc-700' : 'bg-slate-50 border-white'}`}>
                           <p className={`text-xs font-black ${isDark ? 'text-zinc-100' : 'text-slate-800'}`}>{vid.title}</p>
                         </a>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
               {isLoading && <LoadingOverlay />}
               <div className={`md:col-span-1 bento-card p-12 ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                  <h3 className="text-2xl font-black mb-12 flex items-center gap-4"><GraduationCap size={32} /> Quiz Terminal</h3>
                  <div className="space-y-10">
                    <div>
                      <label className="text-[11px] font-black uppercase tracking-widest opacity-40">Subject Focus</label>
                      <input type="text" className={`w-full p-5 rounded-[20px] outline-none font-bold mt-4 shadow-inner ${isDark ? 'bg-zinc-900 text-white' : 'bg-slate-50 text-slate-800'}`} placeholder="Physics, etc." value={quizSettings.topic} onChange={e => setQuizSettings({...quizSettings, topic: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-[11px] font-black uppercase tracking-widest opacity-40">Questions: {quizSettings.count}</label>
                      <input type="range" min="1" max="10" value={quizSettings.count} onChange={e => setQuizSettings({...quizSettings, count: parseInt(e.target.value)})} className={`w-full h-2 rounded-lg appearance-none mt-6 ${activeTheme.accent}`} />
                    </div>
                    <button onClick={startCustomQuiz} disabled={isLoading} className={`w-full py-6 rounded-[32px] font-black text-white shadow-2xl ${activeTheme.accent} squishy-click`}>BEGIN SCAN</button>
                  </div>
               </div>
               <div className="md:col-span-2 space-y-8">
                  {quizStatus === 'taking' ? (
                    <div className="space-y-8 animate-in slide-in-from-right-10">
                       {activeQuiz.map((q, i) => (
                        <div key={i} className={`p-12 rounded-[64px] border-2 shadow-xl ${isDark ? 'bg-zinc-800/60 border-zinc-700 text-zinc-100' : 'bg-white border-blue-50 text-slate-900'}`}>
                          <p className="text-xl font-black mb-12 leading-relaxed">{q.question}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {q.options.map(opt => <button key={opt} className={`p-6 rounded-[32px] text-left text-sm font-black border-2 transition-all ${isDark ? 'bg-zinc-900/60 border-zinc-700 hover:bg-zinc-700' : 'bg-slate-50 border-blue-50 hover:bg-white hover:shadow-lg'}`}>{opt}</button>)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-10 text-center py-24">
                      <ClipboardList size={200} strokeWidth={1} />
                      <p className="text-3xl font-black mt-12 italic tracking-tighter">Awaiting parameters...</p>
                    </div>
                  )}
               </div>
             </div>
          )}

          {activeTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                <div className={`bento-card p-12 ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                  <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
                      <div>
                        <h2 className="text-4xl font-black tracking-tighter">Neural Timeline</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mt-1">Academic Sync</p>
                      </div>
                      <div className="flex items-center gap-8">
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))} className={`p-4 border-2 rounded-[20px] shadow-sm ${isDark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-white'}`}><ChevronLeft/></button>
                        <span className="font-black text-2xl tracking-tighter min-w-[220px] text-center">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))} className={`p-4 border-2 rounded-[20px] shadow-sm ${isDark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-white'}`}><ChevronRight/></button>
                      </div>
                  </div>

                  <div className="grid grid-cols-7 gap-6">
                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d} className="text-center text-[10px] font-black opacity-30 tracking-[0.3em] p-2">{d}</div>)}
                    {Array.from({ length: getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth()) }).map((_, i) => {
                        const day = i + 1;
                        const dStr = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                        const dayEvents = user.events.filter(e => e.date === dStr);
                        const isAttended = user.attendance[dStr];
                        const isToday = new Date().toISOString().split('T')[0] === dStr;
                        
                        return (
                          <div key={i} onClick={() => handleDayClick(day)} className={`min-h-[140px] p-4 rounded-[32px] border-2 transition-all cursor-pointer relative ${isDark ? 'bg-zinc-900/40 border-zinc-700' : 'bg-white/40 border-blue-50 shadow-sm'} ${isToday ? 'ring-4 ring-blue-500/20' : ''} hover:scale-[1.05] hover:z-20`}>
                            <div className="flex justify-between items-start mb-2">
                              <span className={`text-lg font-black ${isToday ? 'text-blue-500' : ''}`}>{day}</span>
                              <button onClick={(e) => { e.stopPropagation(); toggleAttendance(dStr); }} className={`w-6 h-6 rounded-[8px] border-2 flex items-center justify-center transition-all ${isAttended ? 'bg-green-500 border-transparent text-white shadow-lg' : 'opacity-20 hover:opacity-100'}`}><CheckIcon size={10} strokeWidth={4}/></button>
                            </div>
                            <div className="space-y-1">
                              {dayEvents.map(ev => (
                                <div key={ev.id} className={`px-2 py-1 rounded-lg text-[8px] font-black text-white truncate shadow-sm ${ev.type === 'Class' ? 'bg-blue-500' : ev.type === 'Test' ? 'bg-rose-500' : ev.type === 'Task' ? 'bg-purple-500' : 'bg-amber-500'}`}>{ev.text}</div>
                              ))}
                            </div>
                          </div>
                        );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className={`bento-card p-8 h-full ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                  <h3 className="text-xl font-black mb-6">Today's Missions</h3>
                  <div className="flex gap-2 mb-6">
                    <input type="text" placeholder="Add task..." className={`flex-1 p-4 rounded-[16px] outline-none font-bold text-xs ${isDark ? 'bg-zinc-900 text-white' : 'bg-white text-slate-800 shadow-inner'}`} onKeyDown={e => { if (e.key === 'Enter') { handleAddTodo(e.currentTarget.value); e.currentTarget.value = ''; } }} />
                    <button className={`w-12 h-12 rounded-[16px] flex items-center justify-center text-white ${activeTheme.accent}`}><Plus size={20}/></button>
                  </div>
                  <div className="space-y-3">
                    {user.todos.map(todo => (
                      <div key={todo.id} className={`flex items-center justify-between p-4 rounded-[20px] border ${isDark ? 'bg-zinc-900/60 border-zinc-700' : 'bg-white border-blue-50'} ${todo.completed ? 'opacity-30' : ''}`}>
                        <div className="flex items-center gap-3">
                          <button onClick={() => setUser(prev => ({ ...prev, todos: prev.todos.map(t => t.id === todo.id ? {...t, completed: !t.completed} : t) }))} className={`w-6 h-6 rounded-[6px] border flex items-center justify-center ${todo.completed ? 'bg-green-500 border-transparent text-white' : 'border-slate-300'}`}>{todo.completed && <CheckIcon size={12}/>}</button>
                          <span className="text-xs font-bold truncate max-w-[120px]">{todo.text}</span>
                        </div>
                        <button onClick={() => setUser(prev => ({ ...prev, todos: prev.todos.filter(t => t.id !== todo.id) }))} className="text-red-400"><Trash2 size={16}/></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className={`bento-card p-16 min-h-[700px] flex flex-col ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
               <div className="flex justify-between items-center mb-16">
                 <div>
                   <h2 className="text-5xl font-black tracking-tighter">Neural Reflection</h2>
                   <p className="text-sm font-bold opacity-30 uppercase tracking-[0.2em] mt-2">Personal Cognitive Archive</p>
                 </div>
                 <button className={`px-12 py-5 rounded-[32px] font-black text-white ${activeTheme.accent} flex items-center gap-4 shadow-3xl squishy-click uppercase text-xs tracking-widest`}><Save size={24} /> Sync Log</button>
               </div>
               <textarea className={`flex-1 w-full bg-transparent border-none outline-none text-3xl font-bold leading-relaxed resize-none placeholder:opacity-5 ${isDark ? 'text-zinc-100' : 'text-slate-800'}`} placeholder="Capture your cognitive evolution... ✨" value={user.notes} onChange={e => setUser(prev => ({...prev, notes: e.target.value}))} />
            </div>
          )}

          {activeTab === 'chat' && (
            <div className={`bento-card p-8 flex flex-col h-[700px] ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'bg-white/60 border-white'}`}>
              <div className="flex items-center gap-4 mb-8">
                <OctopiiMascot beanieColor={activeTheme.beanieColor} size={50} />
                <div>
                  <h3 className="text-xl font-black uppercase">Octopii AI Pal</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Connected to Neural Core</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto mb-6 pr-4 custom-scrollbar space-y-4">
                {user.chatHistory.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-6 rounded-[32px] font-bold text-sm shadow-sm ${msg.role === 'user' ? `${activeTheme.accent} text-white` : isDark ? 'bg-zinc-900 border-zinc-700 text-zinc-100' : 'bg-white border-blue-50 text-slate-800'}`}>
                      {msg.image && <img src={msg.image} className="rounded-xl mb-4 max-w-xs" />}
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="flex gap-4">
                <button onClick={() => fileInputRef.current?.click()} className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 ${isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-white border-blue-50 text-slate-600'}`}><ImageIcon size={20}/></button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => setChatImage(ev.target?.result as string);
                    reader.readAsDataURL(file);
                  }
                }} />
                <input type="text" placeholder="Message Octopii..." className={`flex-1 p-6 rounded-[28px] outline-none font-bold ${isDark ? 'bg-zinc-900 text-white' : 'bg-white shadow-inner text-slate-800'}`} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} />
                <button onClick={handleSendMessage} className={`w-14 h-14 rounded-[28px] flex items-center justify-center text-white ${activeTheme.accent} squishy-click shadow-lg`}><Send size={24}/></button>
              </div>
              {chatImage && (
                <div className="mt-4 relative inline-block">
                  <img src={chatImage} className="h-20 rounded-xl" />
                  <button onClick={() => setChatImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X size={12}/></button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className={`bento-card p-12 flex flex-col items-center text-center ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                  <OctopiiMascot beanieColor={activeTheme.beanieColor} size={140} className="mb-10" />
                  <input type="text" value={user.name} onChange={e => setUser(prev => ({...prev, name: e.target.value}))} className={`text-3xl font-black bg-transparent text-center outline-none border-b-4 border-transparent focus:border-current mb-4 transition-all ${isDark ? 'text-white' : 'text-slate-900'}`} />
                  <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40 mb-12">Cognitive Rank: Senior Scout</p>
                  
                  <div className="w-full p-8 rounded-[40px] bg-current/5 grid grid-cols-2 gap-8">
                    <div className="text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">XP Points</p>
                      <p className="text-3xl font-black">{user.points}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">Neural Streak</p>
                      <p className="text-3xl font-black">7 Days</p>
                    </div>
                  </div>
                </div>

                <div className={`bento-card p-12 ${isDark ? 'bg-zinc-800/40 border-zinc-700' : 'border-white shadow-sm'}`}>
                  <h3 className="text-2xl font-black mb-10 flex items-center gap-4"><Palette size={28}/> Themes</h3>
                  <div className="grid grid-cols-3 gap-6">
                    {(Object.keys(THEMES) as ThemeMood[]).map(t => (
                      <button key={t} onClick={() => setTheme(t)} className={`group relative p-6 rounded-[32px] border-2 transition-all duration-500 overflow-hidden ${theme === t ? 'border-current bg-current/10 shadow-xl scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                         <div className={`w-12 h-12 mx-auto rounded-[18px] ${THEMES[t].accent}`}></div>
                         <p className="text-[11px] font-black mt-4 uppercase">{THEMES[t].name}</p>
                      </button>
                    ))}
                  </div>
                </div>
             </div>
          )}
        </div>
      </main>
      <DraggableMascot beanieColor={activeTheme.beanieColor} isDark={isDark} userName={user.name} onOpenChat={() => setActiveTab('chat')} />
    </div>
  );
};

export default App;
