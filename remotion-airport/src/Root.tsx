import {Composition} from 'remotion';
import {AirportRaw, TOTAL_FRAMES} from './AirportRaw';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="AirportRaw"
    component={AirportRaw}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
