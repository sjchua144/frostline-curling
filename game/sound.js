// Short impact resonances and filtered friction noise. No samples to load.
let audio, master, slideGain, brushGain;
export function iceSound(speed,brushing,time) {
  if(!audio) return;
  slideGain.setTargetAtTime(speed/3100,audio.currentTime,.08);
  const swish=.16+.11*Math.sin(time*32);
  brushGain.setTargetAtTime(brushing?swish:0,audio.currentTime,.026);
}
export function enableSound(muted) {
  if (!audio) {
    audio=new AudioContext();
    master=audio.createGain();
    master.connect(audio.destination);
    const block=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const samples=block.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const friction=(frequency) => {
      const src=audio.createBufferSource();
      const filter=audio.createBiquadFilter();
      filter.type='bandpass'; filter.frequency.value=frequency;
      const gain=audio.createGain(); gain.gain.value=0;
      src.buffer=block; src.loop=true;
      src.connect(filter).connect(gain).connect(master); src.start();
      return gain.gain;
    };
    slideGain=friction(450);
    brushGain=friction(4300);
  }
  if(audio.state==='suspended') audio.resume();
  master.gain.value=muted?0:.46;
}
export function tap(strength=150) {
  if (!audio) return;
  const start=audio.currentTime;
  for (const hz of [475,1180,2300]) {
    const tone=audio.createOscillator();
    tone.frequency.value=hz;
    const env=audio.createGain();
    env.gain.setValueAtTime(Math.min(0.4,strength/780)*475/hz,start);
    env.gain.exponentialRampToValueAtTime(.0001,start+.18);
    tone.connect(env).connect(master);
    tone.start(start); tone.stop(start+.19);
  }
}
