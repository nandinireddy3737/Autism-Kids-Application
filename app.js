/* global React, ReactDOM */
const { useEffect, useMemo, useRef, useState } = React;

// Assets (emoji/svgs for simplicity)
const FRUITS = [
  { id: 'apple', name: 'Apple', emoji: '🍎', color: '#ff6b6b' },
  { id: 'banana', name: 'Banana', emoji: '🍌', color: '#ffd166' },
  { id: 'grapes', name: 'Grapes', emoji: '🍇', color: '#b47fff' },
  { id: 'orange', name: 'Orange', emoji: '🍊', color: '#ffa24d' },
  { id: 'strawberry', name: 'Strawberry', emoji: '🍓', color: '#ff4d6d' },
  { id: 'watermelon', name: 'Watermelon', emoji: '🍉', color: '#7ad66a' },
  { id: 'pineapple', name: 'Pineapple', emoji: '🍍', color: '#ffd166' },
  { id: 'cherry', name: 'Cherry', emoji: '🍒', color: '#ff4d6d' },
  { id: 'peach', name: 'Peach', emoji: '🍑', color: '#ffb385' },
  { id: 'pear', name: 'Pear', emoji: '🍐', color: '#a3d977' },
  { id: 'kiwi', name: 'Kiwi', emoji: '🥝', color: '#88c057' },
  { id: 'mango', name: 'Mango', emoji: '🥭', color: '#ffa24d' },
  { id: 'blueberry', name: 'Blueberry', emoji: '🫐', color: '#6c75ff' },
  { id: 'lemon', name: 'Lemon', emoji: '🍋', color: '#ffe066' },
];

// Simple sound helper using Web Audio + fallback
function useSfx(enabled) {
  const ctxRef = useRef(null);
  const initializedRef = useRef(false);
  
  useEffect(() => {
    if (!enabled) return;
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) ctxRef.current = new Ctx();
    }
  }, [enabled]);

  function beep(type = 'click') {
    if (!enabled) return;
    try {
      const ctx = ctxRef.current;
      if (!ctx) return;
      
      // Resume context if suspended (required for user interaction)
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = 'sine';
      const now = ctx.currentTime;
      const freq = type === 'win' ? 880 : type === 'lose' ? 160 : 420;
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      o.start(now);
      o.stop(now + 0.2);
    } catch {}
  }
  return { beep };
}

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

function AppShell() {
  const [route, setRoute] = useLocalStorage('route', 'home');
  const [stars, setStars] = useLocalStorage('stars', 0);
  const sfx = useSfx(true);

  function go(to) { setRoute(to); sfx.beep('click'); }

  return (
    <div className="app-shell">
      <header className="header">
        <div className="brand">
          <Mascot />
          <h1>FRUIT <span>FRIENDS</span></h1>
        </div>
        <div className="stars" aria-label={`Stars: ${stars}`}>⭐ {stars}</div>
      </header>

      <main className="content">
        {route === 'home' && <Home go={go} sfx={sfx} />}
        {route === 'learn' && <Learn sfx={sfx} onEarn={() => setStars(s => s + 1)} />}
        {route === 'play' && <Play sfx={sfx} onEarn={() => setStars(s => s + 2)} />}
        {route === 'rewards' && <Rewards stars={stars} onReset={() => setStars(0)} />}
      </main>

      <nav className="nav">
        <button onClick={() => go('home')} aria-label="Home">🏠<div>Home</div></button>
        <button onClick={() => go('learn')} aria-label="Learn">🍏<div>Learn</div></button>
        <button onClick={() => go('play')} aria-label="Play">🎯<div>Play</div></button>
        <button onClick={() => go('rewards')} aria-label="Rewards">⭐<div>Rewards</div></button>
      </nav>
    </div>
  );
}

function Mascot() {
  // Simple SVG apple mascot
  return (
    <svg className="mascot" viewBox="0 0 128 128" aria-hidden>
      <circle cx="64" cy="70" r="48" fill="#ff6b6b" />
      <ellipse cx="64" cy="98" rx="32" ry="12" fill="#e25a5a" />
      <circle cx="48" cy="62" r="10" fill="#fff"/>
      <circle cx="80" cy="62" r="10" fill="#fff"/>
      <circle cx="48" cy="62" r="6" fill="#2a2a2a"/>
      <circle cx="80" cy="62" r="6" fill="#2a2a2a"/>
      <path d="M50 84 Q64 98 78 84" stroke="#2a2a2a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M64 24 C70 12 90 10 100 22" stroke="#2eab3e" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M64 24 C58 12 38 10 28 22" stroke="#2eab3e" strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="98" r="8" fill="#ff6b6b" />
      <circle cx="104" cy="98" r="8" fill="#ff6b6b" />
    </svg>
  );
}

function Home({ go, sfx }) {
  return (
    <section>
      <button className="big-button btn-yellow" onClick={() => go('learn')}>
        <span className="icon">🍓</span> Learn Fruits
      </button>
      <button className="big-button btn-green" onClick={() => go('play')}>
        <span className="icon">🎯</span> Play Games
      </button>
      <button className="big-button btn-orange" onClick={() => go('rewards')}>
        <span className="icon">⭐</span> My Rewards
      </button>

      <div className="card" style={{marginTop:12}}>
        <p style={{margin:0}}><strong>Tip:</strong> Tap fruits to hear their names. Earn stars by learning and playing!</p>
      </div>
    </section>
  );
}

function Learn({ sfx, onEarn }) {
  const [known, setKnown] = useLocalStorage('knownFruits', {});

  function speak(text) {
    try {
      const msg = new SpeechSynthesisUtterance(text);
      msg.rate = 0.9; msg.pitch = 1.1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(msg);
    } catch {}
  }

  function handleClick(fruit) {
    sfx.beep('click');
    speak(fruit.name);
    if (!known[fruit.id]) {
      const next = { ...known, [fruit.id]: true };
      setKnown(next);
      onEarn();
    }
  }

  const learnedCount = Object.keys(known).length;

  return (
    <section className="card">
      <h2 style={{marginTop:0}}>Learn Fruits</h2>
      <div className="fruit-grid">
        {FRUITS.map(f => (
          <div key={f.id} className="fruit-card" onClick={() => handleClick(f)} aria-label={f.name}>
            <div className="fruit-img" style={{fontSize:72}}>{f.emoji}</div>
            <div style={{fontWeight:700}}>{f.name}</div>
            {known[f.id] && <div className="stars" title="learned">⭐</div>}
          </div>
        ))}
      </div>
      <p style={{marginBottom:0}}>Learned: {learnedCount} / {FRUITS.length}</p>
    </section>
  );
}

function Play({ sfx, onEarn }) {
  return (
    <section className="game-area">
      <GuessGame sfx={sfx} onEarn={onEarn} />
      <DragMatch sfx={sfx} onEarn={onEarn} />
    </section>
  );
}

function GuessGame({ sfx, onEarn }) {
  const [answer, setAnswer] = useState(() => FRUITS[Math.floor(Math.random()*FRUITS.length)]);
  const choices = useMemo(() => {
    const pool = [...FRUITS].sort(() => Math.random() - 0.5).slice(0, 4);
    if (!pool.find(f => f.id === answer.id)) pool[Math.floor(Math.random()*4)] = answer;
    return pool.sort(() => Math.random() - 0.5);
  }, [answer]);

  function choose(f) {
    if (f.id === answer.id) {
      sfx.beep('win'); onEarn();
      setAnswer(FRUITS[Math.floor(Math.random()*FRUITS.length)]);
    } else { sfx.beep('lose'); }
  }

  return (
    <div className="card guess">
      <h3 style={{margin:0}}>Guess the Fruit</h3>
      <div className="mystery" style={{fontSize:110}} aria-label="mystery fruit">{answer.emoji}</div>
      <div className="choices">
        {choices.map(c => (
          <button key={c.id} className="big-button btn-yellow" onClick={() => choose(c)}>
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function DragMatch({ sfx, onEarn }) {
  // Drag the fruit to its name
  const [targets, setTargets] = useState(() => {
    return [...FRUITS].sort(() => Math.random()-0.5).slice(0,3);
  });
  const [done, setDone] = useState({});

  function onDrop(e, targetId) {
    const id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    if (id === targetId) {
      sfx.beep('win');
      setDone(d => ({ ...d, [targetId]: true }));
      onEarn();
    } else {
      sfx.beep('lose');
    }
  }

  function Draggable({ fruit }) {
    return (
      <div
        className="drag-item"
        draggable
        onDragStart={e => e.dataTransfer.setData('text/plain', fruit.id)}
      >
        <span style={{fontSize:30}}>{fruit.emoji}</span>
        <strong>{fruit.name}</strong>
      </div>
    );
  }

  return (
    <div className="card dnd">
      <div>
        <h3 style={{marginTop:0}}>Drag to Match</h3>
        {targets.map(f => <Draggable key={f.id} fruit={f} />)}
      </div>
      <div>
        <h3 style={{marginTop:0}}>Drop Here</h3>
        {targets.map(f => (
          <div key={f.id}
            className="drop-zone"
            onDragOver={e => e.preventDefault()}
            onDrop={e => onDrop(e, f.id)}
          >
            {done[f.id] ? <span style={{fontSize:26}}>✅ {f.name}</span> : <span>Drop {f.name}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function Rewards({ stars, onReset }) {
  const stickers = Math.min(12, Math.floor(stars / 3));
  return (
    <section className="card">
      <h2 style={{marginTop:0}}>My Rewards</h2>
      <p>Stars: <strong>{stars}</strong></p>
      <div className="row">
        <div>
          <p>Sticker Board:</p>
          <div className="fruit-grid">
            {Array.from({ length: stickers }).map((_, i) => (
              <div key={i} className="fruit-card" title="Sticker">{FRUITS[i % FRUITS.length].emoji}</div>
            ))}
          </div>
        </div>
        <div>
          <p>Keep learning and playing to earn more stickers!</p>
          <button className="big-button btn-orange" onClick={onReset}>Reset Rewards</button>
        </div>
      </div>
    </section>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AppShell />);



