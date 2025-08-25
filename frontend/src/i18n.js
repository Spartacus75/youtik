import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      title: "Video Downloader",
      subtitle: "Download videos from YouTube, TikTok & Instagram",
      urlPlaceholder: "Paste video URL here...",
      fetchInfo: "Get Video Info",
      download: "Download",
      downloading: "Downloading...",
      processing: "Processing...",
      completed: "Completed",
      error: "Error",
      cancelled: "Cancelled",
      maxDownloads: "Maximum 5 simultaneous downloads",
      videoTitle: "Title",
      duration: "Duration",
      uploader: "Uploader",
      views: "Views",
      downloadQueue: "Download Queue",
      noDownloads: "No active downloads",
      speed: "Speed",
      progress: "Progress",
      eta: "ETA",
      cancel: "Cancel",
      retry: "Retry",
      clearCompleted: "Clear Completed",
      supportedSites: "Supported: YouTube, TikTok, Instagram",
      invalidUrl: "Please enter a valid URL",
      networkError: "Network error. Please try again.",
      downloadStarted: "Download started",
      downloadComplete: "Download complete",
      downloadFailed: "Download failed"
    }
  },
  fr: {
    translation: {
      title: "Téléchargeur de Vidéos",
      subtitle: "Téléchargez des vidéos depuis YouTube, TikTok & Instagram",
      urlPlaceholder: "Collez l'URL de la vidéo ici...",
      fetchInfo: "Obtenir les infos",
      download: "Télécharger",
      downloading: "Téléchargement...",
      processing: "Traitement...",
      completed: "Terminé",
      error: "Erreur",
      cancelled: "Annulé",
      maxDownloads: "Maximum 5 téléchargements simultanés",
      videoTitle: "Titre",
      duration: "Durée",
      uploader: "Auteur",
      views: "Vues",
      downloadQueue: "File de téléchargement",
      noDownloads: "Aucun téléchargement actif",
      speed: "Vitesse",
      progress: "Progression",
      eta: "Temps restant",
      cancel: "Annuler",
      retry: "Réessayer",
      clearCompleted: "Effacer terminés",
      supportedSites: "Supporté: YouTube, TikTok, Instagram",
      invalidUrl: "Veuillez entrer une URL valide",
      networkError: "Erreur réseau. Veuillez réessayer.",
      downloadStarted: "Téléchargement démarré",
      downloadComplete: "Téléchargement terminé",
      downloadFailed: "Téléchargement échoué"
    }
  },
  ja: {
    translation: {
      title: "ビデオダウンローダー",
      subtitle: "YouTube、TikTok、Instagramから動画をダウンロード",
      urlPlaceholder: "動画のURLをここに貼り付け...",
      fetchInfo: "動画情報を取得",
      download: "ダウンロード",
      downloading: "ダウンロード中...",
      processing: "処理中...",
      completed: "完了",
      error: "エラー",
      cancelled: "キャンセル",
      maxDownloads: "同時ダウンロード最大5件",
      videoTitle: "タイトル",
      duration: "長さ",
      uploader: "投稿者",
      views: "視聴回数",
      downloadQueue: "ダウンロードキュー",
      noDownloads: "アクティブなダウンロードなし",
      speed: "速度",
      progress: "進行状況",
      eta: "残り時間",
      cancel: "キャンセル",
      retry: "再試行",
      clearCompleted: "完了をクリア",
      supportedSites: "対応: YouTube、TikTok、Instagram",
      invalidUrl: "有効なURLを入力してください",
      networkError: "ネットワークエラー。もう一度お試しください。",
      downloadStarted: "ダウンロード開始",
      downloadComplete: "ダウンロード完了",
      downloadFailed: "ダウンロード失敗"
    }
  },
  ar: {
    translation: {
      title: "محمل الفيديو",
      subtitle: "تحميل الفيديوهات من YouTube و TikTok و Instagram",
      urlPlaceholder: "الصق رابط الفيديو هنا...",
      fetchInfo: "احصل على معلومات الفيديو",
      download: "تحميل",
      downloading: "جاري التحميل...",
      processing: "معالجة...",
      completed: "مكتمل",
      error: "خطأ",
      cancelled: "ملغى",
      maxDownloads: "حد أقصى 5 تحميلات متزامنة",
      videoTitle: "العنوان",
      duration: "المدة",
      uploader: "الناشر",
      views: "المشاهدات",
      downloadQueue: "قائمة التحميل",
      noDownloads: "لا توجد تحميلات نشطة",
      speed: "السرعة",
      progress: "التقدم",
      eta: "الوقت المتبقي",
      cancel: "إلغاء",
      retry: "إعادة المحاولة",
      clearCompleted: "مسح المكتملة",
      supportedSites: "مدعوم: YouTube، TikTok، Instagram",
      invalidUrl: "الرجاء إدخال رابط صحيح",
      networkError: "خطأ في الشبكة. حاول مرة أخرى.",
      downloadStarted: "بدأ التحميل",
      downloadComplete: "اكتمل التحميل",
      downloadFailed: "فشل التحميل"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;