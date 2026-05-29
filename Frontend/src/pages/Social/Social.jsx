import React, { useState, useEffect, useCallback } from "react";
import { 
  ChatCircleText, 
  Heart, 
  PaperPlaneTilt, 
  Trash, 
  Image as ImageIcon,
  UserCircle,
  DotsThreeOutlineVertical
} from "phosphor-react";
import { socialService } from "../../services/Social.service";
import "./Social.css";

export default function Social() {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [loading, setLoading] = useState(false);

  // Load posts
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await socialService.getPosts();
      setPosts(res.data.data);
    } catch (err) {
      console.error("Failed to fetch posts", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Handle Create Post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    try {
      const params = new URLSearchParams();
      params.append('content', newPostContent);
      params.append('post_type', 'general');
      params.append('visibility', 'public');
      
      await socialService.createPost(params);
      setNewPostContent("");
      fetchPosts(); // Refresh list
    } catch (err) {
      alert("Error creating post");
    }
  };

  // Handle Like
  const handleLike = async (postId) => {
    try {
      const res = await socialService.toggleLike(postId);
      // Update local state to avoid full reload
      setPosts(posts.map(p => 
        p.id === postId 
          ? { ...p, likes: res.data.total_likes, liked_by_me: res.data.action === "liked" } 
          : p
      ));
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Delete
  const handleDelete = async (postId) => {
    if (!window.confirm("Bạn có chắc muốn xoá bài viết này?")) return;
    try {
      await socialService.deletePost(postId);
      setPosts(posts.filter(p => p.id !== postId));
    } catch (err) {
      alert("Không thể xoá bài viết");
    }
  };

  return (
    <div className="social-container">
      {/* Create Post Area */}
      <div className="create-post-card">
        <div className="create-header">
          <UserCircle size={40} weight="duotone" />
          <textarea 
            placeholder="Bạn đang nghĩ gì thế?"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
        </div>
        <div className="create-actions">
          
          <button 
            className="btn-primary" 
            onClick={handleCreatePost}
            disabled={!newPostContent.trim()}
            style={{borderRadius:"4px"}}
          >
            <PaperPlaneTilt size={20} weight="fill" /> Đăng bài
          </button>
        </div>
      </div>

      {/* Feed */}
      <div className="social-feed">
        {loading ? (
          <div className="loading-feed">Đang tải bảng tin...</div>
        ) : (
          posts.map((post) => (
            <PostCard 
              key={post.id} 
              post={post} 
              onLike={() => handleLike(post.id)}
              onDelete={() => handleDelete(post.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function PostCard({ post, onLike, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const toggleComments = async () => {
    if (!showComments) {
      const res = await socialService.getComments(post.id);
      setComments(res.data.data);
    }
    setShowComments(!showComments);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await socialService.addComment(post.id, commentText);
      setCommentText("");
      const res = await socialService.getComments(post.id); // Reload comments
      setComments(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-info">
          <div className="avatar-small">{post.author.username[0].toUpperCase()}</div>
          <div>
            <h4>{post.author.username}</h4>
            <span>{post.created_at}</span>
          </div>
        </div>
        <button onClick={onDelete} className="delete-btn">
          <Trash size={18} />
        </button>
      </div>

      <div className="post-content">
        <p>{post.content}</p>
        {post.image_url && post.image_url !== "string" && (
          <img src={post.image_url} alt="post" className="post-img" />
        )}
      </div>

      <div className="post-stats">
        <span>{post.likes} lượt thích</span>
        <span>{post.comments} bình luận</span>
      </div>

      <div className="post-actions">
        <button 
          className={`action-btn ${post.liked_by_me ? 'active' : ''}`}
          onClick={onLike}
        >
          <Heart size={22} weight={post.liked_by_me ? "fill" : "regular"} /> Thích
        </button>
        <button className="action-btn" onClick={toggleComments}>
          <ChatCircleText size={22} /> Bình luận
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          <form className="comment-input" onSubmit={submitComment}>
            <input 
              placeholder="Viết bình luận..." 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </form>
          <div className="comments-list">
            {comments.map(c => (
              <div key={c.id} className="comment-item">
                <strong>{c.author.username}:</strong> {c.content}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}