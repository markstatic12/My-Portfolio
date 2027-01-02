// The colour each project lights the site with, taken from its own brand.
// The site has no accent of its own: this is the only place colour comes from.
import { projects } from './projectsContent'
import { projectMedia } from './projectMedia'

const LIGHT = {
  peertayo: '#4d8dff',
  xor: '#ffc72e',
  academeet: '#9a8cff',
  gradenest: '#8be04a',
  // The cherry trees: its lime is too close to GradeNest's green.
  kotori: '#ff9fb2',
  dasigconnect: '#45c4ff',
}

// Length of each video pitch, in seconds.
const PITCH_SECONDS = { peertayo: 56, xor: 49, academeet: 53, gradenest: 54, kotori: 60 }

const order = Object.keys(LIGHT)

// In the order they play in the room: the ones with a pitch first.
export const work = order.map((id) => {
  const project = projects.find((p) => p.id === id)
  const media = projectMedia[id]
  const pitch = media.pitch.placeholder ? null : { ...media.pitch, seconds: PITCH_SECONDS[id] }
  return {
    ...project,
    light: LIGHT[id],
    pitch,
    screens: media.wall.filter((s) => !s.placeholder),
    // What the laptop shows before the pitch plays.
    still: pitch?.poster ?? project.preview.src,
  }
})

export const lights = work.map((p) => p.light)
export const pitchCount = work.filter((p) => p.pitch).length
