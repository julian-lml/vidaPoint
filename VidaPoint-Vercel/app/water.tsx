"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// The signed height field bends the submerged colors and the reflected sky separately.
const fragment = `
precision mediump float;
uniform vec2 size;
uniform float clock;
uniform sampler2D wake;
uniform vec2 texel;
float hash(vec2 p){return fract(sin(dot(mod(p,128.),vec2(27.17,63.91)))*1543.83);}
float noise(vec2 p){vec2 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(c),hash(c+vec2(1,0)),f.x),mix(hash(c+vec2(0,1)),hash(c+1.),f.x),f.y);}
float pigment(vec2 p){return noise(p)*.5+noise(p*2.15)*.26+noise(p*4.7)*.14+noise(p*11.)*.07+noise(p*25.)*.03;}
void main(){
 vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
 vec2 slope=vec2(
   texture2D(wake,uv+vec2(texel.x,0.)).r-texture2D(wake,uv-vec2(texel.x,0.)).r,
   texture2D(wake,uv+vec2(0.,texel.y)).r-texture2D(wake,uv-vec2(0.,texel.y)).r);
 vec2 aspect=vec2(size.y/size.x,1.);
 vec2 water=uv/ aspect;
 float swell=sin(water.x*12.+water.y*5.-clock*.48);
 vec2 normal=slope*.85+vec2(swell,cos(water.y*15.-clock*.37))*.011;
 uv+=normal*.085*aspect;
 vec2 drift=vec2(sin(clock*.14),cos(clock*.12))*.14;
 float n=pigment(uv*8.+drift);
 float edge=(n-.48)*.104;
 float a=length((uv-vec2(.94,-.17))*vec2(1.18,.89))-.45+edge;
 float b=length((uv-vec2(.18,1.23))*vec2(1.22,1.05))-.32+edge;
 float c=length((uv-vec2(.73,1.25))*vec2(1.7,.9))-.32+edge;
 if(size.x < size.y && size.x < 651.) {
   a=length((uv-vec2(1.21,.01))*vec2(1.4,1.))-.40+edge;
   b=length((uv-vec2(.20,1.20))*vec2(.74,1.4))-.48+edge;
 }
 vec3 shallows=mix(vec3(.882,.947,.908),vec3(.976,.978,.918),n);vec3 teal=mix(vec3(.035,.31,.32),vec3(.29,.56,.54),n);
 vec3 color=mix(shallows,teal,1.-smoothstep(-.04,.019,a));
 color=mix(color,mix(vec3(.035,.15,.15),teal,n),1.-smoothstep(-.035,.021,b));
 color=mix(color,mix(vec3(.81,.58,.53),vec3(.94,.77,.69),n),1.-smoothstep(-.036,.018,c));
 // Diffuse underwater light moves through the shallows as the surface tilts.
 vec2 bed=uv/aspect;
 float crossed=sin(bed.x*22.+2.6*sin(bed.y*11.+clock*.24)+clock*.32)
              +cos(bed.y*24.+2.2*sin(bed.x*13.-clock*.29));
 float caustic=exp(-abs(crossed)*6.);
 float glint=smoothstep(.018,.14,dot(normal,normalize(vec2(-.5,-.85))));
 color=mix(color,vec3(.96,1.,.975),.036+.075*caustic+.29*glint);
 color+=vec3(-.03,.026,.031)*min(length(slope)*2.,1.);
 gl_FragColor=vec4(color,1.);
}`;
export default function Water() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(true);
  const pauseRef = useRef(true);
  useEffect(() => {
    pauseRef.current = paused;
  }, [paused]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    const sync = () => {
      pauseRef.current = media.matches;
      setPaused(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    const el = canvas.current!,
      hero = el.parentElement!;
    const gl = el.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    function clearMedia() {
      media.removeEventListener("change", sync);
    }
    if (!gl) {
      el.hidden = true;
      return clearMedia;
    }
    const program = gl.createProgram()!;
    const shaders = [
      [
        gl.VERTEX_SHADER,
        "attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}",
      ],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const;
    for (const [type, code] of shaders) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      el.hidden = true;
      gl.deleteProgram(program);
      return clearMedia;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const pos = gl.getAttribLocation(program, "pos");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "size"),
      time = gl.getUniformLocation(program, "clock"),
      texel = gl.getUniformLocation(program, "texel");
    let columns = 0, rows = 0;
    let heights = new Float32Array(0), past = new Float32Array(0);
    let pixels = new Uint8Array(0);
    let accumulator = 0;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, "wake"), 0);
    let previous: { x: number; y: number; id: number; time: number } | null =
      null;
    let lastStroke = -Infinity;
    const touchScreen = matchMedia("(pointer: coarse)");
    let nextSwell = 0;
    let elapsed = 0,
      frame = 0,
      last = 0,
      visible = true,
      dirty = true;
    function resize() {
      const ratio = Math.min(1, 960 / el.clientWidth);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      columns = Math.max(8, Math.min(240, Math.ceil(el.clientWidth / 4)));
      rows = Math.max(8, Math.round(columns * el.clientHeight / el.clientWidth));
      heights = new Float32Array(columns * rows);
      past = new Float32Array(heights.length);
      pixels = new Uint8Array(heights.length).fill(128);
      gl!.pixelStorei(gl!.UNPACK_ALIGNMENT, 1);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.LUMINANCE, columns, rows, 0, gl!.LUMINANCE, gl!.UNSIGNED_BYTE, pixels);
      gl!.uniform2f(texel, 1/columns, 1/rows);
      lastStroke=-Infinity;
      accumulator=0;
      previous = null;
      dirty = true;
    }
    // Inject a narrow, smooth displacement along the whole pointer segment.
    function disturb(x:number,y:number,strength:number){
      const radius=2.8;
      for(let j=Math.max(1,Math.floor(y-radius));j<=Math.min(rows-2,y+radius);j++){
        for(let i=Math.max(1,Math.floor(x-radius));i<=Math.min(columns-2,x+radius);i++){
          const q=((x-i)**2+(y-j)**2)/(radius*radius);
          if(q>=1)continue;
          const index=j*columns+i;
          const delta=strength*(1-q)**2;
          heights[index]-=delta;
          past[index]-=delta;
        }
      }
    }
    // Damped wave equation on a uniform grid. Fixed time steps keep propagation
    // speed independent of pointer event rate and display refresh rate.
    function advance(){
      for(let y=1;y<rows-1;y++){
        for(let x=1;x<columns-1;x++){
          const i=y*columns+x;
          const center=heights[i];
          const curvature=heights[i-1]+heights[i+1]+heights[i-columns]+heights[i+columns]-4*center;
          past[i]=center+.979*(center-past[i])+.32*curvature;
        }
      }
      [past,heights]=[heights,past];
    }
    function endStroke() {
      previous = null;
    }
    function pointer(event: PointerEvent) {
      if (pauseRef.current || !event.isPrimary) {
        endStroke();
        return;
      }
      const rect = el.getBoundingClientRect();
      const scale = columns / rect.width;
      const samples = event.getCoalescedEvents?.();
      for (const sample of samples?.length ? samples : [event]) {
        const x = (sample.clientX - rect.left) * scale;
        const y = ((sample.clientY - rect.top) * rows) / rect.height;
        if (
          previous &&
          previous.id === event.pointerId &&
          sample.timeStamp - previous.time < 200 &&
          (x !== previous.x || y !== previous.y)
        ) {
          const dx=x-previous.x,dy=y-previous.y;
          const distance=Math.hypot(dx,dy);
          const count=Math.max(1,Math.ceil(distance));
          for(let i=1;i<=count;i++){
            const t=i/count;
            disturb(previous.x+dx*t,previous.y+dy*t,.24*distance/count);
          }
          lastStroke = performance.now();
        }
        previous = { x, y, id: event.pointerId, time: sample.timeStamp };
      }
    }
    function render(now: number) {
      frame = requestAnimationFrame(render);
      if (
        !visible ||
        (!dirty &&
          (pauseRef.current ||
            now - last < (now - lastStroke < 2000 ? 15 : 42)))
      )
        return;
      if (!pauseRef.current) elapsed += Math.min((now - last) / 1000, 0.06);
      const dt = Math.max(0, now - last);
      last = now;
      dirty = false;
      if (touchScreen.matches && !pauseRef.current && elapsed >= nextSwell) {
        const x = columns * (.42 + Math.sin(elapsed * .6) * .25);
        disturb(x, rows * .82, .85);
        lastStroke = now;
        nextSwell = elapsed + 2.6;
      }
      if(Number.isFinite(lastStroke)){
        if(now-lastStroke<3200){
          accumulator+=Math.min(dt/1000,.065);
          while(accumulator>=1/90){advance();accumulator-=1/90}
          for(let i=0;i<pixels.length;i++) pixels[i]=Math.round(Math.max(0,Math.min(255,128+heights[i]*100)));
        }else{
          pixels.fill(128);heights.fill(0);past.fill(0);accumulator=0;lastStroke=-Infinity;
        }
        gl!.texSubImage2D(gl!.TEXTURE_2D,0,0,0,columns,rows,gl!.LUMINANCE,gl!.UNSIGNED_BYTE,pixels);
      }
      gl!.viewport(0, 0, el.width, el.height);
      gl!.uniform2f(size, el.width, el.height);
      gl!.uniform1f(time, elapsed);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const view = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    });
    view.observe(el);
    hero.addEventListener("pointermove", pointer);
    hero.addEventListener("pointerenter", pointer);
    hero.addEventListener("pointerleave", endStroke);
    hero.addEventListener("pointercancel", endStroke);
    frame = requestAnimationFrame(render);
    return () => {
      clearMedia();
      observer.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", pointer);
      hero.removeEventListener("pointerenter", pointer);
      hero.removeEventListener("pointerleave", endStroke);
      hero.removeEventListener("pointercancel", endStroke);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);
  return (
    <>
      <canvas ref={canvas} className="wash-canvas" aria-hidden="true" />
      <button
        className="water-control"
        type="button"
        aria-label={paused ? "Play water animation" : "Pause water animation"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}
