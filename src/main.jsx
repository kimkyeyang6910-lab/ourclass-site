import { createRoot } from 'react-dom/client';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/home.css';
import './styles/level.css';
import './styles/price.css';
import './styles/class.css';
import Home from './pages/Home.jsx';
import Level from './pages/Level.jsx';
import Price from './pages/Price.jsx';
import Login from './pages/Login.jsx';
import ClassHome from './pages/Class.jsx';

const page = document.getElementById('root').dataset.page || 'home';

const view = {
  home: <Home />,
  kindergarten: <Level level="kindergarten" />,
  elementary: <Level level="elementary" />,
  secondary: <Level level="secondary" />,
  price: <Price />,
  login: <Login />,
  class: <ClassHome />,
}[page] || <Home />;

createRoot(document.getElementById('root')).render(view);
