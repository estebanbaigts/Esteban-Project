/**
 * Playlist diffusée par la radio de la chambre.
 * Pour en changer, remplacer simplement l'identifiant (fin de l'URL Spotify).
 */
export const PLAYLIST = {
  id: '4fhqSKIzDytxgDtm8Wa8Tw',
  get uri() {
    return `spotify:playlist:${this.id}`
  },
  get url() {
    return `https://open.spotify.com/playlist/${this.id}`
  },
  get embedUrl() {
    return `https://open.spotify.com/embed/playlist/${this.id}?utm_source=generator&theme=0`
  },
}
