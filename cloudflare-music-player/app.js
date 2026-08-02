// YouTube Music Player - Cloudflare Pages Compatible
// Works without backend server using YouTube IFrame API

class MusicPlayer {
    constructor() {
        this.player = null;
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.isShuffle = false;
        this.repeatMode = 0; // 0: off, 1: all, 2: one
        this.volume = 70;
        this.isMuted = false;
        this.queue = [];
        this.playlists = JSON.parse(localStorage.getItem('playlists')) || [];
        this.likedTracks = JSON.parse(localStorage.getItem('likedTracks')) || [];
        this.searchResults = []; // Store search results for playback
        
        // Sample data for demonstration (YouTube video IDs)
        this.recommendedTracks = [
            { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio', artist: 'Lofi Girl', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/jfKfPfyJRdk/maxresdefault.jpg' },
            { id: '5qap5aO4i9A', title: 'lofi hip hop radio - beats to sleep/chill to', artist: 'Lofi Girl', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/5qap5aO4i9A/maxresdefault.jpg' },
            { id: '4xDzrJKX8Kc', title: 'Synthwave Radio', artist: 'Chill Music', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/4xDzrJKX8Kc/maxresdefault.jpg' },
            { id: '3jWRrafhO7M', title: 'Relaxing Piano Music', artist: 'Soothing Relaxation', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/3jWRrafhO7M/maxresdefault.jpg' },
            { id: 'lTRiuFIWV5I', title: 'Peaceful Piano', artist: 'Relaxing Music', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/lTRiuFIWV5I/maxresdefault.jpg' },
            { id: '7NOSDKD0HlU', title: 'Jazz Vibes', artist: 'Chill Jazz', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/7NOSDKD0HlU/maxresdefault.jpg' },
            { id: 'bmZ9xRX1tXE', title: 'Ambient Music', artist: 'Space Music', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/bmZ9xRX1tXE/maxresdefault.jpg' },
            { id: 'DWcJFNfaw9c', title: 'Nature Sounds', artist: 'Relaxation', duration: '0:00', thumbnail: 'https://img.youtube.com/vi/DWcJFNfaw9c/maxresdefault.jpg' }
        ];

        this.trendingTracks = [
            { id: 'kffacxfA7G4', title: 'Baby Shark Dance', artist: 'Pinkfong', duration: '2:17', thumbnail: 'https://img.youtube.com/vi/kffacxfA7G4/maxresdefault.jpg' },
            { id: 'JGwWNGJdvx8', title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/maxresdefault.jpg' },
            { id: 'RgKAFK5djSk', title: 'Wiz Khalifa - See You Again', artist: 'Wiz Khalifa', duration: '3:49', thumbnail: 'https://img.youtube.com/vi/RgKAFK5djSk/maxresdefault.jpg' },
            { id: 'CevxZvSJLk8', title: 'Roar', artist: 'Katy Perry', duration: '3:43', thumbnail: 'https://img.youtube.com/vi/CevxZvSJLk8/maxresdefault.jpg' },
            { id: 'OPf0YbXqDm0', title: 'Uptown Funk', artist: 'Mark Ronson', duration: '4:30', thumbnail: 'https://img.youtube.com/vi/OPf0YbXqDm0/maxresdefault.jpg' },
            { id: 'hLQl3WQQoQ0', title: 'Someone Like You', artist: 'Adele', duration: '4:45', thumbnail: 'https://img.youtube.com/vi/hLQl3WQQoQ0/maxresdefault.jpg' },
            { id: 'fRh_vgS2dFE', title: 'Sorry', artist: 'Justin Bieber', duration: '3:20', thumbnail: 'https://img.youtube.com/vi/fRh_vgS2dFE/maxresdefault.jpg' },
            { id: 'lp-EO5I60KA', title: 'Thinking Out Loud', artist: 'Ed Sheeran', duration: '4:41', thumbnail: 'https://img.youtube.com/vi/lp-EO5I60KA/maxresdefault.jpg' }
        ];

        this.init();
    }

    init() {
        this.loadYouTubeAPI();
        this.setupEventListeners();
        this.renderRecommendedTracks();
        this.renderTrendingTracks();
        this.renderPlaylists();
        this.updateLikeButton();
    }

    loadYouTubeAPI() {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

        window.onYouTubeIframeAPIReady = () => this.createPlayer();
    }

    createPlayer() {
        // Main audio player (hidden)
        this.player = new YT.Player('youtubePlayer', {
            height: '0',
            width: '0',
            playerVars: {
                autoplay: 0,
                controls: 0,
                modestbranding: 1
            },
            events: {
                onReady: (event) => this.onPlayerReady(event),
                onStateChange: (event) => this.onPlayerStateChange(event)
            }
        });
        
        // Background video player (mini player style on background)
        this.backgroundPlayer = new YT.Player('backgroundVideoPlayer', {
            height: '100%',
            width: '100%',
            playerVars: {
                autoplay: 0,
                controls: 0,
                modestbranding: 1,
                showinfo: 0,
                rel: 0,
                iv_load_policy: 3 // Hide annotations
            },
            events: {
                onReady: (event) => this.onBackgroundPlayerReady(event)
            }
        });
    }
    
    onBackgroundPlayerReady(event) {
        // Background player is ready but stays synced with main player
    }

    onPlayerReady(event) {
        event.target.setVolume(this.volume);
    }

    onPlayerStateChange(event) {
        if (event.data === YT.PlayerState.PLAYING) {
            this.isPlaying = true;
            this.updatePlayPauseButton();
            this.startProgressUpdate();
        } else if (event.data === YT.PlayerState.PAUSED) {
            this.isPlaying = false;
            this.updatePlayPauseButton();
        } else if (event.data === YT.PlayerState.ENDED) {
            this.handleTrackEnd();
        }
    }

    handleTrackEnd() {
        if (this.repeatMode === 2) {
            this.playCurrentTrack();
        } else if (this.repeatMode === 1 || this.currentTrackIndex < this.queue.length - 1) {
            this.nextTrack();
        }
    }

    setupEventListeners() {
        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.search());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.search();
        });

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.switchView(e.currentTarget.dataset.view);
            });
        });

        // Player controls
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlayPause());
        document.getElementById('prevBtn').addEventListener('click', () => this.prevTrack());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextTrack());
        document.getElementById('shuffleBtn').addEventListener('click', () => this.toggleShuffle());
        document.getElementById('repeatBtn').addEventListener('click', () => this.toggleRepeat());
        document.getElementById('likeBtn').addEventListener('click', () => this.toggleLike());

        // Progress bar
        document.getElementById('progressBar').addEventListener('click', (e) => this.seek(e));

        // Volume
        document.getElementById('volumeSlider').addEventListener('input', (e) => this.setVolume(e.target.value));
        document.getElementById('muteBtn').addEventListener('click', () => this.toggleMute());

        // Playlist modal
        document.getElementById('createPlaylistBtn').addEventListener('click', () => this.showPlaylistModal());
        document.getElementById('cancelPlaylistBtn').addEventListener('click', () => this.hidePlaylistModal());
        document.getElementById('confirmPlaylistBtn').addEventListener('click', () => this.createPlaylist());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                this.togglePlayPause();
            } else if (e.code === 'ArrowRight') {
                this.nextTrack();
            } else if (e.code === 'ArrowLeft') {
                this.prevTrack();
            }
        });
    }

    switchView(viewName) {
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        document.getElementById(`${viewName}View`).classList.add('active');
    }

    renderRecommendedTracks() {
        const container = document.getElementById('recommendedTracks');
        container.innerHTML = this.recommendedTracks.map((track, index) => this.createTrackCard(track, index)).join('');
    }

    renderTrendingTracks() {
        const container = document.getElementById('trendingTracks');
        container.innerHTML = this.trendingTracks.map((track, index) => this.createTrackRow(track, index)).join('');
    }

    renderPlaylists() {
        const userPlaylistsContainer = document.getElementById('userPlaylists');
        const allPlaylistsContainer = document.getElementById('allPlaylists');

        if (this.playlists.length === 0) {
            userPlaylistsContainer.innerHTML = '<p style="color: var(--text-secondary); font-size: 14px; padding: 8px;">Немає плейлистів</p>';
            allPlaylistsContainer.innerHTML = '<p style="color: var(--text-secondary);">Створіть свій перший плейлист!</p>';
            return;
        }

        userPlaylistsContainer.innerHTML = this.playlists.map((playlist, index) => `
            <div class="playlist-item" onclick="player.openPlaylist(${index})">${playlist.name}</div>
        `).join('');

        allPlaylistsContainer.innerHTML = this.playlists.map((playlist, index) => `
            <div class="playlist-card" onclick="player.openPlaylist(${index})">
                <div class="playlist-cover">
                    <svg viewBox="0 0 24 24" fill="white">
                        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                </div>
                <div class="playlist-name">${playlist.name}</div>
                <div class="playlist-count">${playlist.tracks.length} треків</div>
            </div>
        `).join('');
    }

    createTrackCard(track, index) {
        return `
            <div class="track-card" onclick="player.playTrack('${track.id}', ${index}, 'recommended')">
                <img src="${track.thumbnail}" alt="${track.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%23333\' d=\'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z\'/%3E%3C/svg%3E'">
                <div class="track-title">${track.title}</div>
                <div class="track-artist">${track.artist}</div>
                <div class="play-overlay">
                    <svg width="24" height="24" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
            </div>
        `;
    }

    createTrackRow(track, index) {
        return `
            <div class="track-row" onclick="player.playTrack('${track.id}', ${index}, 'trending')">
                <div class="index">${index + 1}</div>
                <div class="track-info">
                    <img src="${track.thumbnail}" alt="${track.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%23333\' d=\'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z\'/%3E%3C/svg%3E'">
                    <div>
                        <div class="track-title">${track.title}</div>
                        <div class="track-artist">${track.artist}</div>
                    </div>
                </div>
                <div class="album">Single</div>
                <div class="duration">${track.duration}</div>
            </div>
        `;
    }

    async search() {
        const query = document.getElementById('searchInput').value.trim();
        if (!query) return;

        document.getElementById('searchTitle').textContent = `Результати для "${query}"`;
        this.switchView('searchResults');

        const container = document.getElementById('searchResults');
        container.innerHTML = '<p style="color: var(--text-secondary);">Пошук...</p>';

        try {
            // Using YouTube embedded search API through oembed and public endpoints
            const results = await this.searchYouTube(query);
            this.searchResults = results; // Store for playback
            
            if (results.length === 0) {
                container.innerHTML = '<p style="color: var(--text-secondary);">Нічого не знайдено. Спробуйте інший запит.</p>';
                return;
            }

            container.innerHTML = results.map((track, index) => this.createTrackRow(track, index)).join('');
        } catch (error) {
            console.error('Search error:', error);
            container.innerHTML = '<p style="color: var(--text-secondary);">Помилка пошуку. Спробуйте пізніше.</p>';
        }
    }

    async searchYouTube(query) {
        // Method 1: Using YouTube's internal search endpoint (works without API key)
        // This uses the same endpoint that YouTube's frontend uses
        const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
        
        // We'll use a CORS proxy to fetch the page
        const corsProxy = 'https://api.allorigins.win/raw?url=';
        
        try {
            const response = await fetch(corsProxy + encodeURIComponent(searchUrl));
            const html = await response.text();
            
            // Extract video IDs from the HTML using regex
            const videoIdRegex = /\/watch\?v=([a-zA-Z0-9_-]{11})/g;
            const videoIds = new Set();
            let match;
            
            while ((match = videoIdRegex.exec(html)) !== null) {
                videoIds.add(match[1]);
            }
            
            // Convert to array and limit to 20 results
            const uniqueIds = Array.from(videoIds).slice(0, 20);
            
            // Fetch video details using oEmbed API (no auth required)
            const tracks = await Promise.all(
                uniqueIds.map(async (id) => {
                    try {
                        const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`;
                        const oembedResponse = await fetch(corsProxy + encodeURIComponent(oembedUrl));
                        const data = await oembedResponse.json();
                        
                        return {
                            id: id,
                            title: data.title || 'Unknown',
                            artist: data.author_name || 'Unknown Artist',
                            duration: '0:00',
                            thumbnail: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`
                        };
                    } catch (e) {
                        return {
                            id: id,
                            title: 'Video ' + id,
                            artist: 'Unknown',
                            duration: '0:00',
                            thumbnail: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`
                        };
                    }
                })
            );
            
            return tracks.filter(t => t.id);
        } catch (error) {
            console.error('YouTube search failed:', error);
            // Fallback to local search
            return [...this.recommendedTracks, ...this.trendingTracks]
                .filter(track => 
                    track.title.toLowerCase().includes(query.toLowerCase()) ||
                    track.artist.toLowerCase().includes(query.toLowerCase())
                );
        }
    }

    playTrack(videoId, index, queueType) {
        let queue;
        if (queueType === 'recommended') {
            queue = this.recommendedTracks;
        } else if (queueType === 'trending') {
            queue = this.trendingTracks;
        } else if (typeof queueType === 'number') {
            queue = this.playlists[queueType].tracks;
        } else {
            queue = this.searchResults || [];
        }

        this.queue = queue;
        this.currentTrackIndex = index;
        const track = queue[index];

        // Load video in main player (audio)
        if (this.player && this.player.loadVideoById) {
            this.player.loadVideoById(videoId);
        }
        
        // Load video in background player (visual mini player effect)
        if (this.backgroundPlayer && this.backgroundPlayer.loadVideoById) {
            this.backgroundPlayer.loadVideoById(videoId);
        }

        this.updateNowPlaying(track);
    }

    playCurrentTrack() {
        const track = this.queue[this.currentTrackIndex];
        if (this.player && this.player.loadVideoById) {
            this.player.loadVideoById(track.id);
        }
        // Sync background player
        if (this.backgroundPlayer && this.backgroundPlayer.loadVideoById) {
            this.backgroundPlayer.loadVideoById(track.id);
        }
    }

    togglePlayPause() {
        if (!this.player || !this.queue.length) return;

        if (this.isPlaying) {
            this.player.pauseVideo();
        } else {
            this.player.playVideo();
        }
    }

    updatePlayPauseButton() {
        const btn = document.getElementById('playPauseBtn');
        if (this.isPlaying) {
            btn.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
        } else {
            btn.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
        }
    }

    prevTrack() {
        if (this.currentTrackIndex > 0) {
            this.currentTrackIndex--;
            this.playCurrentTrack();
        }
    }

    nextTrack() {
        if (this.currentTrackIndex < this.queue.length - 1) {
            this.currentTrackIndex++;
            this.playCurrentTrack();
        } else if (this.repeatMode === 1) {
            this.currentTrackIndex = 0;
            this.playCurrentTrack();
        }
    }

    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        document.getElementById('shuffleBtn').classList.toggle('active', this.isShuffle);
        
        if (this.isShuffle) {
            // Fisher-Yates shuffle
            for (let i = this.queue.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.queue[i], this.queue[j]] = [this.queue[j], this.queue[i]];
            }
        }
    }

    toggleRepeat() {
        this.repeatMode = (this.repeatMode + 1) % 3;
        const btn = document.getElementById('repeatBtn');
        btn.classList.toggle('active', this.repeatMode > 0);
        
        if (this.repeatMode === 2) {
            btn.style.color = 'var(--accent-color)';
        } else {
            btn.style.color = '';
        }
    }

    setVolume(value) {
        this.volume = parseInt(value);
        if (this.player && this.player.setVolume) {
            this.player.setVolume(this.volume);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        const btn = document.getElementById('muteBtn');
        
        if (this.isMuted) {
            btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg>';
            if (this.player && this.player.mute) {
                this.player.mute();
            }
        } else {
            btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
            if (this.player && this.player.unMute) {
                this.player.unMute();
            }
        }
    }

    seek(e) {
        if (!this.player || !this.player.getDuration) return;

        const progressBar = document.getElementById('progressBar');
        const rect = progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        const duration = this.player.getDuration();
        const time = percent * duration;

        this.player.seekTo(time, true);
    }

    startProgressUpdate() {
        if (this.progressInterval) clearInterval(this.progressInterval);
        
        this.progressInterval = setInterval(() => {
            if (!this.player || !this.player.getCurrentTime || !this.player.getDuration) return;

            const currentTime = this.player.getCurrentTime();
            const duration = this.player.getDuration();
            
            if (duration > 0) {
                const percent = (currentTime / duration) * 100;
                document.getElementById('progress').style.width = `${percent}%`;
                document.getElementById('currentTime').textContent = this.formatTime(currentTime);
                document.getElementById('duration').textContent = this.formatTime(duration);
            }
        }, 1000);
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    updateNowPlaying(track) {
        document.getElementById('currentTrackTitle').textContent = track.title;
        document.getElementById('currentTrackArtist').textContent = track.artist;
        document.getElementById('currentTrackImage').src = track.thumbnail;
        this.updateLikeButton();
    }

    toggleLike() {
        if (!this.queue.length) return;

        const currentTrack = this.queue[this.currentTrackIndex];
        const trackIndex = this.likedTracks.findIndex(t => t.id === currentTrack.id);

        if (trackIndex > -1) {
            this.likedTracks.splice(trackIndex, 1);
        } else {
            this.likedTracks.push(currentTrack);
        }

        localStorage.setItem('likedTracks', JSON.stringify(this.likedTracks));
        this.updateLikeButton();
    }

    updateLikeButton() {
        const btn = document.getElementById('likeBtn');
        if (!this.queue.length) {
            btn.classList.remove('active');
            return;
        }

        const currentTrack = this.queue[this.currentTrackIndex];
        const isLiked = this.likedTracks.some(t => t.id === currentTrack.id);
        btn.classList.toggle('active', isLiked);
    }

    showPlaylistModal() {
        document.getElementById('playlistModal').classList.add('active');
        document.getElementById('playlistNameInput').focus();
    }

    hidePlaylistModal() {
        document.getElementById('playlistModal').classList.remove('active');
        document.getElementById('playlistNameInput').value = '';
    }

    createPlaylist() {
        const name = document.getElementById('playlistNameInput').value.trim();
        if (!name) return;

        this.playlists.push({
            name: name,
            tracks: [],
            createdAt: new Date().toISOString()
        });

        localStorage.setItem('playlists', JSON.stringify(this.playlists));
        this.hidePlaylistModal();
        this.renderPlaylists();
    }

    openPlaylist(index) {
        const playlist = this.playlists[index];
        if (playlist.tracks.length === 0) {
            alert('Плейлист порожній');
            return;
        }

        this.queue = playlist.tracks;
        this.currentTrackIndex = 0;
        this.playCurrentTrack();
    }

    addToPlaylist(playlistIndex, track) {
        this.playlists[playlistIndex].tracks.push(track);
        localStorage.setItem('playlists', JSON.stringify(this.playlists));
        this.renderPlaylists();
    }
}

// Initialize player
const player = new MusicPlayer();
