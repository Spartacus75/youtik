import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  LinearProgress,
  IconButton,
  Alert,
  Snackbar,
  Chip,
  Select,
  MenuItem,
  FormControl,
  Grid,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  CircularProgress,
  Fade,
  Zoom
} from '@mui/material';
import {
  Download as DownloadIcon,
  Search as SearchIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Language as LanguageIcon,
  YouTube as YouTubeIcon,
  Instagram as InstagramIcon,
  VideoLibrary as VideoLibraryIcon,
  CloudDownload as CloudDownloadIcon,
  Clear as ClearIcon,
  QueueMusic as QueueIcon,
  Stop as StopIcon
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
    background: {
      default: 'transparent',
      paper: 'rgba(30, 30, 40, 0.95)',
    },
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
  },
  shape: {
    borderRadius: 16,
  },
});

function App() {
  const { t, i18n } = useTranslation();
  const [url, setUrl] = useState('');
  const [videoInfo, setVideoInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloads, setDownloads] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [language, setLanguage] = useState('en');
  const [multipleVideos, setMultipleVideos] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState({ current: 0, total: 0 });
  const [loadingCancelled, setLoadingCancelled] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      updateDownloadStatuses();
    }, 1000);
    return () => clearInterval(interval);
  }, [downloads]);

  const updateDownloadStatuses = async () => {
    const activeDownloads = downloads.filter(d => 
      ['pending', 'downloading', 'processing'].includes(d.status)
    );
    
    for (const download of activeDownloads) {
      try {
        const response = await axios.get(`${API_URL}/api/download/${download.id}/status`);
        setDownloads(prev => prev.map(d => 
          d.id === download.id ? response.data : d
        ));
        
        if (response.data.status === 'completed') {
          setSuccess(t('downloadComplete'));
          initiateFileDownload(download.id);
        } else if (response.data.status === 'error') {
          setError(t('downloadFailed'));
        }
      } catch (err) {
        console.error('Error updating download status:', err);
      }
    }
  };

  const handleLanguageChange = (event) => {
    const newLang = event.target.value;
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (!views) return 'N/A';
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  const detectPlatform = (url) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return { icon: <YouTubeIcon />, name: 'YouTube', color: '#FF0000' };
    }
    if (url.includes('instagram.com')) {
      return { icon: <InstagramIcon />, name: 'Instagram', color: '#E4405F' };
    }
    if (url.includes('tiktok.com')) {
      return { icon: <VideoLibraryIcon />, name: 'TikTok', color: '#000000' };
    }
    return { icon: <VideoLibraryIcon />, name: 'Video', color: '#667eea' };
  };

  const parseUrls = (input) => {
    return input
      .split(';')
      .map(url => url.trim())
      .filter(url => url.length > 0);
  };

  const getAllDisplayVideos = () => {
    const urls = parseUrls(url);
    const displayVideos = [...multipleVideos];
    
    // Ajouter les URLs en cours de chargement
    if (loading && loadingProgress.total > 0) {
      for (let i = displayVideos.length; i < Math.min(urls.length, loadingProgress.current + 1); i++) {
        if (!displayVideos.find(v => v.url === urls[i])) {
          displayVideos.push({
            url: urls[i],
            title: `Chargement... (${urls[i].substring(0, 30)}...)`,
            status: 'loading'
          });
        }
      }
    }
    
    return displayVideos;
  };

  const fetchVideoInfo = async () => {
    if (!url.trim()) {
      setError(t('invalidUrl'));
      return;
    }

    const urls = parseUrls(url);
    if (urls.length === 0) {
      setError(t('invalidUrl'));
      return;
    }

    if (urls.length > 1) {
      fetchMultipleVideoInfos(urls);
      return;
    }

    setLoading(true);
    setError('');
    setVideoInfo(null);

    try {
      const response = await axios.post(`${API_URL}/api/video-info`, { url: urls[0] });
      setVideoInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || t('networkError'));
    } finally {
      setLoading(false);
    }
  };

  const fetchMultipleVideoInfos = async (urls) => {
    setLoading(true);
    setError('');
    setVideoInfo(null);
    setMultipleVideos([]);
    setLoadingProgress({ current: 0, total: urls.length });
    setLoadingCancelled(false);

    const results = [];

    for (let i = 0; i < urls.length; i++) {
      if (loadingCancelled) {
        break;
      }

      setLoadingProgress({ current: i, total: urls.length });
      
      try {
        const response = await axios.post(`${API_URL}/api/video-info`, { url: urls[i] });
        results.push({
          ...response.data,
          url: urls[i],
          status: 'success'
        });
      } catch (err) {
        results.push({
          url: urls[i],
          title: `Erreur - ${urls[i].substring(0, 50)}...`,
          status: 'error',
          error: err.response?.data?.detail || t('networkError')
        });
      }

      setMultipleVideos(results.slice());
      
      // Petit délai pour voir la progression
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    setLoadingProgress({ current: urls.length, total: urls.length });
    setLoading(false);
  };

  const cancelLoading = () => {
    setLoadingCancelled(true);
    setLoading(false);
  };

  const startBatchDownload = async (videos = null) => {
    const videosToDownload = videos || multipleVideos.filter(v => v.status === 'success');
    const activeCount = downloads.filter(d => ['pending', 'downloading'].includes(d.status)).length;
    
    if (activeCount + videosToDownload.length > 10) {
      setError(t('exceedsMaxDownloads'));
      return;
    }

    try {
      const newDownloads = [];
      
      for (const video of videosToDownload) {
        try {
          const response = await axios.post(`${API_URL}/api/download`, { url: video.url });
          newDownloads.push({
            id: response.data.download_id,
            title: video.title || `Vidéo (${video.url.substring(0, 30)}...)`,
            status: 'pending',
            progress: 0,
            url: video.url
          });
        } catch (err) {
          console.error(`Erreur pour ${video.url}:`, err);
        }
      }
      
      setDownloads(prev => [...prev, ...newDownloads]);
      setSuccess(t('batchDownloadStarted').replace('{{count}}', videosToDownload.length));
      setUrl('');
      setVideoInfo(null);
      setMultipleVideos([]);
    } catch (err) {
      setError(err.response?.data?.detail || t('networkError'));
    }
  };

  const startDownload = async () => {
    const urls = parseUrls(url);
    
    if (urls.length === 0) {
      setError(t('invalidUrl'));
      return;
    }

    const activeCount = downloads.filter(d => ['pending', 'downloading'].includes(d.status)).length;
    
    if (activeCount + urls.length > 10) {
      setError(t('exceedsMaxDownloads'));
      return;
    }

    try {
      // Si c'est un seul URL avec preview
      if (urls.length === 1 && videoInfo) {
        const response = await axios.post(`${API_URL}/api/download`, { url: urls[0] });
        const newDownload = {
          id: response.data.download_id,
          title: videoInfo.title,
          status: 'pending',
          progress: 0,
          url: urls[0]
        };
        setDownloads(prev => [...prev, newDownload]);
        setSuccess(t('downloadStarted'));
        setVideoInfo(null);
        setUrl('');
      } else {
        // Téléchargement en lot
        const newDownloads = [];
        
        for (const singleUrl of urls) {
          try {
            const response = await axios.post(`${API_URL}/api/download`, { url: singleUrl });
            newDownloads.push({
              id: response.data.download_id,
              title: `Vidéo (${singleUrl.substring(0, 30)}...)`,
              status: 'pending',
              progress: 0,
              url: singleUrl
            });
          } catch (err) {
            console.error(`Erreur pour ${singleUrl}:`, err);
            newDownloads.push({
              id: Date.now() + Math.random(),
              title: `Erreur (${singleUrl.substring(0, 30)}...)`,
              status: 'error',
              progress: 0,
              url: singleUrl,
              error: err.response?.data?.detail || 'Erreur inconnue'
            });
          }
        }
        
        setDownloads(prev => [...prev, ...newDownloads]);
        setSuccess(t('batchDownloadStarted').replace('{{count}}', urls.length));
        setUrl('');
        setVideoInfo(null);
      }
    } catch (err) {
      setError(err.response?.data?.detail || t('networkError'));
    }
  };

  const initiateFileDownload = async (downloadId) => {
    try {
      const response = await axios.get(`${API_URL}/api/download/${downloadId}/file`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `video_${downloadId}.mp4`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading file:', err);
    }
  };

  const cancelDownload = async (downloadId) => {
    try {
      await axios.delete(`${API_URL}/api/download/${downloadId}`);
      setDownloads(prev => prev.map(d => 
        d.id === downloadId ? { ...d, status: 'cancelled' } : d
      ));
    } catch (err) {
      setError(t('networkError'));
    }
  };

  const clearCompleted = () => {
    setDownloads(prev => prev.filter(d => 
      !['completed', 'cancelled', 'error'].includes(d.status)
    ));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'cancelled':
        return <CancelIcon color="action" />;
      default:
        return <CircularProgress size={20} />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Fade in timeout={1000}>
          <Paper 
            elevation={24} 
            sx={{ 
              p: 4, 
              background: 'rgba(30, 30, 40, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h3" component="h1" gutterBottom sx={{ 
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  {t('title')}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  {t('subtitle')}
                </Typography>
              </Box>
              
              <FormControl size="small">
                <Select
                  value={language}
                  onChange={handleLanguageChange}
                  startAdornment={<LanguageIcon sx={{ mr: 1 }} />}
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="fr">Français</MenuItem>
                  <MenuItem value="ja">日本語</MenuItem>
                  <MenuItem value="ar">العربية</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ mb: 4 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    variant="outlined"
                    placeholder={t('urlPlaceholder')}
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && e.ctrlKey && fetchVideoInfo()}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        background: 'rgba(255, 255, 255, 0.05)',
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={fetchVideoInfo}
                    disabled={loading || !url.trim()}
                    startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                    sx={{ height: '56px' }}
                  >
                    {t('fetchInfo')}
                  </Button>
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('supportedSites')}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t('multipleLinksTip')}
                </Typography>
              </Box>
            </Box>

            {videoInfo && (
              <Zoom in>
                <Card sx={{ mb: 4, background: 'rgba(255, 255, 255, 0.05)' }}>
                  <Grid container>
                    <Grid item xs={12} md={4}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={videoInfo.thumbnail}
                        alt={videoInfo.title}
                        sx={{ objectFit: 'cover' }}
                      />
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <Chip 
                            icon={detectPlatform(url).icon}
                            label={detectPlatform(url).name}
                            size="small"
                            sx={{ backgroundColor: detectPlatform(url).color }}
                          />
                        </Box>
                        
                        <Typography variant="h6" gutterBottom noWrap>
                          {videoInfo.title}
                        </Typography>
                        
                        <Grid container spacing={2} sx={{ mb: 2 }}>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">
                              {t('duration')}
                            </Typography>
                            <Typography variant="body2">
                              {formatDuration(videoInfo.duration)}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">
                              {t('views')}
                            </Typography>
                            <Typography variant="body2">
                              {formatViews(videoInfo.view_count)}
                            </Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Typography variant="caption" color="text.secondary">
                              {t('uploader')}
                            </Typography>
                            <Typography variant="body2">
                              {videoInfo.uploader}
                            </Typography>
                          </Grid>
                        </Grid>
                        
                        <Box>
                          <Button
                            fullWidth
                            variant="contained"
                            color="primary"
                            onClick={startDownload}
                            disabled={downloads.filter(d => ['pending', 'downloading'].includes(d.status)).length >= 10}
                            startIcon={<CloudDownloadIcon />}
                            sx={{ mb: 1 }}
                          >
                            {t('download')}
                          </Button>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <QueueIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {downloads.filter(d => ['pending', 'downloading', 'processing'].includes(d.status)).length}/10 {t('activeDownloads')}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Grid>
                  </Grid>
                </Card>
              </Zoom>
            )}

            {loading && loadingProgress.total > 0 && (
              <Zoom in>
                <Card sx={{ mb: 4, background: 'rgba(255, 255, 255, 0.05)' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="h6">
                        {t('loadingPreviews')}
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={cancelLoading}
                        startIcon={<StopIcon />}
                        color="error"
                      >
                        {t('cancel')}
                      </Button>
                    </Box>
                    
                    <LinearProgress 
                      variant="determinate" 
                      value={(loadingProgress.current / loadingProgress.total) * 100}
                      sx={{ mb: 2, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {t('loadingVideo')} {loadingProgress.current}/{loadingProgress.total}
                    </Typography>
                  </CardContent>
                </Card>
              </Zoom>
            )}

            {(multipleVideos.length > 0 || (loading && loadingProgress.total > 0)) && (
              <Fade in>
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h5">
                      {t('videoPreviews')} ({getAllDisplayVideos().filter(v => v.status === 'success').length}/{getAllDisplayVideos().length})
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => startBatchDownload()}
                      disabled={multipleVideos.filter(v => v.status === 'success').length === 0 || loading}
                      startIcon={<CloudDownloadIcon />}
                    >
                      {t('downloadAll')} ({multipleVideos.filter(v => v.status === 'success').length})
                    </Button>
                  </Box>
                  
                  <Grid container spacing={2}>
                    {getAllDisplayVideos().map((video, index) => (
                      <Grid item xs={12} md={6} key={index}>
                        <Card sx={{ 
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: video.status === 'error' ? '1px solid rgba(244, 67, 54, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)'
                        }}>
                          <Grid container>
                            {video.status === 'success' && video.thumbnail && (
                              <Grid item xs={4}>
                                <CardMedia
                                  component="img"
                                  height="120"
                                  image={video.thumbnail}
                                  alt={video.title}
                                  sx={{ objectFit: 'cover' }}
                                />
                              </Grid>
                            )}
                            <Grid item xs={video.status === 'success' && video.thumbnail ? 8 : 12}>
                              <CardContent sx={{ p: 2 }}>
                                {video.status === 'success' && (
                                  <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                      <Chip 
                                        icon={detectPlatform(video.url).icon}
                                        label={detectPlatform(video.url).name}
                                        size="small"
                                        sx={{ backgroundColor: detectPlatform(video.url).color }}
                                      />
                                      <CheckCircleIcon sx={{ color: 'success.main', fontSize: 16 }} />
                                    </Box>
                                    
                                    <Typography variant="subtitle2" gutterBottom noWrap>
                                      {video.title}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {formatDuration(video.duration)}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {formatViews(video.view_count)}
                                      </Typography>
                                    </Box>
                                    
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => startBatchDownload([video])}
                                      startIcon={<DownloadIcon />}
                                      sx={{ mt: 1 }}
                                    >
                                      {t('download')}
                                    </Button>
                                  </>
                                )}
                                
                                {video.status === 'loading' && (
                                  <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                      <CircularProgress size={16} />
                                      <Typography variant="caption" color="primary">
                                        {t('loading')}...
                                      </Typography>
                                    </Box>
                                    
                                    <Typography variant="subtitle2" gutterBottom noWrap>
                                      {video.title}
                                    </Typography>
                                  </>
                                )}
                                
                                {video.status === 'error' && (
                                  <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                      <ErrorIcon sx={{ color: 'error.main', fontSize: 16 }} />
                                      <Typography variant="caption" color="error">
                                        {t('error')}
                                      </Typography>
                                    </Box>
                                    
                                    <Typography variant="subtitle2" gutterBottom noWrap>
                                      {video.title}
                                    </Typography>
                                    
                                    <Typography variant="caption" color="text.secondary">
                                      {video.error}
                                    </Typography>
                                  </>
                                )}
                              </CardContent>
                            </Grid>
                          </Grid>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Fade>
            )}

            {downloads.length > 0 && (
              <>
                <Divider sx={{ my: 3 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box>
                    <Typography variant="h5">
                      {t('downloadQueue')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {downloads.filter(d => ['pending', 'downloading', 'processing'].includes(d.status)).length}/10 {t('activeDownloads')}
                    </Typography>
                  </Box>
                  
                  {downloads.some(d => ['completed', 'cancelled', 'error'].includes(d.status)) && (
                    <Button
                      size="small"
                      onClick={clearCompleted}
                      startIcon={<ClearIcon />}
                    >
                      {t('clearCompleted')}
                    </Button>
                  )}
                </Box>
                
                <List>
                  {downloads.map((download) => (
                    <ListItem 
                      key={download.id}
                      sx={{ 
                        mb: 2, 
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: 2,
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon(download.status)}
                            <Typography variant="body1" noWrap sx={{ flex: 1 }}>
                              {download.title}
                            </Typography>
                            <Chip 
                              label={t(download.status)}
                              size="small"
                              color={
                                download.status === 'completed' ? 'success' :
                                download.status === 'error' ? 'error' :
                                download.status === 'downloading' ? 'primary' :
                                'default'
                              }
                            />
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            {['downloading', 'processing'].includes(download.status) && (
                              <>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={download.progress || 0}
                                  sx={{ mb: 1, height: 6, borderRadius: 3 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Typography variant="caption">
                                    {t('progress')}: {Math.round(download.progress || 0)}%
                                  </Typography>
                                  {download.speed && (
                                    <Typography variant="caption">
                                      {t('speed')}: {download.speed}
                                    </Typography>
                                  )}
                                  {download.eta && (
                                    <Typography variant="caption">
                                      {t('eta')}: {download.eta}s
                                    </Typography>
                                  )}
                                </Box>
                              </>
                            )}
                          </Box>
                        }
                      />
                      
                      <ListItemSecondaryAction>
                        {['pending', 'downloading'].includes(download.status) && (
                          <IconButton 
                            edge="end" 
                            onClick={() => cancelDownload(download.id)}
                            color="error"
                          >
                            <CancelIcon />
                          </IconButton>
                        )}
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </>
            )}

            {downloads.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <DownloadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  {t('noDownloads')}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {t('canHandle10Downloads')}
                </Typography>
              </Box>
            )}
          </Paper>
        </Fade>

        <Snackbar
          open={!!error}
          autoHideDuration={6000}
          onClose={() => setError('')}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        </Snackbar>

        <Snackbar
          open={!!success}
          autoHideDuration={3000}
          onClose={() => setSuccess('')}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity="success" onClose={() => setSuccess('')}>
            {success}
          </Alert>
        </Snackbar>
      </Container>
    </ThemeProvider>
  );
}

export default App;