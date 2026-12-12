import { GameOverlay } from './GameOverlay.tsx';
import '../styles/ui.css';
import './gameOverlay.css';

// The labs use native controls. A background pattern needs no render loop.
export default function LegacyApp() {
  return <GameOverlay />;
}
