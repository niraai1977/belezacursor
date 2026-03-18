import { Navigate } from 'react-router-dom';

// This page redirects to Landing page
// It exists for compatibility but the main landing is at "/"
const Index = () => {
  return <Navigate to="/" replace />;
};

export default Index;
