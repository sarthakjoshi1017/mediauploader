import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Trash2 } from 'lucide-react';
import ImageModal from './ImageModal';
import { supabase } from '../lib/supabase';
import { getPhotosLocal, savePhotoLocal, deletePhotoLocal } from '../lib/storage';

const fileToDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Mock photos for the demo UI
const MOCK_PHOTOS = {
  together: [
    { id: 1, url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80', description: 'Our first trip' },
  ],
  sanu: [
    { id: 2, url: 'https://images.unsplash.com/photo-1494774157365-9e04c6720e47?w=800&q=80', description: 'Looking handsome' },
  ],
  chunnu: [
    { id: 3, url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80', description: 'Looking pretty' },
  ],
};

export default function PhotoGallery() {
  const [activeTab, setActiveTab] = useState('together');
  const [photos, setPhotos] = useState(MOCK_PHOTOS);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPhotos() {
      if (!supabase) {
        console.warn('Supabase not configured. Using local IndexedDB data.');
        try {
          let localPhotos = await getPhotosLocal();
          
          // Only initialize mock photos once on the very first run
          if ((!localPhotos || localPhotos.length === 0) && !localStorage.getItem('chunnii_photos_init')) {
            for (const category of ['together', 'sanu', 'chunnu']) {
              for (const photo of MOCK_PHOTOS[category]) {
                const newPhoto = { ...photo, category };
                await savePhotoLocal(newPhoto);
              }
            }
            localStorage.setItem('chunnii_photos_init', 'true');
            localPhotos = await getPhotosLocal();
          }

          const grouped = { together: [], sanu: [], chunnu: [] };
          if (localPhotos && localPhotos.length > 0) {
            localPhotos.forEach(photo => {
              const tab = photo.category || 'together';
              if (grouped[tab]) {
                grouped[tab].push(photo);
              }
            });
            
            // Sort by ID descending (newest first)
            Object.keys(grouped).forEach(key => {
              grouped[key].sort((a, b) => b.id - a.id);
            });
          }
          setPhotos(grouped);
        } catch (err) {
          console.error("Local DB fetch failed", err);
          setPhotos({ together: [], sanu: [], chunnu: [] });
        }
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('photos')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data) {
          const grouped = data.reduce(
            (acc, photo) => {
              const tab = photo.category || 'together';
              if (acc[tab]) {
                acc[tab].push({
                  id: photo.id,
                  url: photo.url,
                  description: photo.description,
                });
              }
              return acc;
            },
            { together: [], sanu: [], chunnu: [] }
          );
          setPhotos(grouped);
        }
      } catch (error) {
        console.error('Error fetching photos:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPhotos();
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      setUploadFile(file);
      setIsUploading(true);
    }
  };

  const cancelUpload = () => {
    setPreviewUrl(null);
    setUploadFile(null);
    setIsUploading(false);
  };

  const confirmUpload = async () => {
    if (!supabase) {
      // Fallback: save to IndexedDB
      try {
        const dataUrl = await fileToDataURL(uploadFile);
        const newPhoto = {
          id: Date.now(),
          url: dataUrl,
          description: 'Newly uploaded',
          category: activeTab
        };
        
        await savePhotoLocal(newPhoto);
        
        setPhotos(prev => ({
          ...prev,
          [activeTab]: [newPhoto, ...prev[activeTab]]
        }));
      } catch (err) {
        console.error("Failed to save photo locally:", err);
        alert("Could not save photo.");
      }
      
      setPreviewUrl(null);
      setUploadFile(null);
      setIsUploading(false);
      return;
    }

    try {
      // 1. Upload image to Storage bucket 'photos'
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from('photos')
        .upload(filePath, uploadFile);

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('photos')
        .getPublicUrl(filePath);

      // 3. Insert record into database
      const { error: dbError, data: dbData } = await supabase
        .from('photos')
        .insert([
          { url: publicUrl, category: activeTab, description: 'Newly uploaded' }
        ])
        .select();

      if (dbError) throw dbError;

      if (dbData) {
        const newPhoto = {
          id: dbData[0].id,
          url: dbData[0].url,
          description: dbData[0].description,
        };
        setPhotos(prev => ({
          ...prev,
          [activeTab]: [newPhoto, ...prev[activeTab]]
        }));
      }

    } catch (error) {
      console.error('Error uploading:', error);
      alert('Failed to upload image. Make sure Supabase storage is configured.');
    } finally {
      setPreviewUrl(null);
      setUploadFile(null);
      setIsUploading(false);
    }
  };

  const handleDelete = async (e, photoId) => {
    e.stopPropagation();
    
    if (window.confirm("Are you sure you want to delete this memory?")) {
      if (!supabase) {
        // Local deletion
        try {
          await deletePhotoLocal(photoId);
          setPhotos(prev => ({
            ...prev,
            [activeTab]: prev[activeTab].filter(p => p.id !== photoId)
          }));
        } catch (err) {
          console.error("Local delete failed", err);
        }
        return;
      }

      try {
        // Note: For a complete implementation, we should also delete the file from Storage.
        // But for now, we just delete the database record.
        const { error } = await supabase
          .from('photos')
          .delete()
          .eq('id', photoId);

        if (error) throw error;

        setPhotos(prev => ({
          ...prev,
          [activeTab]: prev[activeTab].filter(p => p.id !== photoId)
        }));
      } catch (error) {
        console.error('Error deleting:', error);
        alert('Failed to delete photo.');
      }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8 mt-12 pb-24">
      {/* Tabs */}
      <div className="flex justify-center gap-2 md:gap-4 flex-wrap px-2">
        {['together', 'sanu', 'chunnu'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-4 md:px-6 py-2 rounded-full font-medium transition-colors capitalize text-sm md:text-base ${
              activeTab === tab ? 'text-white' : 'text-twilight-400 hover:text-twilight-200'
            }`}
          >
            {tab}
            {activeTab === tab && (
              <motion.div
                layoutId="activeTabBadge"
                className="absolute inset-0 bg-white/10 rounded-full border border-white/20 glass-panel -z-10"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Upload Section */}
      <div className="flex justify-center">
        {isUploading ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel p-4 rounded-2xl flex flex-col items-center gap-4 border border-white/20 w-fit max-w-sm"
          >
            <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
            <div className="flex w-full gap-3">
              <button onClick={cancelUpload} className="flex-1 py-2 rounded-xl flex items-center justify-center border border-twilight-400/30 text-twilight-200 hover:bg-white/5 transition">
                <X className="w-4 h-4 mr-2" /> Cancel
              </button>
              <button onClick={confirmUpload} className="flex-1 py-2 rounded-xl bg-white/10 text-white border border-white/20 hover:bg-white/20 transition shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                Save to {activeTab}
              </button>
            </div>
          </motion.div>
        ) : (
          <label className="cursor-pointer group flex flex-col items-center gap-3">
            <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
            <motion.div whileHover={{ scale: 1.05 }} className="w-16 h-16 rounded-3xl glass-panel flex items-center justify-center border-2 border-dashed border-twilight-400/40 group-hover:bg-twilight-400/10 group-hover:border-twilight-400 transition-all shadow-sm">
              <Upload className="w-6 h-6 text-twilight-400 group-hover:text-twilight-200 transition-colors" />
            </motion.div>
            <span className="text-sm font-medium text-twilight-400 group-hover:text-twilight-200 transition-colors tracking-wide">Add Memory</span>
          </label>
        )}
      </div>

      {/* Grid */}
      <motion.div 
        layout
        className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 px-2 md:px-0"
      >
        <AnimatePresence mode="popLayout">
          {photos[activeTab].map((photo) => (
            <motion.div
              key={photo.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group"
              onClick={() => setSelectedImage(photo)}
            >
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors z-10" />
              <img 
                src={photo.url} 
                alt={photo.description}
                className="w-full h-full object-cover md:object-contain md:bg-black/40 transform group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl md:rounded-3xl pointer-events-none z-20" />
              
              {/* Delete Button */}
              <button 
                onClick={(e) => handleDelete(e, photo.id)}
                className="absolute top-3 right-3 z-30 p-2 bg-black/50 hover:bg-red-500/80 rounded-full text-white/80 hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Fullscreen Overlay */}
      <AnimatePresence>
        {selectedImage && (
          <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
