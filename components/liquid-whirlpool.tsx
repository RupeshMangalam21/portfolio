"use client"

import { useEffect, useRef } from "react"

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uProgress;
uniform vec2 uOrigin;
uniform float uDark;

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv - uOrigin;
  p.x *= uRes.x / max(uRes.y, 1.0);
  float r = length(p);
  float ang = atan(p.y, p.x);
  float arm = (1.0 - smoothstep(0.0, 1.25, r));
  float swirl = ang + uProgress * 11.0 * arm + uTime * 1.6;
  float bands = sin(swirl * 9.0 - r * 40.0 + uTime * 5.0);
  float bands2 = sin(swirl * 3.5 + r * 18.0 - uTime * 2.2);
  float spec = smoothstep(0.45, 0.72, bands * 0.5 + 0.5);
  float spec2 = smoothstep(0.72, 0.95, bands2 * 0.5 + 0.5);
  vec3 shadow = vec3(0.015, 0.018, 0.022);
  vec3 graphite = vec3(0.22, 0.24, 0.27);
  vec3 silver = vec3(0.97, 0.98, 1.0);
  vec3 col = mix(shadow, graphite, smoothstep(0.15, 0.55, bands * 0.5 + 0.5));
  col = mix(col, silver, clamp(spec * 0.85 + spec2, 0.0, 1.0));
  if (uDark > 0.5) col = mix(col, silver, 0.18);
  float openR = mix(0.02, 1.35, uProgress);
  float hole = smoothstep(openR, openR - 0.16, r);
  float rim = smoothstep(openR + 0.02, openR - 0.02, r) * smoothstep(openR - 0.22, openR - 0.04, r);
  col += silver * rim;
  float life = smoothstep(0.0, 0.04, uProgress) * (1.0 - smoothstep(0.88, 1.0, uProgress));
  float alpha = clamp((0.72 + spec2 * 0.28) * hole * life, 0.0, 0.98);
  gl_FragColor = vec4(col, alpha);
}
`

type Props = {
  mode: "open" | "close"
  origin: { x: number; y: number }
  dark: boolean
  onMid: () => void
  onDone: () => void
}

export default function LiquidWhirlpool({ mode, origin, dark, onMid, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onMidRef = useRef(onMid)
  const onDoneRef = useRef(onDone)
  onMidRef.current = onMid
  onDoneRef.current = onDone

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false })
    if (!gl) {
      onDoneRef.current()
      return
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    const program = gl.createProgram()
    if (!vs || !fs || !program) {
      onDoneRef.current()
      return
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, "aPos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, "uRes")
    const uTime = gl.getUniformLocation(program, "uTime")
    const uProgress = gl.getUniformLocation(program, "uProgress")
    const uOrigin = gl.getUniformLocation(program, "uOrigin")
    const uDark = gl.getUniformLocation(program, "uDark")

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const duration = 620
    const start = performance.now()
    let midSent = false
    let frame = 0
    let stopped = false

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    const draw = (now: number) => {
      if (stopped) return
      const t = Math.min(1, (now - start) / duration)
      const eased = t * t * (3 - 2 * t)
      const progress = mode === "close" ? 1 - eased : eased
      if (!midSent && t >= 0.38) {
        midSent = true
        onMidRef.current()
      }
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.uniform1f(uProgress, progress)
      gl.uniform2f(uOrigin, origin.x, 1 - origin.y)
      gl.uniform1f(uDark, dark ? 1 : 0)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (t < 1) frame = requestAnimationFrame(draw)
      else onDoneRef.current()
    }
    frame = requestAnimationFrame(draw)

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [dark, mode, origin.x, origin.y])

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden />
}
