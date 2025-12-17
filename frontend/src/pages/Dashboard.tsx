import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import api from "../api";
import { Playlist, Song } from "../types";

type SongPayload = {
  title: string;
  artist: string;
  duration: number;
  genre: string;
  album?: string;
  year?: number;
  releaseDate?: string;
  releaseTime?: string;
  description?: string;
  contactEmail?: string;
};

const emptySongPayload: SongPayload = {
  title: "",
  artist: "",
  duration: 0,
  genre: "",
  album: "",
  year: undefined,
  releaseDate: "",
  releaseTime: "",
  description: "",
  contactEmail: "",
};

export default function Dashboard() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [filters, setFilters] = useState({ artist: "", title: "" });
  const [form, setForm] = useState<SongPayload>(emptySongPayload);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [playlistName, setPlaylistName] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error" | null>(
    null
  );
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null
  );
  const [showSearch, setShowSearch] = useState(false);
  const playlistsRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const { role, email, logout } = useAuth();

  const isAdmin = (role || "").toLowerCase() === "admin";

  useEffect(() => {
    fetchSongs();
    fetchPlaylists();
  }, []);

  const fetchSongs = async (opts = filters) => {
    const response = await api.get<Song[]>("/songs", { params: opts });
    setSongs(response.data);
  };

  const fetchPlaylists = async () => {
    const response = await api.get<Playlist[]>("/playlists");
    setPlaylists(response.data);
  };

  const handleFilterChange = (key: "artist" | "title", value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    fetchSongs(next);
  };

  const cleanPayload = (data: SongPayload) => {
    const payload: any = { ...data };
    const trim = (field: keyof SongPayload) => {
      if (typeof payload[field] === "string") {
        const val = (payload[field] as string).trim();
        if (!val) delete payload[field];
        else payload[field] = val;
      }
    };
    trim("album");
    trim("releaseDate");
    trim("releaseTime");
    trim("description");
    trim("contactEmail");
    if (payload.releaseDate) {
      const raw = payload.releaseDate;
      const isSlash = raw.includes("/");
      let iso = raw;
      if (isSlash) {
        const parts = raw.split(/[\/]/);
        if (parts.length === 3) {
          const [d, m, y] = parts;
          iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
        }
      }
      const parsed = new Date(iso);
      if (Number.isNaN(parsed.getTime())) {
        delete payload.releaseDate;
      } else {
        payload.releaseDate = iso;
      }
    }
    if (!payload.genre) delete payload.genre;
    if (!payload.releaseTime) delete payload.releaseTime;
    if (!payload.description) delete payload.description;
    if (!payload.contactEmail) delete payload.contactEmail;
    if (!payload.year && payload.year !== 0) delete payload.year;
    if (!payload.duration || Number.isNaN(payload.duration))
      payload.duration = 0;
    return payload;
  };

  const submitSong = async () => {
    if (!isAdmin) return setStatus("Necesitas rol admin");
    try {
      const payload = cleanPayload(form);
      if (
        !payload.title ||
        !payload.artist ||
        !payload.genre ||
        payload.duration <= 0
      ) {
        setStatus("Completa titulo, artista, genero y duracion > 0");
        setStatusType("error");
        return;
      }
      if (editingId) {
        await api.patch(`/songs/${editingId}`, payload);
        setStatus("Cancion actualizada");
        setStatusType("success");
      } else {
        await api.post("/songs", payload);
        setStatus("Cancion creada");
        setStatusType("success");
      }
      setForm(emptySongPayload);
      setEditingId(null);
      fetchSongs();
    } catch (error: any) {
      setStatus(error?.response?.data?.message || "Error guardando cancion");
      setStatusType("error");
    }
  };

  const softDelete = async (id: string) => {
    if (!isAdmin) return;
    await api.delete(`/songs/${id}`);
    setStatus("Cancion ocultada");
    fetchSongs();
  };

  const startEdit = (song: Song) => {
    setEditingId(song.id);
    setForm({
      title: song.title,
      artist: song.artist,
      duration: song.duration,
      genre: song.genre || "",
      album: song.album || "",
      year: song.year,
      releaseDate: song.releaseDate?.slice(0, 10),
      releaseTime: song.releaseTime || "",
      description: song.description || "",
      contactEmail: song.contactEmail || "",
    });
  };

  const createPlaylist = async () => {
    if (!playlistName.trim()) return;
    await api.post("/playlists", { name: playlistName });
    setPlaylistName("");
    fetchPlaylists();
  };

  const addToPlaylist = async (playlistId: string, songId: string) => {
    await api.post(`/playlists/${playlistId}/songs/${songId}`);
    fetchPlaylists();
    setStatus("Agregada a playlist");
  };

  const removeFromPlaylist = async (playlistId: string, songId: string) => {
    await api.post(`/playlists/${playlistId}/songs/${songId}/remove`);
    fetchPlaylists();
  };

  const deletePlaylist = async (playlistId: string) => {
    await api.delete(`/playlists/${playlistId}`);
    fetchPlaylists();
    setStatus("Playlist eliminada");
  };

  const playSong = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
  };

  const togglePlay = () => {
    if (!currentSong && songs.length) {
      playSong(songs[0]);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const playNext = () => {
    if (!songs.length) return;
    const idx = currentSong
      ? songs.findIndex((s) => s.id === currentSong.id)
      : -1;
    const next = songs[(idx + 1) % songs.length];
    playSong(next);
  };

  const playPrev = () => {
    if (!songs.length) return;
    const idx = currentSong
      ? songs.findIndex((s) => s.id === currentSong.id)
      : 0;
    const prev = songs[(idx - 1 + songs.length) % songs.length];
    playSong(prev);
  };

  useEffect(() => {
    if (!isPlaying || !currentSong) return;
    const timer = setInterval(() => {
      setProgress((p) => {
        const next = p + 1;
        if (next >= (currentSong.duration || 0)) {
          setIsPlaying(false);
          return currentSong.duration || 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, currentSong]);

  useEffect(() => {
    if (!currentSong) {
      setProgress(0);
      return;
    }
    setProgress(0);
  }, [currentSong]);

  const formatTime = (value: number) => {
    const mins = Math.floor(value / 60)
      .toString()
      .padStart(1, "0");
    const secs = Math.floor(value % 60)
      .toString()
      .padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const topSong = songs[0];

  const filteredPlaylists = useMemo(
    () => playlists.sort((a, b) => a.name.localeCompare(b.name)),
    [playlists]
  );

  const scrollToPlaylists = () => {
    playlistsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const toggleSearch = () => {
    setShowSearch((prev) => {
      const next = !prev;
      if (!prev) {
        setTimeout(
          () =>
            searchRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            }),
          80
        );
      }
      return next;
    });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Garden</div>
        <nav className="nav">
          <button
            className={`nav-item ${!showSearch ? "active" : ""}`}
            onClick={() => setShowSearch(false)}
          >
            Home
          </button>
          <button
            className={`nav-item ${showSearch ? "active" : ""}`}
            onClick={toggleSearch}
          >
            Buscar
          </button>
          <button className="nav-item" onClick={scrollToPlaylists}>
            Playlists
          </button>
          <button className="nav-item ghost" onClick={logout}>
            Cerrar sesion
          </button>
        </nav>
        <div className="sidebar-meta">
          <p className="muted small">Sesion</p>
          <strong>{email}</strong>
          <p className="muted small">Playlists: {playlists.length}</p>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Bienvenido</p>
            <h1>Explora y gestiona tu musica</h1>
            <p className="muted">
              Filtra, edita y reproduce sin salir de esta vista.
            </p>
          </div>
          {showSearch && (
            <div className="top-actions" ref={searchRef}>
              <input
                className="search"
                placeholder="Filtrar por artista"
                value={filters.artist}
                onChange={(e) => handleFilterChange("artist", e.target.value)}
              />
              <input
                className="search"
                placeholder="Filtrar por titulo"
                value={filters.title}
                onChange={(e) => handleFilterChange("title", e.target.value)}
              />
            </div>
          )}
        </header>

        <section className="grid hero-panels">
          <div className="panel highlight">
            <p className="eyebrow">Top</p>
            <h2>{topSong ? topSong.title : "Sin resultados"}</h2>
            <p className="muted">
              {topSong ? topSong.artist : "Agrega tu primera cancion"}
            </p>
            <div className="card-actions spaced">
              <button
                onClick={() => topSong && playSong(topSong)}
                disabled={!topSong}
              >
                Reproducir
              </button>
              {topSong && (
                <button
                  className="ghost"
                  onClick={() => startEdit(topSong)}
                  disabled={!isAdmin}
                >
                  Editar
                </button>
              )}
            </div>
          </div>
          <div className="panel player-card large">
            <div className="player-meta">
              <div className="dot" />
              <span>{isPlaying ? "Reproduciendo" : "En pausa"}</span>
            </div>
            <div className="player-title">
              {currentSong ? currentSong.title : "Elige una cancion"}
            </div>
            <div className="player-artist">
              {currentSong?.artist ?? "Sin artista"}
            </div>
            <div className="player-actions">
              <button
                onClick={togglePlay}
                disabled={!currentSong && !songs.length}
              >
                {isPlaying ? "Pausar" : "Reproducir"}
              </button>
              <button
                onClick={() => setCurrentSong(null)}
                disabled={!currentSong}
              >
                Detener
              </button>
            </div>
          </div>
        </section>

        <section className="grid two stretch">
          <div className="panel">
            <div className="panel-header">
              <h2>Canciones</h2>
              <span className="muted small">{songs.length} encontradas</span>
            </div>
            <div className="list">
              {songs.map((song, idx) => (
                <article key={song.id} className="card song-card dense">
                  <div className="pill-index">{idx + 1}</div>
                  <div className="song-meta">
                    <h3>{song.title}</h3>
                    <p className="muted">{song.artist}</p>
                    <small>
                      {song.genre} · {song.duration}s{" "}
                      {song.album && `· ${song.album}`}
                    </small>
                    {song.description && (
                      <p className="muted">{song.description}</p>
                    )}
                  </div>
                  <div className="card-actions wrap">
                    <button onClick={() => playSong(song)}>Play</button>
                    {isAdmin && (
                      <>
                        <button onClick={() => startEdit(song)}>Editar</button>
                        <button
                          className="ghost"
                          onClick={() => softDelete(song.id)}
                        >
                          Ocultar
                        </button>
                      </>
                    )}
                    <select
                      value={selectedPlaylistId ?? ""}
                      onChange={(e) => setSelectedPlaylistId(e.target.value)}
                    >
                      <option value="">A playlist</option>
                      {filteredPlaylists.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        selectedPlaylistId &&
                        addToPlaylist(selectedPlaylistId, song.id)
                      }
                      disabled={!selectedPlaylistId}
                    >
                      Añadir
                    </button>
                  </div>
                </article>
              ))}
              {!songs.length && (
                <p className="muted">No hay canciones cargadas.</p>
              )}
            </div>
          </div>

          {isAdmin && (
            <div className="panel">
              <div className="panel-header">
                <h2>{editingId ? "Editar cancion" : "Nueva cancion"}</h2>
                {status && (
                  <span
                    className={`status ${
                      statusType === "error" ? "error" : "success"
                    }`}
                  >
                    {status}
                  </span>
                )}
              </div>
              <div className="form grid two">
                <label>
                  Titulo
                  <input
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </label>
                <label>
                  Artista
                  <input
                    value={form.artist}
                    onChange={(e) =>
                      setForm({ ...form, artist: e.target.value })
                    }
                  />
                </label>
                <label>
                  Album
                  <input
                    value={form.album}
                    onChange={(e) =>
                      setForm({ ...form, album: e.target.value })
                    }
                  />
                </label>
                <label>
                  Año
                  <input
                    type="number"
                    value={form.year ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm({ ...form, year: val ? Number(val) : undefined });
                    }}
                  />
                </label>
                <label>
                  Duracion (seg)
                  <input
                    type="number"
                    value={form.duration || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm({ ...form, duration: val ? Number(val) : 0 });
                    }}
                  />
                </label>
                <label>
                  Genero
                  <input
                    value={form.genre}
                    onChange={(e) =>
                      setForm({ ...form, genre: e.target.value })
                    }
                  />
                </label>
                <label>
                  Fecha lanzamiento
                  <input
                    type="date"
                    value={form.releaseDate}
                    onChange={(e) =>
                      setForm({ ...form, releaseDate: e.target.value })
                    }
                  />
                </label>
                <label>
                  Descripcion
                  <input
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="card-actions">
                <button onClick={submitSong}>
                  {editingId ? "Actualizar" : "Crear"}
                </button>
                {editingId && (
                  <button
                    className="ghost"
                    onClick={() => (
                      setForm(emptySongPayload), setEditingId(null)
                    )}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          )}

          {!isAdmin && (
            <div className="panel">
              <h2>Solo administradores</h2>
              <p className="muted">
                Inicia sesion como admin para crear o editar canciones. Puedes
                seguir filtrando, reproduciendo y agregando a playlists.
              </p>
            </div>
          )}
        </section>

        <section className="panel" ref={playlistsRef}>
          <div className="panel-header">
            <h2>Playlists</h2>
            <div className="inline">
              <input
                placeholder="Nombre de playlist"
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
              />
              <button onClick={createPlaylist}>Crear</button>
            </div>
          </div>
          <div className="list grid three">
            {filteredPlaylists.map((pl) => (
              <article key={pl.id} className="card">
                <div className="panel-header tight">
                  <h3>{pl.name}</h3>
                  <small>{pl.songs?.length || 0} canciones</small>
                  <button
                    className="ghost small"
                    onClick={() => deletePlaylist(pl.id)}
                  >
                    Eliminar
                  </button>
                </div>
                <ul className="pill-list">
                  {pl.songs?.map((song) => (
                    <li key={song.id} className="pill">
                      <span>
                        {song.title} - {song.artist}
                      </span>
                      <button
                        className="ghost small"
                        onClick={() => removeFromPlaylist(pl.id, song.id)}
                      >
                        Quitar
                      </button>
                    </li>
                  ))}
                  {!pl.songs?.length && <li className="muted">Vacia</li>}
                </ul>
              </article>
            ))}
            {!filteredPlaylists.length && (
              <p className="muted">Crea tu primera playlist.</p>
            )}
          </div>
        </section>

        {currentSong && (
          <footer className="player-bar">
            <div className="player-info">
              <div className="artwork">
                <div className="dot" />
              </div>
              <div>
                <strong>{currentSong.title}</strong>
                <p className="muted small">{currentSong.artist ?? "Sin artista"}</p>
              </div>
            </div>
            <div className="player-center">
              <div className="controls">
                <button
                  className="ghost"
                  onClick={playPrev}
                  disabled={!songs.length}
                  aria-label="Anterior"
                >
                  ⏮
                </button>
                <button
                  onClick={togglePlay}
                  disabled={!songs.length}
                  aria-label={isPlaying ? "Pausar" : "Reproducir"}
                >
                  {isPlaying ? "⏸" : "▶"}
                </button>
                <button
                  className="ghost"
                  onClick={playNext}
                  disabled={!songs.length}
                  aria-label="Siguiente"
                >
                  ⏭
                </button>
              </div>
              <div className="progress">
                <span className="muted small">{formatTime(progress)}</span>
                <input
                  type="range"
                  min={0}
                  max={currentSong.duration || 0}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                />
                <span className="muted small">
                  {formatTime(currentSong.duration || 0)}
                </span>
              </div>
            </div>
            <div className="player-meta">
              <span className="pill-index">ON</span>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
