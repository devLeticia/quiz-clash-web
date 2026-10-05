import { readFileSync, writeFileSync } from 'node:fs'

const LOGO_W = 206
const LOGO_H = 155
const TOPPER_W = 201
const TOPPER_H = 25
const GAP = -13
const MARGIN_X = 60
const MARGIN_Y = 40
const WIDTH = LOGO_W + MARGIN_X * 2
const HEIGHT = TOPPER_H + GAP + LOGO_H + MARGIN_Y * 2
const TOPPER_AT = [MARGIN_X + (LOGO_W - TOPPER_W) / 2, MARGIN_Y]
const LOGO_AT = [MARGIN_X, MARGIN_Y + TOPPER_H + GAP]
const CENTER = [WIDTH / 2, HEIGHT / 2]
const INTRO_FRAMES = 105
const IDLE_FRAMES = 150

const read = (name) =>
  readFileSync(new URL(`../../public/logos/${name}.svg`, import.meta.url), 'utf8')
const paths = (svg) =>
  [...svg.matchAll(/<path d="([^"]*)"([^>]*)>/g)].map(([, d, rest]) => ({
    d,
    stroke: rest.includes('stroke='),
  }))

const subpaths = (d) => {
  const tokens = d.match(/[MCLHVZ]|-?\d*\.?\d+(?:e-?\d+)?/gi)
  const result = []
  let vertices
  let cmd
  let i = 0
  const num = () => +tokens[i++]
  while (i < tokens.length) {
    if (/[MCLHVZ]/i.test(tokens[i])) cmd = tokens[i++].toUpperCase()
    const last = vertices?.at(-1)?.p
    if (cmd === 'M') {
      vertices = []
      result.push(vertices)
      const p = [num(), num()]
      vertices.push({ p, in: p, out: p })
      cmd = 'L'
    } else if (cmd === 'L' || cmd === 'H' || cmd === 'V') {
      const p = cmd === 'L' ? [num(), num()] : cmd === 'H' ? [num(), last[1]] : [last[0], num()]
      vertices.push({ p, in: p, out: p })
    } else if (cmd === 'C') {
      const c1 = [num(), num()]
      const c2 = [num(), num()]
      const p = [num(), num()]
      vertices.at(-1).out = c1
      vertices.push({ p, in: c2, out: p })
    } else if (cmd === 'Z') {
      const first = vertices[0]
      const end = vertices.at(-1)
      if (vertices.length > 1 && Math.hypot(first.p[0] - end.p[0], first.p[1] - end.p[1]) < 0.01) {
        first.in = end.in
        vertices.pop()
      }
    }
  }
  return result
}

const bounds = (vertices) => {
  const xs = vertices.map((v) => v.p[0])
  const ys = vertices.map((v) => v.p[1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}
const inside = (a, b) => a.x0 >= b.x0 && a.x1 <= b.x1 && a.y0 >= b.y0 && a.y1 <= b.y1

const letters = (d) => {
  const parts = subpaths(d).map((vertices) => ({ vertices, box: bounds(vertices) }))
  const outlines = parts.filter(
    (part) => !parts.some((other) => other !== part && inside(part.box, other.box)),
  )
  return outlines
    .map((outline) => ({
      box: outline.box,
      parts: [
        outline,
        ...parts.filter((part) => part !== outline && inside(part.box, outline.box)),
      ],
    }))
    .sort((a, b) => a.box.x0 - b.box.x0)
}

const words = paths(read('logo-stacked'))
  .map(({ d }) => letters(d))
  .sort((a, b) => a[0].box.y0 - b[0].box.y0)
const [quiz, clash] = words
const topper = paths(read('topper'))

let nextId = 100
const id = () => `0:${nextId++}`
const pad = (depth) => '    '.repeat(depth)
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]

const polar = (from, to) => ({
  rotation: Math.atan2(to[1] - from[1], to[0] - from[0]),
  distance: Math.hypot(to[0] - from[0], to[1] - from[1]),
})

const pointsPath = (vertices, closed, depth) => {
  const points = vertices
    .map((v) => {
      const i = polar(v.p, v.in)
      const o = polar(v.p, v.out)
      return `${pad(depth + 1)}<CubicDetachedVertex x="${v.p[0]}" y="${v.p[1]}" inRotation="${i.rotation}" inDistance="${i.distance}" outRotation="${o.rotation}" outDistance="${o.distance}"/>`
    })
    .join('\n')
  return `${pad(depth)}<PointsPath isClosed="${closed}">\n${points}\n${pad(depth)}</PointsPath>`
}

const BLACK = 'FF000000'
const fill = (depth) =>
  `${pad(depth)}<Fill name="Fill" fillRule="evenOdd"><SolidColor colorValue="${BLACK}" name="Color"/></Fill>`
const stroke = (depth, thickness) =>
  `${pad(depth)}<Stroke name="Stroke" thickness="${thickness}" cap="round"><SolidColor colorValue="${BLACK}" name="Color"/></Stroke>`

const shape = (
  name,
  offset,
  vertexLists,
  closed,
  depth,
) => `${pad(depth)}<Shape x="${offset[0]}" y="${offset[1]}" name="${name}">
${vertexLists.map((vertices) => pointsPath(vertices, closed, depth + 1)).join('\n')}
${closed ? fill(depth + 1) : stroke(depth + 1, 1.2)}
${pad(depth)}</Shape>`

const nodes = {}
const node = (name, at, parentAt, depth, children) => {
  nodes[name] = { id: id(), at: sub(at, parentAt) }
  return `${pad(depth)}<Node x="${nodes[name].at[0]}" y="${nodes[name].at[1]}" name="${name}" id="${nodes[name].id}">
${children(depth + 1).join('\n')}
${pad(depth)}</Node>`
}

const placed = (svgAt, point) => add(svgAt, point)
const STAR = placed(TOPPER_AT, [99.5249, 12.5])
const LINE_LEFT = placed(TOPPER_AT, [74.5249, 12.457])
const LINE_RIGHT = placed(TOPPER_AT, [126.025, 12.457])

const topperNode = (depth) => [
  node('Line Left', LINE_LEFT, CENTER, depth, (d) => [
    shape('Line', sub(TOPPER_AT, LINE_LEFT), [subpaths(topper[2].d)[0]], false, d),
  ]),
  node('Line Right', LINE_RIGHT, CENTER, depth, (d) => [
    shape('Line', sub(TOPPER_AT, LINE_RIGHT), [subpaths(topper[3].d)[0]], false, d),
  ]),
  node('Star', STAR, CENTER, depth, (d) => [
    shape('Star', sub(TOPPER_AT, STAR), [subpaths(topper[0].d)[0]], true, d),
    shape('Spark', sub(TOPPER_AT, STAR), [subpaths(topper[1].d)[0]], true, d),
  ]),
]

const letterNodes = (word, prefix, depth) =>
  word.map((letter, index) => {
    const pivot = placed(LOGO_AT, [(letter.box.x0 + letter.box.x1) / 2, letter.box.y1])
    letter.name = `${prefix} ${index + 1}`
    letter.pivot = pivot
    return node(letter.name, pivot, CENTER, depth, (d) => [
      shape(
        'Letter',
        sub(LOGO_AT, pivot),
        letter.parts.map((part) => part.vertices),
        true,
        d,
      ),
    ])
  })

const scene = node('Logo', CENTER, [0, 0], 2, (depth) => [
  ...topperNode(depth),
  ...letterNodes(quiz, 'Quiz', depth),
  ...letterNodes(clash, 'Clash', depth),
])

const CURVES = {
  in: [0.55, 0, 1, 0.45],
  out: [0.2, 0.8, 0.3, 1],
  inOut: [0.42, 0, 0.58, 1],
  slam: [0.7, 0, 0.95, 0.5],
}

const keyframe = ([frame, value, ease]) => {
  if (!ease || ease === 'hold')
    return `${pad(5)}<KeyFrameDouble value="${value}" frame="${frame}"/>`
  if (ease === 'linear')
    return `${pad(5)}<KeyFrameDouble value="${value}" frame="${frame}" interpolationType="linear"/>`
  const [x1, y1, x2, y2] = CURVES[ease]
  return `${pad(5)}<KeyFrameDouble value="${value}" frame="${frame}" interpolationType="cubic"><CubicEaseInterpolator x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></KeyFrameDouble>`
}

const KEYS = { x: 13, y: 14, rotation: 15, scaleX: 16, scaleY: 17, opacity: 18 }

const animate = (name, tracks) =>
  Object.entries(tracks)
    .map(
      ([property, keys]) => `${pad(3)}<KeyedObject objectId="${nodes[name].id}">
${pad(4)}<KeyedProperty propertyKey="${KEYS[property]}">
${keys.map(keyframe).join('\n')}
${pad(4)}</KeyedProperty>
${pad(3)}</KeyedObject>`,
    )
    .join('\n')

const sequence = (initial, start, steps) => {
  const keys = [[0, initial, 'hold']]
  if (start > 0) keys.push([start, initial, steps[0][1]])
  else keys[0][2] = steps[0][1]
  steps.forEach(([at, ease, value], i) => {
    const next = steps[i + 1]
    keys.push([start + at, value, next ? next[1] : undefined])
  })
  return keys
}

const QUIZ_START = 14
const QUIZ_STEP = 5
const CLASH_START = 44
const CLASH_STEP = 5
const HIT = CLASH_START + CLASH_STEP * (clash.length - 1) + 7

const starIntro = animate('Star', {
  opacity: sequence(0, 0, [[4, 'linear', 1]]),
  scaleX: sequence(0, 0, [
    [10, 'out', 1.5],
    [16, 'inOut', 0.9],
    [22, 'inOut', 1],
    [HIT, 'hold', 1],
    [HIT + 5, 'out', 1.7],
    [HIT + 18, 'inOut', 1],
  ]),
  scaleY: sequence(0, 0, [
    [10, 'out', 1.5],
    [16, 'inOut', 0.9],
    [22, 'inOut', 1],
    [HIT, 'hold', 1],
    [HIT + 5, 'out', 1.7],
    [HIT + 18, 'inOut', 1],
  ]),
  rotation: sequence(-Math.PI, 0, [
    [16, 'out', 0],
    [HIT, 'hold', 0],
    [HIT + 18, 'out', Math.PI / 2],
  ]),
})

const lineIntro = (name) =>
  animate(name, {
    opacity: sequence(0, 8, [[3, 'linear', 1]]),
    scaleX: sequence(0, 8, [[16, 'out', 1]]),
  })

const quizIntro = quiz
  .map((letter, index) => {
    const start = QUIZ_START + index * QUIZ_STEP
    const tilt = index % 2 ? 0.3 : -0.3
    const y = nodes[letter.name].at[1]
    return animate(letter.name, {
      opacity: sequence(0, start, [[2, 'linear', 1]]),
      y: sequence(y - 55, start, [[8, 'in', y]]),
      rotation: sequence(tilt, start, [[12, 'out', 0]]),
      scaleY: sequence(1.3, start, [
        [8, 'linear', 0.6],
        [14, 'out', 1.14],
        [21, 'inOut', 1],
      ]),
      scaleX: sequence(0.8, start, [
        [8, 'linear', 1.32],
        [14, 'out', 0.92],
        [21, 'inOut', 1],
      ]),
    })
  })
  .join('\n')

const clashIntro = clash
  .map((letter, index) => {
    const start = CLASH_START + index * CLASH_STEP
    const side = index % 2 ? 1 : -1
    const x = nodes[letter.name].at[0]
    return animate(letter.name, {
      opacity: sequence(0, start, [[3, 'linear', 1]]),
      x: sequence(x + side * 110, start, [[7, 'slam', x]]),
      rotation: sequence(side * 0.5, start, [[7, 'slam', 0]]),
      scaleX: sequence(1.8, start, [
        [7, 'slam', 0.78],
        [12, 'out', 1.1],
        [18, 'inOut', 1],
      ]),
      scaleY: sequence(1.8, start, [
        [7, 'slam', 0.78],
        [12, 'out', 1.1],
        [18, 'inOut', 1],
      ]),
    })
  })
  .join('\n')

const [cx, cy] = nodes.Logo.at
const shake = animate('Logo', {
  x: sequence(cx, HIT, [
    [2, 'linear', cx + 7],
    [4, 'linear', cx - 6],
    [6, 'linear', cx + 5],
    [8, 'linear', cx - 3],
    [10, 'linear', cx + 2],
    [12, 'linear', cx],
  ]),
  y: sequence(cy, HIT, [
    [2, 'linear', cy - 4],
    [4, 'linear', cy + 3],
    [6, 'linear', cy - 2],
    [8, 'linear', cy],
  ]),
  scaleX: sequence(1, HIT, [
    [3, 'out', 1.07],
    [14, 'inOut', 1],
  ]),
  scaleY: sequence(1, HIT, [
    [3, 'out', 1.07],
    [14, 'inOut', 1],
  ]),
})

const twinkle = animate('Star', {
  scaleX: sequence(1, 0, [
    [22, 'inOut', 1.2],
    [44, 'inOut', 1],
    [IDLE_FRAMES, 'hold', 1],
  ]),
  scaleY: sequence(1, 0, [
    [22, 'inOut', 1.2],
    [44, 'inOut', 1],
    [IDLE_FRAMES, 'hold', 1],
  ]),
  rotation: sequence(0, 0, [
    [44, 'out', Math.PI / 2],
    [IDLE_FRAMES, 'hold', Math.PI / 2],
  ]),
})

const rml = `<Rive version="1" kind="fragment">
    <Artboard defaultStateMachineId="0:7" width="${WIDTH}" height="${HEIGHT}" name="Logo" id="0:2">
${scene}

        <StateMachine name="State Machine 1" id="0:7">
            <StateMachineLayer name="Main" id="0:8">
                <AnyState x="200" y="-120"/>
                <ExitState x="400" y="-120"/>
                <EntryState>
                    <StateTransition stateToId="0:9"/>
                </EntryState>
                <AnimationState x="200" animationId="0:10" id="0:9">
                    <StateTransition stateToId="0:11" enableExitTime="true" exitTimeIsPercetange="true" exitTime="100"/>
                </AnimationState>
                <AnimationState x="400" animationId="0:12" id="0:11"/>
            </StateMachineLayer>
        </StateMachine>

        <LinearAnimation loopValue="oneShot" duration="${INTRO_FRAMES}" name="intro" id="0:10">
${starIntro}
${lineIntro('Line Left')}
${lineIntro('Line Right')}
${quizIntro}
${clashIntro}
${shake}
        </LinearAnimation>

        <LinearAnimation loopValue="loop" duration="${IDLE_FRAMES}" name="idle" id="0:12">
${twinkle}
        </LinearAnimation>
    </Artboard>
</Rive>
`

writeFileSync(new URL('./scene.rml', import.meta.url), rml)
console.log({ WIDTH, HEIGHT, quiz: quiz.length, clash: clash.length, HIT })
