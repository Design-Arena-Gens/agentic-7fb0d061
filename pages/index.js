import { useEffect, useRef, useState, useCallback } from 'react';

const WIDTH = 960;
const HEIGHT = 540;
const DURATION = 16000;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeInOut = (t) => 0.5 * (1 - Math.cos(Math.PI * clamp01(t)));

function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#040c1f');
  gradient.addColorStop(0.5, '#101d3d');
  gradient.addColorStop(1, '#04060d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgba(250, 250, 255, 0.08)';
  for (let i = 0; i < 130; i += 1) {
    const x = (i * 73) % WIDTH;
    const y = (i * 211) % HEIGHT;
    ctx.globalAlpha = (Math.sin((i * 0.15) + performance.now() * 0.0003) + 1) * 0.25 + 0.1;
    ctx.fillRect(x, y, 1.8, 1.8);
  }
  ctx.globalAlpha = 1;

  const groundGradient = ctx.createLinearGradient(0, HEIGHT * 0.55, 0, HEIGHT);
  groundGradient.addColorStop(0, 'rgba(12, 20, 28, 0.3)');
  groundGradient.addColorStop(1, 'rgba(6, 14, 28, 0.9)');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, HEIGHT * 0.55, WIDTH, HEIGHT * 0.45);

  ctx.strokeStyle = 'rgba(58, 255, 253, 0.2)';
  ctx.lineWidth = 1;
  const gridSpacing = 60;
  for (let y = 0; y < HEIGHT; y += gridSpacing) {
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT - y * 0.4);
    ctx.lineTo(WIDTH, HEIGHT - y * 0.4 - 40);
    ctx.stroke();
  }
}

function drawRobot(ctx, state) {
  const { x, y, armCharge } = state;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = '#1f2a40';
  ctx.strokeStyle = '#00f6ff';
  ctx.lineWidth = 3;
  ctx.fillRect(-32, -80, 64, 90);
  ctx.strokeRect(-32, -80, 64, 90);

  const visorGradient = ctx.createLinearGradient(-22, -70, 22, -70);
  visorGradient.addColorStop(0, '#00f6ff');
  visorGradient.addColorStop(1, '#3a5bff');
  ctx.fillStyle = visorGradient;
  ctx.fillRect(-22, -70, 44, 18);

  ctx.fillStyle = '#121829';
  ctx.fillRect(-22, -52, 44, 22);

  ctx.fillStyle = '#273450';
  ctx.fillRect(-24, 10, 18, 40);
  ctx.fillRect(6, 10, 18, 40);
  ctx.strokeRect(-24, 10, 18, 40);
  ctx.strokeRect(6, 10, 18, 40);

  ctx.save();
  const chargeRotation = lerp(-0.3, 0.4, armCharge);
  ctx.translate(26, -28);
  ctx.rotate(chargeRotation);
  ctx.fillStyle = '#283652';
  ctx.strokeStyle = '#3afffd';
  ctx.fillRect(-8, -8, 36, 16);
  ctx.strokeRect(-8, -8, 36, 16);

  const cannonGlow = ctx.createRadialGradient(26, 0, 4, 26, 0, 22);
  cannonGlow.addColorStop(0, `rgba(93, 255, 246, ${0.7 * armCharge})`);
  cannonGlow.addColorStop(1, 'rgba(93, 255, 246, 0)');
  ctx.fillStyle = cannonGlow;
  ctx.beginPath();
  ctx.arc(26, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, -98, 28, Math.PI, 0);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#3afffd';
  ctx.stroke();

  ctx.restore();
}

function drawAlien(ctx, state) {
  const { x, y, hover, aura } = state;
  ctx.save();
  ctx.translate(x, y - hover * 16);

  const glow = ctx.createRadialGradient(0, -40, 0, 0, -40, 60);
  glow.addColorStop(0, `rgba(255, 98, 140, ${0.65 + aura * 0.3})`);
  glow.addColorStop(1, 'rgba(255, 98, 140, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -40, 60, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3e0f4a';
  ctx.strokeStyle = '#ff3a85';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -45, 42, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffe1f7';
  ctx.beginPath();
  ctx.ellipse(-16, -56, 12, 18, 0.2, 0, Math.PI * 2);
  ctx.ellipse(16, -56, 12, 18, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#401a52';
  ctx.beginPath();
  ctx.ellipse(-16, -56, 6, 12, 0.2, 0, Math.PI * 2);
  ctx.ellipse(16, -56, 6, 12, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#56165d';
  ctx.beginPath();
  ctx.ellipse(0, -12, 42, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3e0f4a';
  ctx.fillRect(-14, 20, 14, 40);
  ctx.fillRect(0, 20, 14, 40);
  ctx.strokeRect(-14, 20, 14, 40);
  ctx.strokeRect(0, 20, 14, 40);

  ctx.restore();
}

function drawLaser(ctx, origin, target, intensity) {
  const glow = ctx.createLinearGradient(origin.x, origin.y, target.x, target.y);
  glow.addColorStop(0, `rgba(0, 255, 247, ${0.6 * intensity})`);
  glow.addColorStop(1, `rgba(58, 255, 253, 0)`);
  ctx.strokeStyle = glow;
  ctx.lineWidth = 14 * intensity;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();

  ctx.strokeStyle = `rgba(224, 255, 255, ${0.85 * intensity})`;
  ctx.lineWidth = 4 * intensity;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
}

function drawPlasmaOrb(ctx, position, radius, pulse) {
  const grad = ctx.createRadialGradient(position.x, position.y, radius * 0.2, position.x, position.y, radius);
  grad.addColorStop(0, `rgba(255, 64, 112, ${0.8 + pulse * 0.2})`);
  grad.addColorStop(0.6, `rgba(255, 153, 204, ${0.4 + pulse * 0.4})`);
  grad.addColorStop(1, 'rgba(255, 64, 112, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 240, 250, ${0.8 + pulse * 0.2})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(position.x, position.y, radius * 0.6 + pulse * 8, 0, Math.PI * 2);
  ctx.stroke();
}

function drawShockwave(ctx, center, radius, strength) {
  if (strength <= 0) return;
  ctx.strokeStyle = `rgba(93, 255, 246, ${strength * 0.7})`;
  ctx.lineWidth = 3 + strength * 6;
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEnergyTrail(ctx, start, end, opacity) {
  if (opacity <= 0) return;
  ctx.strokeStyle = `rgba(255, 64, 112, ${opacity})`;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  ctx.strokeStyle = `rgba(255, 180, 220, ${opacity * 0.6})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
}

function useDuelAnimation({ canvasRef, onFinish, active, restartToken }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) {
      return () => {};
    }
    const ctx = canvas.getContext('2d');
    let frameId = null;
    let startTime = null;

    const render = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = clamp01(elapsed / DURATION);

      drawBackground(ctx);

      const robotX = lerp(-120, WIDTH * 0.32, easeInOut(Math.min(progress / 0.2, 1)));
      const alienX = lerp(WIDTH + 120, WIDTH * 0.68, easeInOut(Math.min((progress - 0.02) / 0.2, 1)));
      const robotState = {
        x: robotX,
        y: HEIGHT * 0.62,
        armCharge: progress < 0.28 ? progress * 0.8 : Math.min(1, (progress - 0.28) / 0.12)
      };
      const alienState = {
        x: alienX,
        y: HEIGHT * 0.62,
        hover: Math.sin(progress * Math.PI * 2 * 1.5) * 0.4 + easeInOut(Math.max(0, progress - 0.3) * 1.2),
        aura: easeInOut(Math.max(0, progress - 0.35) * 1.4)
      };

      drawRobot(ctx, robotState);
      drawAlien(ctx, alienState);

      if (progress > 0.34 && progress < 0.6) {
        const chargeIntensity = clamp01((progress - 0.34) / 0.14);
        drawLaser(
          ctx,
          { x: robotState.x + 72, y: robotState.y - 32 },
          { x: lerp(robotState.x + 72, alienState.x, easeInOut(chargeIntensity)), y: lerp(robotState.y - 32, alienState.y - 40, chargeIntensity) },
          chargeIntensity
        );
      }

      if (progress > 0.55 && progress < 0.82) {
        const attackProgress = clamp01((progress - 0.55) / 0.27);
        const start = { x: alienState.x - 10, y: alienState.y - 50 - Math.sin(attackProgress * Math.PI) * 80 };
        const end = { x: lerp(start.x, robotState.x + 10, easeInOut(attackProgress)), y: lerp(start.y, robotState.y - 20, easeInOut(attackProgress)) };
        const pulse = 0.6 + Math.sin(performance.now() * 0.01) * 0.2;
        drawEnergyTrail(ctx, start, end, 0.3 + attackProgress * 0.6);
        drawPlasmaOrb(ctx, end, 26 + attackProgress * 20, pulse);
      }

      if (progress > 0.78 && progress < 0.92) {
        const shield = clamp01((progress - 0.78) / 0.1);
        drawShockwave(ctx, { x: robotState.x + 20, y: robotState.y - 20 }, 40 + shield * 80, 0.35 + shield * 0.4);
      }

      if (progress > 0.88) {
        const explosion = clamp01((progress - 0.88) / 0.12);
        drawShockwave(ctx, { x: lerp(robotState.x, alienState.x, 0.5), y: robotState.y - 40 }, 30 + explosion * 180, 0.4 - explosion * 0.2);
        ctx.fillStyle = `rgba(255, 214, 92, ${0.6 - explosion * 0.5})`;
        ctx.beginPath();
        ctx.arc(lerp(robotState.x, alienState.x, 0.5), robotState.y - 40, 50 + explosion * 160, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < DURATION) {
        frameId = requestAnimationFrame(render);
      } else {
        onFinish();
      }
    };

    frameId = requestAnimationFrame(render);

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [active, canvasRef, onFinish, restartToken]);
}

export default function Home() {
  const canvasRef = useRef(null);
  const recorderRef = useRef(null);
  const dataRef = useRef([]);
  const recordingResolveRef = useRef(null);
  const [duelActive, setDuelActive] = useState(false);
  const [status, setStatus] = useState('Ready to orchestrate the duel.');
  const [videoUrl, setVideoUrl] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, []);

  useDuelAnimation({
    canvasRef,
    active: duelActive,
    restartToken,
    onFinish: () => {
      setDuelActive(false);
      setStatus(isRecording ? 'Duel captured. Finalizing video...' : 'Duel complete.');
      if (isRecording && recorderRef.current && recorderRef.current.state === 'recording') {
        recorderRef.current.stop();
      }
    }
  });

  const resetAndStartDuel = useCallback(() => {
    setVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setRestartToken((token) => token + 1);
    setStatus('Duel in motion...');
    setDuelActive(true);
  }, []);

  const startRecording = useCallback(async () => {
    if (!isClient) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const stream = canvas.captureStream(60);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
      dataRef.current = [];
      recorderRef.current = recorder;

      const completionPromise = new Promise((resolve) => {
        recordingResolveRef.current = resolve;
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          dataRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const recordedChunks = dataRef.current;
        const blob = new Blob(recordedChunks, { type: recorder.mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setStatus('Video ready. Download or replay the duel.');
        setIsRecording(false);
        if (recordingResolveRef.current) recordingResolveRef.current();
        recordingResolveRef.current = null;
      };

      recorder.start();
      setIsRecording(true);
      setStatus('Recording duel in progress...');
      resetAndStartDuel();
      await completionPromise;
    } catch (error) {
      console.error('Recording failed', error);
      setStatus('Recording failed. Try again.');
      setIsRecording(false);
      setDuelActive(false);
    }
  }, [isClient, resetAndStartDuel]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      setStatus('Finalizing recording...');
      recorderRef.current.stop();
    }
  }, []);

  const playWithoutRecording = useCallback(() => {
    resetAndStartDuel();
  }, [resetAndStartDuel]);

  return (
    <main>
      <div className="panel">
        <h1>Robot vs Alien: Duel Protocol</h1>
        <p>
          Witness an original cinematic duel between a cybernetic sentinel and an intergalactic warrior.
          Trigger the encounter, capture it as a high-energy video, and download the results instantly.
        </p>
        <div className="canvas-wrapper">
          {isClient ? (
            <canvas
              ref={canvasRef}
              width={WIDTH}
              height={HEIGHT}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          ) : (
            <div style={{ width: '100%', paddingTop: '56.25%', background: 'rgba(12, 20, 38, 0.6)' }} />
          )}
          <div className="canvas-overlay" />
        </div>
        <div className="controls">
          <button onClick={playWithoutRecording} disabled={duelActive || isRecording}>
            Run Duel Simulation
          </button>
          <button onClick={startRecording} disabled={duelActive || isRecording}>
            Record Duel Video
          </button>
          <button onClick={stopRecording} disabled={!isRecording}>
            Stop Recording
          </button>
        </div>
        <p className="status">{status}</p>
        {videoUrl && (
          <div className="video-preview">
            <video src={videoUrl} controls playsInline />
            <a href={videoUrl} download="robot-vs-alien-duel.webm">
              <button>Download Video</button>
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
