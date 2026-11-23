import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, Clock, Images } from 'lucide-react';
import { Link } from 'react-router-dom';
import { initialBlogPosts, parseAdditionalImages } from '../data/portfolio';
import PostModal from './PostModal';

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

const Blog = () => {
    const [posts, setPosts] = useState([]);
    const [selectedPost, setSelectedPost] = useState(null);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await fetch('/api/blog');
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.length > 0) {
                        setPosts(data);
                        return;
                    }
                }
            } catch (err) {
                console.error('Fetch blog error:', err);
            }
            setPosts(initialBlogPosts);
        };
        fetchPosts();
    }, []);

    const displayList = posts.length > 0 ? posts : initialBlogPosts;
    const limitedArticles = displayList.slice(0, 2);

    return (
        <section id="blog" className="py-24 bg-[#060a12] text-white relative">
            <div className="container mx-auto px-6 md:px-12 lg:px-20 max-w-7xl">
                {/* Section Header */}
                <div className="text-center mb-16 max-w-2xl mx-auto">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4"
                    >
                        Latest <span className="text-emerald-400">Insights</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-slate-400 text-base md:text-lg"
                    >
                        Sharing thoughts on AI, software architecture, development, and modern technologies.
                    </motion.p>
                </div>

                {/* 2 Column Grid from Mockup */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14 max-w-5xl mx-auto">
                    {limitedArticles.map((article, index) => {
                        const rawDate = article.display_date || article.published_date || article.date;
                        const formattedDate = formatBlogDate(rawDate) || 'FEB 2026';
                        const extraPhotos = parseAdditionalImages(article);
                        return (
                            <motion.article
                                key={article.id || index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                onClick={() => setSelectedPost({ ...article, date: formattedDate })}
                                className="bg-[#0b1322] border border-slate-800 rounded-3xl p-6 md:p-8 group cursor-pointer hover:border-emerald-500/40 transition-all duration-500 flex flex-col justify-between"
                            >
                                <div>
                                    {/* Cover Image Banner */}
                                    <div className="h-52 rounded-2xl bg-[#090e1a] border border-slate-800 mb-6 flex items-center justify-center overflow-hidden group-hover:border-emerald-500/40 transition-colors relative">
                                        {(article.image_url || article.imageUrl) ? (
                                            <>
                                                <img
                                                    src={getDisplayImageUrl(article.image_url || article.imageUrl)}
                                                    alt=""
                                                    className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 pointer-events-none"
                                                />
                                                <img
                                                    src={getDisplayImageUrl(article.image_url || article.imageUrl)}
                                                    alt={article.title}
                                                    className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </>
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                                                <ArrowRight size={20} />
                                            </div>
                                        )}

                                        {/* Multi-Photo Count Badge */}
                                        {extraPhotos.length > 0 && (
                                            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-slate-700/60 text-emerald-400 text-xs font-bold shadow-xl">
                                                <Images size={13} />
                                                <span>{1 + extraPhotos.length} Photos</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Thumbnail Preview strip for additional photos */}
                                    {extraPhotos.length > 0 && (
                                        <div className="flex items-center gap-2 mb-4 -mt-2">
                                            <div className="flex -space-x-2 overflow-hidden">
                                                {[article.image_url || article.imageUrl, ...extraPhotos].slice(0, 3).map((img, i) => (
                                                    <img
                                                        key={i}
                                                        src={getDisplayImageUrl(img)}
                                                        alt=""
                                                        className="inline-block h-6 w-6 rounded-full ring-2 ring-[#0b1322] object-cover"
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-[11px] font-medium text-slate-400">
                                                +{extraPhotos.length} more {extraPhotos.length === 1 ? 'photo' : 'photos'}
                                            </span>
                                        </div>
                                    )}

                                    {/* Meta info */}
                                    <div className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                        <span>{formattedDate}</span>
                                        <span>•</span>
                                        <span>{article.read_time || '5 MIN READ'}</span>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors leading-tight">
                                        {article.title}
                                    </h3>

                                    {/* Snippet */}
                                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 mb-6 font-normal">
                                        {article.content ? article.content.substring(0, 140).replace(/[#*`]/g, '') + '...' : ''}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 group-hover:translate-x-1 transition-transform">
                                    <span>Read Article</span>
                                    <ArrowRight size={14} />
                                </div>
                            </motion.article>
                        );
                    })}
                </div>

                {/* View All Posts Button */}
                <div className="text-center">
                    <Link
                        to="/blog"
                        className="inline-flex items-center gap-2 px-8 py-3.5 border border-slate-700 hover:border-emerald-400 text-white hover:text-emerald-400 font-bold text-sm rounded-xl bg-[#0b1322] transition-all duration-300"
                    >
                        <span>View All Posts</span>
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </div>

            <PostModal
                post={selectedPost}
                isOpen={!!selectedPost}
                onClose={() => setSelectedPost(null)}
            />
        </section>
    );
};

export default Blog;
