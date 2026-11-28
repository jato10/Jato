import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

// Raw cut: hard cuts, native audio, 1080x1920 @ 30fps = 35s.
// Videos are pre-trimmed H.264 proxies in public/ (see README).
type Shot =
  | {kind: 'video'; src: string; frames: number}
  | {kind: 'photo'; src: string; frames: number; move: 'zoomIn' | 'panRight' | 'panLeft'};

const SHOTS: Shot[] = [
  {kind: 'video', src: 'tarmac.mp4', frames: 180}, // 6s  hook: planes in the rain
  {kind: 'video', src: 'escalator.mp4', frames: 120}, // 4s  heading into the terminal
  {kind: 'video', src: 'fountain.mp4', frames: 210}, // 7s  light fountain
  {kind: 'video', src: 'tree.mp4', frames: 150}, // 5s  Christmas tree walk-by
  {kind: 'photo', src: 'snowflakes.jpg', frames: 90, move: 'zoomIn'}, // 3s
  {kind: 'photo', src: 'ornaments.jpg', frames: 90, move: 'panRight'}, // 3s
  {kind: 'photo', src: 'ad.jpg', frames: 65, move: 'panLeft'}, // ~2.2s
  {kind: 'video', src: 'selfie.mp4', frames: 145}, // ~4.8s close: wave
];

export const TOTAL_FRAMES = SHOTS.reduce((s, x) => s + x.frames, 0); // 1050

const FADE = 4; // frames of audio fade at each cut to avoid clicks

const edgeVolume = (f: number, len: number) =>
  interpolate(f, [0, FADE, len - FADE, len], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const Photo: React.FC<{src: string; frames: number; move: 'zoomIn' | 'panRight' | 'panLeft'}> = ({
  src,
  frames,
  move,
}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, frames], [0, 1], {extrapolateRight: 'clamp'});
  // Subtle handheld drift so stills don't feel frozen next to phone footage.
  const driftX = Math.sin(f / 9) * 4;
  const driftY = Math.cos(f / 11) * 3;
  let transform = '';
  let objectPosition = '50% 50%';
  if (move === 'zoomIn') {
    transform = `scale(${1.05 + t * 0.12})`;
  } else {
    const p = move === 'panRight' ? t : 1 - t;
    objectPosition = `${15 + p * 70}% 50%`;
    transform = `scale(1.08)`;
  }
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          transform: `translate(${driftX}px, ${driftY}px) ${transform}`,
        }}
      />
    </AbsoluteFill>
  );
};

export const AirportRaw: React.FC = () => {
  let from = 0;
  const photoStart = SHOTS.slice(0, 4).reduce((s, x) => s + x.frames, 0);
  const photoFrames = SHOTS.filter((s) => s.kind === 'photo').reduce((s, x) => s + x.frames, 0);

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {SHOTS.map((shot) => {
        const start = from;
        from += shot.frames;
        return (
          <Sequence key={shot.src} from={start} durationInFrames={shot.frames}>
            {shot.kind === 'video' ? (
              <OffthreadVideo
                src={staticFile(shot.src)}
                volume={(f) => edgeVolume(f, shot.frames)}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            ) : (
              <Photo src={shot.src} frames={shot.frames} move={shot.move} />
            )}
          </Sequence>
        );
      })}

      {/* Terminal ambience under the photo block so it doesn't drop to silence. */}
      <Sequence from={photoStart} durationInFrames={photoFrames}>
        <Audio
          src={staticFile('ambience.m4a')}
          volume={(f) =>
            interpolate(f, [0, 8, photoFrames - 8, photoFrames], [0, 0.8, 0.8, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      </Sequence>
    </AbsoluteFill>
  );
};
