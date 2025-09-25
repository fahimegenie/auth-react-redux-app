import React from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../hooks/reduxHooks';
import { 
  User, 
  FileText, 
  Database, 
  Globe,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { posts } = useAppSelector((state) => state.posts);

  const stats = [
    {
      title: 'User Profile',
      value: user?.name || 'Guest',
      icon: User,
      variant: 'primary',
      description: 'Logged in user',
      link: '/profile'
    },
    {
      title: 'Total Posts',
      value: posts.length,
      icon: FileText,
      variant: 'success',
      description: 'Available posts',
      link: '/posts'
    },
    {
      title: 'API Environment',
      value: import.meta.env.VITE_APP_ENV,
      icon: Database,
      variant: 'info',
      description: 'Current environment'
    },
    {
      title: 'API Base URL',
      value: 'Connected',
      icon: Globe,
      variant: 'warning',
      description: 'API status'
    }
  ];

  return (
    <div className="container-fluid">
      <div className="row mb-4">
        <div className="col">
          <h1 className="h2 fw-bold text-dark">Dashboard</h1>
          <p className="text-muted">Welcome to your application dashboard</p>
        </div>
      </div>

      <div className="row g-4">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          const cardContent = (
            <>
              <div className={`bg-${stat.variant}-subtle rounded-circle p-3 d-inline-flex mb-3`}>
                <IconComponent size={24} className={`text-${stat.variant}`} />
              </div>
              <h3 className="h4 fw-bold text-dark">{stat.value}</h3>
              <h6 className="text-uppercase text-muted small fw-bold">{stat.title}</h6>
              <p className="text-muted small mb-0">{stat.description}</p>
              {stat.link && (
                <div className="mt-3">
                  <ArrowRight size={16} className="text-muted" />
                </div>
              )}
            </>
          );

          return (
            <div key={index} className="col-12 col-sm-6 col-lg-3">
              {stat.link ? (
                <Link 
                  to={stat.link} 
                  className="card h-100 card-hover border-0 shadow-sm text-decoration-none"
                >
                  <div className="card-body text-center">
                    {cardContent}
                  </div>
                </Link>
              ) : (
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body text-center">
                    {cardContent}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="row mt-5">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h5 className="mb-0 fw-bold">Environment Information</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <dl className="row">
                    <dt className="col-sm-4">App Name:</dt>
                    <dd className="col-sm-8">{import.meta.env.VITE_APP_NAME}</dd>
                    
                    <dt className="col-sm-4">Environment:</dt>
                    <dd className="col-sm-8">
                      <span className={`badge bg-${import.meta.env.VITE_APP_ENV === 'production' ? 'success' : 'warning'}`}>
                        {import.meta.env.VITE_APP_ENV}
                      </span>
                    </dd>
                  </dl>
                </div>
                <div className="col-md-6">
                  <dl className="row">
                    <dt className="col-sm-4">API Base URL:</dt>
                    <dd className="col-sm-8">
                      <code className="text-break">{import.meta.env.VITE_API_BASE_URL}</code>
                    </dd>
                    
                    <dt className="col-sm-4">Debug Mode:</dt>
                    <dd className="col-sm-8">
                      <span className={`badge bg-${import.meta.env.VITE_DEBUG === 'true' ? 'info' : 'secondary'}`}>
                        {import.meta.env.VITE_DEBUG === 'true' ? 'Enabled' : 'Disabled'}
                      </span>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;