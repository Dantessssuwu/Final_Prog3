export type Song = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  duration: number;
  genre?: string;
  releaseDate?: string;
  releaseTime?: string;
  description?: string;
  contactEmail?: string;
  active?: boolean;
};

export type Playlist = {
  id: string;
  name: string;
  description?: string;
  songs: Song[];
};
