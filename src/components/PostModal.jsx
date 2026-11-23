import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, 
    Calendar, 
    Clock, 
    ChevronLeft, 
    ChevronRight, 
    Maximize2, 
    Images, 
    Image as ImageIcon 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { parseAdditionalImages } from '../data/portfolio';

const getDisplayImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('data:') || url.startsWith('/')) return url;
    if (url.includes('res.cloudinary.com')) {
        return `/api/proxy-image?url=${encodeURIComponent(url)}`;
    }
    return url;
};

const formatBlogDate = (rawDate) => {
    if (!rawDate) return '';
    const str = String(rawDate).trim();
    const dateOnly = str.includes('T') ? str.split('T')[0] : str;
    const parts = dateOnly.split('-');
    if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const dateObj = new Date(year, month, day);
        if (!isNaN(dateObj.getTime())) {
            return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
    }
    return dateOnly;
};

const PostModal = ({ post, isOpen, onClose }) => {
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    // Reset photo index when opening a new post
    useEffect(() => {
        if (isOpen) {
            setActivePhotoIndex(0);
            setLightboxOpen(false);
        }
    }, [isOpen, post?.id]);

    const primaryImage = post?.image_url || post?.imageUrl || '';
    const additionalImages = post ? parseAdditionalImages(post) : [];
    
    // Combine primary + additional photos without duplicates
    const allPhotos = [
        ...(primaryImage ? [primaryImage] : []),
        ...additionalImages.filter(img => img && img !== primaryImage)
    ];

    // Keyboard navigation for Lightbox
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (lightboxOpen) {
                    setLightboxOpen(false);
                } else {
                    onClose();
                }
            } else if (lightboxOpen) {
                if (e.key === 'ArrowLeft') {
                    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
                } else if (e.key === 'ArrowRight') {
                    setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, lightboxOpen, allPhotos.length, onClose]);

    if (!isOpen || !post) return null;

    const displayDate = post.date || formatBlogDate(post.display_date || post.published_date || post.created_at) || 'Recent';
    const activePhoto = allPhotos[activePhotoIndex] || primaryImage;

    const openLightbox = (index) => {
        setLightboxIndex(index);
        setLightboxOpen(true);
    };

    const nextPhoto = (e) => {
        e?.stopPropagation();
        setActivePhotoIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
    };

    const prevPhoto = (e) => {
        e?.stopPropagation();
        setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
    };

    return (
        <>
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-slate-950/90 backdrop-blur-xl"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ y: 40, opacity: 0, scale: 0.96 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 40, opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#0b1322] w-full max-w-4xl rounded-[32px] overflow-hidden shadow-2xl relative max-h-[92vh] overflow-y-auto border border-slate-800"
                    >
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-5 right-5 sm:top-6 sm:right-6 p-3 bg-slate-800/80 hover:bg-slate-700 text-white rounded-full transition-all z-30 shadow-lg border border-white/10"
                            aria-label="Close modal"
                        >
                            <X size={20} />
                        </button>

                        <div className="p-6 sm:p-10 md:p-14">
                            {/* Meta Header */}
                            <div className="flex flex-wrap items-center gap-3 mb-6 text-emerald-400 text-xs uppercase font-bold tracking-widest">
                                <span className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                    <Calendar size={14} />
                                    {displayDate}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1.5 text-slate-400">
                                    <Clock size={14} />
                                    {post.read_time || '5 MIN READ'}
                                </span>
                                {allPhotos.length > 1 && (
                                    <>
                                        <span>•</span>
                                        <span className="flex items-center gap-1.5 text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
                                            <Images size={13} />
                                            {allPhotos.length} Photos in Article
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Title */}
                            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-8 leading-tight">
                                {post.title}
                            </h2>

                            {/* Main Featured Photo & Interactive Gallery Viewer */}
                            {allPhotos.length > 0 && (
                                <div className="mb-10">
                                    <div className="w-full relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 flex items-center justify-center min-h-[260px] max-h-[520px] group">
                                        {/* Blurred backdrop image */}
                                        <img
                                            src={getDisplayImageUrl(activePhoto)}
                                            alt=""
                                            className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 pointer-events-none scale-105 transition-all duration-700"
                                        />
                                        
                                        {/* Main display image */}
                                        <img
                                            src={getDisplayImageUrl(activePhoto)}
                                            alt={post.title}
                                            onClick={() => openLightbox(activePhotoIndex)}
                                            className="relative z-10 w-full max-h-[520px] h-auto object-contain rounded-2xl cursor-zoom-in transition-all duration-300"
                                        />

                                        {/* Counter badge */}
                                        {allPhotos.length > 1 && (
                                            <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xl">
                                                <ImageIcon size={13} className="text-emerald-400" />
                                                <span>Photo {activePhotoIndex + 1} of {allPhotos.length}</span>
                                            </div>
                                        )}

                                        {/* Enlarge button */}
                                        <button
                                            type="button"
                                            onClick={() => openLightbox(activePhotoIndex)}
                                            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-slate-950/80 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/10 transition-all opacity-80 hover:opacity-100 shadow-xl"
                                            title="View Fullscreen"
                                        >
                                            <Maximize2 size={16} />
                                        </button>

                                        {/* Next / Previous arrows on hero */}
                                        {allPhotos.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={prevPhoto}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur-md border border-white/10 transition-all opacity-0 group-hover:opacity-100 shadow-xl"
                                                    aria-label="Previous photo"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={nextPhoto}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur-md border border-white/10 transition-all opacity-0 group-hover:opacity-100 shadow-xl"
                                                    aria-label="Next photo"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {/* Thumbnail Selection Bar (Cover + Additional Photos) */}
                                    {allPhotos.length > 1 && (
                                        <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
                                            {allPhotos.map((photo, idx) => {
                                                const isActive = activePhotoIndex === idx;
                                                return (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => setActivePhotoIndex(idx)}
                                                        className={`relative flex-shrink-0 w-20 sm:w-24 h-14 sm:h-16 rounded-xl overflow-hidden border-2 transition-all ${
                                                            isActive 
                                                                ? 'border-emerald-400 ring-2 ring-emerald-400/30 scale-105 shadow-lg' 
                                                                : 'border-slate-800 hover:border-slate-700 opacity-60 hover:opacity-100'
                                                        }`}
                                                    >
                                                        <img
                                                            src={getDisplayImageUrl(photo)}
                                                            alt={`Thumbnail ${idx + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                        {idx === 0 && (
                                                            <span className="absolute bottom-1 right-1 bg-black/80 text-[9px] text-emerald-400 px-1 rounded font-mono font-bold">
                                                                Cover
                                                            </span>
                                                        )}
                                                        {idx > 0 && (
                                                            <span className="absolute bottom-1 right-1 bg-black/80 text-[9px] text-slate-300 px-1 rounded font-mono">
                                                                #{idx + 1}
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Markdown Article Content */}
                            <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-white prose-strong:text-emerald-400 prose-code:text-cyan-400 leading-relaxed text-base sm:text-lg mb-12">
                                <ReactMarkdown
                                    components={{
                                        img: ({ node, ...props }) => (
                                            <div className="my-6 relative rounded-2xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950 flex items-center justify-center min-h-[200px] max-h-[500px]">
                                                <img
                                                    src={props.src}
                                                    alt=""
                                                    className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 pointer-events-none"
                                                />
                                                <img
                                                    {...props}
                                                    className="relative z-10 w-full max-h-[500px] h-auto object-contain rounded-2xl"
                                                />
                                            </div>
                                        )
                                    }}
                                >
                                    {post.content}
                                </ReactMarkdown>
                            </div>

                            {/* Dedicated "Additional Photos" Gallery Section */}
                            {additionalImages.length > 0 && (
                                <div className="pt-8 border-t border-slate-800/80">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                                        <div className="flex items-center gap-2.5">
                                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                                <Images size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-white">
                                                    Additional Article Photos
                                                </h3>
                                                <p className="text-xs text-slate-400">
                                                    {additionalImages.length} additional {additionalImages.length === 1 ? 'photo' : 'photos'} showcased in this post
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs text-slate-400 self-start sm:self-auto">
                                            Click any photo to enlarge in fullscreen
                                        </span>
                                    </div>

                                    <div className={`grid gap-4 ${
                                        additionalImages.length === 1 ? 'grid-cols-1' :
                                        additionalImages.length === 2 ? 'grid-cols-1 sm:grid-cols-2' :
                                        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                    }`}>
                                        {additionalImages.map((photo, i) => {
                                            // Determine index in allPhotos
                                            const photoIdxInAll = allPhotos.indexOf(photo);
                                            const targetIndex = photoIdxInAll >= 0 ? photoIdxInAll : i + 1;

                                            return (
                                                <motion.div
                                                    key={i}
                                                    whileHover={{ y: -4 }}
                                                    onClick={() => openLightbox(targetIndex)}
                                                    className="group relative rounded-2xl overflow-hidden border border-slate-800 hover:border-emerald-500/50 cursor-pointer bg-slate-900/60 aspect-video flex items-center justify-center transition-all shadow-xl"
                                                >
                                                    <img
                                                        src={getDisplayImageUrl(photo)}
                                                        alt={`Extra photo ${i + 1}`}
                                                        className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 pointer-events-none"
                                                    />
                                                    <img
                                                        src={getDisplayImageUrl(photo)}
                                                        alt={`Extra photo ${i + 1}`}
                                                        className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                    
                                                    {/* Hover Overlay with Caption */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 z-20">
                                                        <div>
                                                            <span className="text-xs font-bold text-white block">
                                                                Photo {i + 1}
                                                            </span>
                                                            <span className="text-[10px] text-emerald-400">
                                                                Click to enlarge
                                                            </span>
                                                        </div>
                                                        <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 backdrop-blur-md">
                                                            <Maximize2 size={16} />
                                                        </span>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            </AnimatePresence>

            {/* High-Resolution Fullscreen Lightbox Modal */}
            <AnimatePresence>
                {lightboxOpen && allPhotos.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightboxOpen(false)}
                        className="fixed inset-0 z-[160] flex flex-col items-center justify-between p-4 sm:p-8 bg-black/95 backdrop-blur-2xl"
                    >
                        {/* Lightbox Top Bar */}
                        <div className="w-full flex items-center justify-between z-20 max-w-6xl">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                                    {lightboxIndex + 1} / {allPhotos.length}
                                </span>
                                <span className="text-sm font-semibold text-white line-clamp-1 max-w-md hidden sm:inline">
                                    {post.title}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setLightboxOpen(false)}
                                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border border-white/10"
                                aria-label="Close fullscreen"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* Lightbox Center Image with Navigation */}
                        <div 
                            className="relative flex-1 w-full max-w-5xl flex items-center justify-center my-4 overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={getDisplayImageUrl(allPhotos[lightboxIndex])}
                                alt={post.title}
                                className="max-w-full max-h-[75vh] w-auto h-auto object-contain rounded-2xl shadow-2xl"
                            />

                            {/* Left and Right navigation buttons */}
                            {allPhotos.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
                                        }}
                                        className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/10 transition-all shadow-xl"
                                        aria-label="Previous photo"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
                                        }}
                                        className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/10 transition-all shadow-xl"
                                        aria-label="Next photo"
                                    >
                                        <ChevronRight size={24} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Lightbox Bottom Thumbnail Strip */}
                        {allPhotos.length > 1 && (
                            <div 
                                className="w-full max-w-xl flex items-center justify-center gap-3 overflow-x-auto pb-2 z-20"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {allPhotos.map((photo, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setLightboxIndex(i)}
                                        className={`w-14 h-10 sm:w-16 sm:h-12 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                                            lightboxIndex === i 
                                                ? 'border-emerald-400 scale-110 shadow-lg' 
                                                : 'border-white/20 opacity-50 hover:opacity-100'
                                        }`}
                                    >
                                        <img
                                            src={getDisplayImageUrl(photo)}
                                            alt={`Thumbnail ${i + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default PostModal;
