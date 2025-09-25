import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { fetchPosts } from '../store/slices/postSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Search, RefreshCw, Eye } from 'lucide-react';

const Posts = () => {
  const dispatch = useAppDispatch();
  const { posts, isLoading, error } = useAppSelector((state) => state.posts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPosts, setFilteredPosts] = useState([]);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  useEffect(() => {
    if (posts) {
      const filtered = posts.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.body.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPosts(filtered);
    }
  }, [posts, searchTerm]);

  const handleRefresh = () => {
    dispatch(fetchPosts());
  };

  if (isLoading && posts.length === 0) {
    return <LoadingSpinner text="Loading posts..." fullScreen />;
  }

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 fw-bold text-dark">Posts</h1>
              <p className="text-muted">Manage and view all posts</p>
            </div>
            <button 
              className="btn btn-outline-primary d-flex align-items-center"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw size={16} className="me-2" />
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      <ErrorMessage error={error} onRetry={handleRefresh} dismissible />

      <div className="row mb-4">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text">
              <Search size={16} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="row g-4">
        {filteredPosts.map((post) => (
          <div key={post.id} className="col-12 col-lg-6">
            <div className="card h-100 card-hover border-0 shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="card-title h6 fw-bold text-dark mb-0">
                    {post.title}
                  </h5>
                  <span className="badge bg-primary">ID: {post.id}</span>
                </div>
                <p className="card-text text-muted small">
                  {post.body}
                </p>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <small className="text-muted">
                    User ID: {post.userId}
                  </small>
                  <Link 
                    to={`/posts/${post.id}`} 
                    className="btn btn-outline-primary btn-sm d-flex align-items-center"
                  >
                    <Eye size={14} className="me-1" />
                    View
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPosts.length === 0 && !isLoading && (
        <div className="row">
          <div className="col">
            <div className="card text-center border-0 shadow-sm">
              <div className="card-body py-5">
                <p className="text-muted mb-0">No posts found matching your search criteria.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Posts;