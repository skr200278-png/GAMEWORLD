import {
  Coffee,
  Compass,
  Cpu,
  Crosshair,
  Flame,
  Gamepad2,
  Gauge,
  Grid3X3,
  Puzzle,
  Shield,
  Spade,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case 'Flame':
      return <Flame className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Gauge':
      return <Gauge className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Puzzle':
      return <Puzzle className={className} />;
    case 'Crosshair':
      return <Crosshair className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Coffee':
      return <Coffee className={className} />;
    case 'Spade':
      return <Spade className={className} />;
    case 'Grid':
      return <Grid3X3 className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    default:
      return <Gamepad2 className={className} />;
  }
}
