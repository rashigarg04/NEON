import { useLocation, useNavigate } from 'react-router-dom';

// Scrolls to a home page section, opening the home page first if needed.
export default function useJumpToSection() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (id, block = 'start') => {
    if (pathname !== '/') navigate('/');
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block });
    // The home page grows as its sections load, so scroll again once it has settled.
    const delays = pathname === '/' ? [0] : [100, 800, 1800];
    delays.forEach((delay) => setTimeout(scroll, delay));
  };
}