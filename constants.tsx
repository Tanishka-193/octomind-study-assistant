
import React from 'react';
import { 
  Palette, Droplets, Leaf, Layers, Moon, Sun,
  Brain, CheckSquare, Calendar, BookOpen, User,
  EyeOff, Waves, Sparkles, Zap, Cloud, Flame, Anchor, GraduationCap, Gamepad2,
  Snowflake, MessageSquare
} from 'lucide-react';
import { ThemeMood } from './types';

export const THEMES: Record<ThemeMood, { 
  name: string; 
  icon: React.ReactNode;
  bgGradient: string;
  accent: string;
  text: string;
  aura: string;
  beanieColor: string;
  description: string;
}> = {
  PACIFIC: {
    name: 'Pacific',
    icon: <Droplets />,
    bgGradient: 'from-blue-50 via-sky-100 to-blue-200',
    accent: 'bg-blue-500',
    text: 'text-blue-900',
    aura: 'rgba(59, 130, 246, 0.3)',
    beanieColor: '#3b82f6',
    description: 'The standard, calming oceanic blue.',
  },
  WINTER: {
    name: 'Winter',
    icon: <Snowflake />,
    bgGradient: 'from-slate-100 via-blue-50 to-white',
    accent: 'bg-sky-400',
    text: 'text-slate-800',
    aura: 'rgba(255, 255, 255, 0.8)',
    beanieColor: '#7dd3fc',
    description: 'A crisp, snowy landscape with falling particles.',
  },
  ALGAE: {
    name: 'Algae',
    icon: <Leaf />,
    bgGradient: 'from-emerald-50 via-teal-100 to-emerald-200',
    accent: 'bg-emerald-500',
    text: 'text-emerald-900',
    aura: 'rgba(16, 185, 129, 0.3)',
    beanieColor: '#10b981',
    description: 'Fresh and organic deep-sea green.',
  },
  DUNE: {
    name: 'Dune',
    icon: <Sun />,
    bgGradient: 'from-amber-50 via-yellow-100 to-orange-100',
    accent: 'bg-amber-500',
    text: 'text-amber-900',
    aura: 'rgba(245, 158, 11, 0.3)',
    beanieColor: '#f59e0b',
    description: 'Bright and energetic desert sands.',
  },
  CORAL: {
    name: 'Coral',
    icon: <Sparkles />,
    bgGradient: 'from-rose-50 via-pink-100 to-rose-200',
    accent: 'bg-rose-400',
    text: 'text-rose-900',
    aura: 'rgba(251, 113, 133, 0.3)',
    beanieColor: '#fb7185',
    description: 'Soft pink reef aesthetic.',
  },
  LAVENDER: {
    name: 'Lavender',
    icon: <Cloud />,
    bgGradient: 'from-purple-50 via-violet-100 to-purple-200',
    accent: 'bg-violet-500',
    text: 'text-violet-900',
    aura: 'rgba(139, 92, 246, 0.3)',
    beanieColor: '#8b5cf6',
    description: 'Calm purple twilight.',
  },
  ARIEL: {
    name: 'Ariel',
    icon: <Flame />,
    bgGradient: 'from-red-50 via-rose-100 to-red-200',
    accent: 'bg-red-500',
    text: 'text-red-900',
    aura: 'rgba(239, 68, 68, 0.3)',
    beanieColor: '#ef4444',
    description: 'Passionate red sea spirit.',
  },
  CASPIAN: {
    name: 'Caspian',
    icon: <Waves />,
    bgGradient: 'from-indigo-900 via-blue-950 to-slate-950',
    accent: 'bg-indigo-600',
    text: 'text-indigo-100',
    aura: 'rgba(79, 70, 229, 0.3)',
    beanieColor: '#4f46e5',
    description: 'Deep dark indigo abyss.',
  },
  ORCA: {
    name: 'Orca',
    icon: <Moon />,
    bgGradient: 'from-zinc-900 via-stone-950 to-black',
    accent: 'bg-zinc-700',
    text: 'text-zinc-100',
    aura: 'rgba(39, 39, 42, 0.3)',
    beanieColor: '#27272a',
    description: 'Stealthy black and greyish tone.',
  },
  PEARL: {
    name: 'Pearl',
    icon: <Layers />,
    bgGradient: 'from-white via-slate-50 to-slate-100',
    accent: 'bg-slate-300',
    text: 'text-slate-900',
    aura: 'rgba(203, 213, 225, 0.3)',
    beanieColor: '#94a3b8',
    description: 'Clean and minimal oceanic white.',
  },
};

export const NAV_ITEMS = [
  { id: 'study', label: 'Study Lab', icon: <Brain size={20} /> },
  { id: 'quiz', label: 'Quiz Lab', icon: <GraduationCap size={20} /> },
  { id: 'calendar', label: 'Schedule', icon: <Calendar size={20} /> },
  { id: 'notes', label: 'Reflections', icon: <BookOpen size={20} /> },
  { id: 'focus', label: 'No Disturb', icon: <EyeOff size={20} /> },
  { id: 'chat', label: 'Octopii Chat', icon: <MessageSquare size={20} /> },
  { id: 'profile', label: 'Settings', icon: <User size={20} /> },
];
