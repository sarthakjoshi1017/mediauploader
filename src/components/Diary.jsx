import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Send, Loader2, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

// Mock entries if Supabase isn't connected
const MOCK_ENTRIES = [
  {
    id: 1,
    title: 'Our First Entry',
    content: 'Welcome to our private diary. This is a space where we can write our thoughts and keep them forever.',
    created_at: new Date().toISOString(),
  }
];

export default function Diary() {
  const [entries, setEntries] = useState(MOCK_ENTRIES);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEntries() {
      if (!supabase) {
        const localData = localStorage.getItem('chunnii_diary');
        if (localData) {
          setEntries(JSON.parse(localData));
        } else {
          setEntries(MOCK_ENTRIES);
          localStorage.setItem('chunnii_diary', JSON.stringify(MOCK_ENTRIES));
        }
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('diary')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) setEntries(data);
      } catch (error) {
        console.error('Error fetching diary:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchEntries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    
    setIsSubmitting(true);

    if (!supabase) {
      // Mock submit with localStorage
      const newEntry = {
        id: Date.now(),
        title,
        content,
        created_at: new Date().toISOString(),
      };
      const updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      localStorage.setItem('chunnii_diary', JSON.stringify(updatedEntries));
      setTitle('');
      setContent('');
      setIsSubmitting(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('diary')
        .insert([{ title, content }])
        .select();

      if (error) throw error;
      if (data) setEntries([data[0], ...entries]);
      
      setTitle('');
      setContent('');
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('Failed to save diary entry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (entryId) => {
    if (!window.confirm('Delete this diary entry?')) return;

    if (!supabase) {
      const updatedEntries = entries.filter(e => e.id !== entryId);
      setEntries(updatedEntries);
      localStorage.setItem('chunnii_diary', JSON.stringify(updatedEntries));
      return;
    }

    try {
      const { error } = await supabase
        .from('diary')
        .delete()
        .eq('id', entryId);

      if (error) throw error;
      setEntries(entries.filter(e => e.id !== entryId));
    } catch (error) {
      console.error('Error deleting entry:', error);
      alert('Failed to delete entry.');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-8 mt-12 pb-24 z-10 relative">
      <div className="flex items-center justify-center gap-3 mb-4">
        <BookOpen className="w-6 h-6 text-twilight-200" />
        <h2 className="text-2xl font-romantic text-white tracking-wide text-glow">Our Diary</h2>
      </div>

      {/* New Entry Form */}
      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit} 
        className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col gap-4 shadow-[0_0_20px_rgba(0,0,0,0.2)]"
      >
        <input
          type="text"
          placeholder="Title your thought..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-transparent border-b border-white/10 px-2 py-2 text-white placeholder:text-twilight-400 focus:outline-none focus:border-twilight-200 transition-colors font-medium text-xl sm:text-lg font-handwriting"
          required
        />
        <textarea
          placeholder="What's on your mind?..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-white placeholder:text-twilight-400 focus:outline-none focus:border-twilight-200/50 transition-colors min-h-[120px] resize-y font-handwriting text-xl sm:text-lg leading-relaxed"
          required
        />
        <div className="flex justify-end mt-2">
          <button
            type="submit"
            disabled={isSubmitting || !title.trim() || !content.trim()}
            className="px-6 py-2 rounded-full bg-white/10 text-white font-medium border border-white/20 hover:bg-white/20 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,255,255,0.05)]"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Save Entry
          </button>
        </div>
      </motion.form>

      {/* Entries List */}
      <div className="flex flex-col gap-6">
        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-twilight-400" />
          </div>
        ) : entries.length === 0 ? (
          <p className="text-center text-twilight-400">No entries yet. Write your first one above!</p>
        ) : (
          <AnimatePresence>
            {entries.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel p-6 rounded-2xl border border-white/5 relative group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-2xl font-handwriting font-bold text-white tracking-wide">{entry.title}</h3>
                  <button 
                    onClick={() => handleDelete(entry.id)}
                    className="p-2 bg-black/30 hover:bg-red-500/80 rounded-full text-twilight-400 hover:text-white opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all duration-300 shrink-0 ml-2"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
                <p className="text-xl sm:text-2xl font-handwriting text-twilight-200/90 whitespace-pre-wrap leading-relaxed tracking-wide">{entry.content}</p>
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-twilight-400 tracking-wider uppercase">{formatDate(entry.created_at)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
