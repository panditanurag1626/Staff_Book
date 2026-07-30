'use client';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from '../shared/Button';
import { THEME } from '../../styles/theme';
import type { Skill } from '@/lib/api/types';
import { skillService } from '@/lib/api';

interface SkillModalProps {
    open: boolean;
    onClose: () => void;
    initialData?: Skill | null;
    onSave: (skill: { title: string; level: string }) => void;
    onDelete?: () => void;
}

const levels = ['Beginner', 'Intermediate', 'Expert', 'Master'];

export default function SkillModal({ open, onClose, initialData, onSave, onDelete }: SkillModalProps) {
    const [formData, setFormData] = useState({
        title: '',
        level: 'Beginner',
    });

    const [mounted, setMounted] = useState(false);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [fetchingSuggestions, setFetchingSuggestions] = useState(false);
    const debounceRef = useRef<any>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title,
                level: initialData.level || 'Beginner',
            });
        } else {
            setFormData({
                title: '',
                level: 'Beginner',
            });
        }
    }, [initialData, open]);

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (!formData.title || formData.title.length < 2 || initialData) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }
        debounceRef.current = setTimeout(async () => {
            try {
                setFetchingSuggestions(true);
                const res = await skillService.getSkillSuggestions(formData.title);
                const data = res?.data?.data || [];
                setSuggestions(Array.isArray(data) ? data : []);
                setShowSuggestions(true);
            } catch { setSuggestions([]); } finally { setFetchingSuggestions(false); }
        }, 300);
        return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    }, [formData.title, initialData]);

    if (!open || !mounted) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return createPortal(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[9999]">
            <div className={`${THEME.colors.background.card} rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]`}>
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">
                        {initialData ? 'Edit Skill' : 'Add Skill'}
                    </h2>
                    <button onClick={onClose} className={THEME.components.button.icon}>
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2 relative">
                            <label className="text-sm font-semibold text-gray-700">Skill Name</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className={THEME.components.input.default}
                                placeholder="Ex: React, Python, Project Management"
                                required
                                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            />
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-40 overflow-y-auto">
                                    {fetchingSuggestions && <div className="p-2 text-xs text-gray-400">Loading...</div>}
                                    {suggestions.map((s: any, i: number) => (
                                        <button key={i} type="button" onMouseDown={() => { setFormData({ ...formData, title: s.title || s.name || s }); setShowSuggestions(false); }} className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 transition-colors">
                                            {s.title || s.name || s}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-gray-700">Proficiency Level</label>
                            <select
                                value={formData.level}
                                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                                className={THEME.components.input.default}
                            >
                                {levels.map((lvl) => (
                                    <option key={lvl} value={lvl}>{lvl}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </form>

                <div className="p-6 border-t border-gray-100 flex justify-between gap-3 bg-gray-50">
                    {initialData && onDelete ? (
                        <Button variant="danger" onClick={onDelete}>Delete Skill</Button>
                    ) : <div></div>}
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button variant="primary" onClick={() => handleSubmit({ preventDefault: () => { } } as any)}>Save Skill</Button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
