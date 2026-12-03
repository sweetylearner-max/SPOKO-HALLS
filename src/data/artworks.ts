import type { ArtStyle } from '../lib/art'

export interface Artwork {
  id: string
  title: string
  artist: string
  year: number
  medium: string
  price: string
  style: ArtStyle
  palette: [string, string, string]
  seed: number
  description: string
}

export const ARTWORKS: Artwork[] = [
  { id: 'the-watcher', title: 'The Watcher', artist: 'Mara Veln', year: 2024, medium: 'Oil on canvas', price: '₹48,000', style: 'eye', palette: ['#14080c', '#3a0d14', '#b8862f'], seed: 11, description: 'An eye that opens in the wallpaper of an empty room. It has been there longer than the house.' },
  { id: 'pale-orbit', title: 'Pale Orbit', artist: 'Ilya Kost', year: 2023, medium: 'Ink and charcoal', price: '₹32,000', style: 'moon', palette: ['#0a0f1c', '#1d2a44', '#d9d6c4'], seed: 23, description: 'A moon too close to the treeline, drawn on the night it would not set.' },
  { id: 'hollow-guest', title: 'Hollow Guest', artist: 'Sable Orrin', year: 2025, medium: 'Acrylic', price: '₹56,500', style: 'figure', palette: ['#0c0c10', '#25202e', '#9fd6c9'], seed: 37, description: 'A visitor who arrived before the invitations were sent. Two lights, no face.' },
  { id: 'the-long-wood', title: 'The Long Wood', artist: 'Nessa Quill', year: 2022, medium: 'Gouache on board', price: '₹27,000', style: 'forest', palette: ['#0b1210', '#1e2f28', '#7a9a7e'], seed: 41, description: 'Every trunk in this forest is a little too straight. Count them twice.' },
  { id: 'concentric-grief', title: 'Concentric Grief', artist: 'Tomas Reeve', year: 2024, medium: 'Mixed media', price: '₹41,000', style: 'rings', palette: ['#120a0a', '#4a1414', '#e0a458'], seed: 53, description: 'Rings that spread outward from a single, unnamed loss.' },
  { id: 'tide-of-bells', title: 'Tide of Bells', artist: 'Ione Marsh', year: 2023, medium: 'Watercolour', price: '₹36,500', style: 'waves', palette: ['#07101a', '#12334a', '#c7e0e8'], seed: 67, description: 'A small boat, a large sea, and bells ringing from somewhere below.' },
  { id: 'door-no-nine', title: 'Door No. Nine', artist: 'Cass Hallow', year: 2025, medium: 'Oil on linen', price: '₹52,000', style: 'door', palette: ['#0e0b09', '#2c1d14', '#f2c879'], seed: 79, description: 'The ninth door in the corridor. Light under it, and something moving in the light.' },
  { id: 'memento', title: 'Memento', artist: 'Ash Vorley', year: 2021, medium: 'Graphite', price: '₹29,500', style: 'skull', palette: ['#0d0d0f', '#222228', '#d8d2c2'], seed: 83, description: 'A quiet reminder, drawn with patience, that every gallery has a last visitor.' },
]
