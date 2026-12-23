'use client';

import { useEffect, useState } from 'react';

/** The dashboard's colour theme. Saved per device; "system" follows the phone's or computer's own setting. */
export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_KEY = 'rh_admin_theme';

const resolve = (choice: ThemeChoice) =>
  choice === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : choice;

const apply = (choice: ThemeChoice) => { document.documentElement.dataset.adminTheme = resolve(choice); };

export function useAdminTheme() {
  const [choice, setChoice] = useState<ThemeChoice>('system');

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    const start: ThemeChoice = saved === 'light' || saved === 'dark' ? saved : 'system';
    setChoice(start);
    apply(start);
    // leaving the dashboard: the website keeps its own colours
    return () => { delete document.documentElement.dataset.adminTheme; };
  }, []);

  useEffect(() => {
    apply(choice);
    if (choice !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => apply('system');
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, [choice]);

  const choose = (next: ThemeChoice) => {
    setChoice(next);
    if (next === 'system') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, next);
  };
  return [choice, choose] as const;
}

/** Runs before the dashboard draws, so a dark-mode user never sees a white flash. */
export const THEME_BOOT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.adminTheme=t}catch(e){}`;
