'use client';

import { Flag, Heart, MessageCircle, Plus, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';

interface PostRow {
  _id: string;
  postType: string;
  title: string;
  body: string;
  familyAttribution?: string;
  regionName?: string;
  ingredientsList: string[];
  cookingSteps: string[];
  photos: string[];
  likes: string[];
  commentsCount: number;
  author?: { _id: string; name: string; username: string };
}

export default function CommunityPage() {
  const { user } = useApp();
  const router = useRouter();
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [postType, setPostType] = useState('all');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    postType: 'dadi_nani_kitchen' as 'food_diary' | 'dadi_nani_kitchen' | 'forgotten_flavour' | 'travel_note',
    title: '',
    body: '',
    familyAttribution: '',
    regionName: '',
    ingredientsText: '',
    photoUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, { _id: string; body: string; author?: { name: string } }[]>>({});

  const loadPosts = useCallback(async () => {
    const qs = postType === 'all' ? '' : `?postType=${postType}`;
    const res = await apiFetch<{ posts: PostRow[] }>(`/community/posts${qs}`);
    setPosts(res.posts);
  }, [postType]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handlePhotoUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string }>('/uploads/image', { method: 'POST', body: fd });
      setForm((p) => ({ ...p, photoUrl: res.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    await apiFetch('/community/posts', {
      method: 'POST',
      body: JSON.stringify({
        postType: form.postType,
        title: form.title,
        body: form.body,
        familyAttribution: form.familyAttribution || undefined,
        regionName: form.regionName || undefined,
        ingredientsList: form.ingredientsText.split(',').map((s) => s.trim()).filter(Boolean),
        photos: form.photoUrl ? [form.photoUrl] : [],
      }),
    });
    setForm({
      postType: 'dadi_nani_kitchen',
      title: '',
      body: '',
      familyAttribution: '',
      regionName: '',
      ingredientsText: '',
      photoUrl: '',
    });
    setShowForm(false);
    await loadPosts();
  };

  const handleLike = async (postId: string) => {
    if (!user) return router.push('/login');
    await apiFetch(`/community/posts/${postId}/like`, { method: 'POST' });
    await loadPosts();
  };

  const loadComments = async (postId: string) => {
    const list = await apiFetch<{ _id: string; body: string; author?: { name: string } }[]>(
      `/community/posts/${postId}/comments`
    );
    setCommentsByPost((p) => ({ ...p, [postId]: list }));
  };

  const handleAddComment = async (postId: string) => {
    if (!user) return router.push('/login');
    const body = (commentText[postId] || '').trim();
    if (!body) return;
    await apiFetch(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
    setCommentText((p) => ({ ...p, [postId]: '' }));
    await loadComments(postId);
    await loadPosts();
  };

  const handleReport = async (postId: string) => {
    if (!user) return router.push('/login');
    await apiFetch(`/community/posts/${postId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'Flagged by community member for moderation review' }),
    });
    alert('Thank you. Post has been queued for moderator review.');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
            Dadi Nani&apos;s Kitchen · Food Diaries · Forgotten Flavours
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35] mt-1">
            RAAS Culinary Community
          </h1>
        </div>
        <button
          onClick={() => (user ? setShowForm(!showForm) : router.push('/login'))}
          className="inline-flex items-center gap-2 rounded-full raas-gold-shimmer px-5 py-2.5 text-xs font-semibold text-[#FFF9EF]"
        >
          <Plus className="w-4 h-4" /> Share Recipe or Story
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { k: 'all', label: 'All Stories' },
          { k: 'dadi_nani_kitchen', label: "Dadi Nani's Kitchen" },
          { k: 'forgotten_flavour', label: 'Forgotten Flavours' },
          { k: 'food_diary', label: 'Food Diaries' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setPostType(t.k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              postType === t.k ? 'bg-[#702D35] text-[#FFF9EF]' : 'border border-[#D5AE69] bg-[#FFFDF8]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showForm && (
        <form onSubmit={handleCreatePost} className="raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Contribute to Living Memory</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <select
              value={form.postType}
              onChange={(e) => setForm({ ...form, postType: e.target.value as typeof form.postType })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              <option value="dadi_nani_kitchen">Dadi Nani&apos;s Kitchen</option>
              <option value="forgotten_flavour">Forgotten Flavour</option>
              <option value="food_diary">Food Diary</option>
              <option value="travel_note">Travel Note</option>
            </select>
            <input
              placeholder="Region / City (e.g. Madurai, Tamil Nadu)"
              value={form.regionName}
              onChange={(e) => setForm({ ...form, regionName: e.target.value })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <input
              placeholder="Family Attribution (e.g. Nani's 1965 Recipe)"
              value={form.familyAttribution}
              onChange={(e) => setForm({ ...form, familyAttribution: e.target.value })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
          </div>
          <input
            required
            placeholder="Title of your dish story or food diary"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3.5 py-2 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Share memories, regional cooking methods, and cultural context..."
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] p-3.5 text-sm"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <input
              placeholder="Key ingredients (comma-separated)"
              value={form.ingredientsText}
              onChange={(e) => setForm({ ...form, ingredientsText: e.target.value })}
              className="flex-1 rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#D5AE69] px-4 py-2 font-semibold text-[#702D35]">
              <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
              />
            </label>
          </div>
          <button type="submit" className="rounded-full bg-[#702D35] px-6 py-2 text-xs font-semibold text-[#FFF9EF]">
            Publish Entry
          </button>
        </form>
      )}

      <div className="space-y-6">
        {posts.map((post) => (
          <article key={post._id} className="raas-card rounded-3xl overflow-hidden">
            {post.photos?.[0] && (
              <div className="h-64">
                <HeritageImage src={post.photos[0]} alt={post.title} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-[#702D35]/10 px-3 py-1 font-semibold uppercase text-[#702D35]">
                  {post.postType.replace(/_/g, ' ')}
                </span>
                <span className="text-[#52634A] font-medium">
                  By {post.author?.name || 'Voyager'} {post.regionName ? `· ${post.regionName}` : ''}
                </span>
              </div>

              <h2 className="font-serif text-3xl font-bold text-[#702D35]">{post.title}</h2>
              {post.familyAttribution && (
                <p className="text-xs italic text-[#52634A]">{post.familyAttribution}</p>
              )}
              <p className="text-sm text-[#493329]/90 leading-relaxed whitespace-pre-line">{post.body}</p>

              {post.ingredientsList?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {post.ingredientsList.map((ing) => (
                    <span key={ing} className="rounded-full bg-[#F3EBDD] px-2.5 py-0.5 text-[11px] text-[#493329]">
                      {ing}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-[#D5AE69]/35 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post._id)}
                    className="inline-flex items-center gap-1 font-semibold text-[#702D35] hover:opacity-80"
                  >
                    <Heart className="w-4 h-4" /> {post.likes.length} Likes
                  </button>
                  <button
                    onClick={() => loadComments(post._id)}
                    className="inline-flex items-center gap-1 font-semibold text-[#52634A] hover:underline"
                  >
                    <MessageCircle className="w-4 h-4" /> {post.commentsCount} Comments
                  </button>
                </div>
                <button
                  onClick={() => handleReport(post._id)}
                  className="inline-flex items-center gap-1 text-[#493329]/60 hover:text-red-700"
                >
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              </div>

              {commentsByPost[post._id] && (
                <div className="mt-3 rounded-xl bg-[#FFF9EF] p-4 space-y-2 border border-[#D5AE69]/35">
                  {commentsByPost[post._id].map((c) => (
                    <p key={c._id} className="text-xs text-[#493329]">
                      <strong className="text-[#702D35]">{c.author?.name || 'Voyager'}:</strong> {c.body}
                    </p>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      value={commentText[post._id] || ''}
                      onChange={(e) => setCommentText((p) => ({ ...p, [post._id]: e.target.value }))}
                      placeholder="Write a comment..."
                      className="flex-1 rounded-full border border-[#D5AE69] bg-white px-3 py-1 text-xs"
                    />
                    <button
                      onClick={() => handleAddComment(post._id)}
                      className="rounded-full bg-[#702D35] px-4 py-1 text-xs font-semibold text-[#FFF9EF]"
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
