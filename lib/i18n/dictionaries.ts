// Kamus UI untuk tiga bahasa antarmuka: Inggris (default), Indonesia, Jepang.
// Bahasa antarmuka menentukan juga daftar pilihan terjemahan makna yang
// ditampilkan: bahasa terpilih hanya menampilkan terjemahan se-bahasa.

export const LOCALES = [
  { code: "en", label: "English" },
  { code: "id", label: "Indonesia" },
  { code: "ja", label: "日本語" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "quran-locale";

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "id" || value === "ja";
}

export interface UIStrings {
  navHome: string;
  navRead: string;
  navAbout: string;
  navSettings: string;
  navBookmarks: string;
  navChangelog: string;
  navShalat: string;
  navMore: string;
  menuTitle: string;
  openMenu: string;
  closeMenu: string;
  menuOpenText: string;
  menuCloseText: string;
  footerPrivacy: string;
  footerTerms: string;

  shalatEyebrow: string;
  shalatPageTitle: string;
  shalatPageSubtitle: string;
  shalatLocationFor: (place: string) => string;
  shalatSourcePrefix: string;
  shalatSourceManual: string;
  shalatSourceGps: string;
  shalatSourceIp: string;
  shalatSourceDefault: string;
  shalatGpsPlace: string;
  shalatUseGps: string;
  shalatGpsLoading: string;
  shalatGpsDenied: string;
  shalatGpsTimeout: string;
  shalatGpsError: string;
  shalatChangeLocation: string;
  shalatPrivacyLink: string;
  shalatGpsNotSavedNote: string;
  shalatToday: string;
  shalatMethodLabel: string;
  shalatMethods: Record<string, string>;
  shalatFajr: string;
  shalatSunrise: string;
  shalatDhuhr: string;
  shalatAsr: string;
  shalatMaghrib: string;
  shalatIsha: string;
  shalatNextPrayer: string;
  shalatCountdown: string;
  shalatQiblaTitle: string;
  shalatQiblaDesc: string;
  shalatQiblaFromNorth: (deg: string) => string;
  shalatQiblaKaaba: string;
  shalatMagneticNote: string;
  shalatCompassEnable: string;
  shalatCompassEnabled: string;
  shalatCompassDenied: string;
  shalatCompassUnsupported: string;
  shalatCompassCalibrate: string;
  shalatCompassFallback: string;
  shalatCompassActive: string;
  shalatLocationDialogTitle: string;
  shalatClose: string;
  shalatSearchLabel: string;
  shalatSearchPlaceholder: string;
  shalatSearchButton: string;
  shalatSearchHint: string;
  shalatSearching: string;
  shalatNotFound: string;
  shalatSearchError: string;
  shalatSearchResultsLabel: string;
  shalatClearManual: string;

  changelogEyebrow: string;
  changelogTitle: string;
  changelogSubtitle: string;
  changelogPageInfo: (total: number) => string;
  changelogFilterLabel: string;
  changelogAllTags: string;
  changelogLatest: string;
  changelogTags: Record<
    "feature" | "fix" | "ui" | "api" | "docs" | "performance",
    string
  >;
  brandSubtitle: string;

  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  heroCtaRead: string;
  heroCtaAbout: string;
  statSurah: string;
  statAyat: string;
  statUthmani: string;
  logoCreditBy: string;
  features: { title: string; description: string }[];

  listEyebrow: string;
  listTitle: string;
  listSubtitle: string;
  versesLabel: (count: number) => string;
  readSurah: string;

  detailBack: string;
  surahNumber: (n: number) => string;
  activeTranslation: string;
  changeTranslationHint: string;
  notesLabel: string;
  prevSurah: string;
  nextSurah: string;

  aboutEyebrow: string;
  aboutTitle: string;
  aboutIntro: string;
  aboutGoalsTitle: string;
  aboutGoal1: string;
  aboutGoal2: string;
  aboutTeamTitle: string;
  aboutTechTitle: string;
  aboutFontLine: string;
  aboutApiLine: string;
  aboutLocationLine: string;
  aboutTextSources: string;

  footerTagline: string;

  settingsTitle: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  settingsEyebrow: string;
  settingsPageTitle: string;
  siteLanguage: string;
  fontSize: string;
  uiFontSizeLabel: string;
  ayatFontSizeLabel: string;
  fontSmall: string;
  fontNormal: string;
  fontLarge: string;
  fontXLarge: string;
  fontReset: string;
  settingsSavedNote: string;
  quranTextLabel: string;
  quranTextUthmani: string;
  quranTextMsi: string;
  quranTextIndopak: string;
  quranTextHint: string;
  tajwidLabel: string;
  tajwidAlphaBadge: string;
  tajwidWarning: string;
  tajwidAcceptWarning: string;
  tajwidToggleOn: string;
  tajwidToggleOff: string;
  tajwidUnavailable: string;
  tajwidLegendTitle: string;
  tajwidNotTeacherChecked: string;
  tajwidReportWrong: string;
  tajwidReportNote: string;
  tajwidLegendHint: string;
  tajwidDefinitionLabel: string;
  tajwidHowToReadLabel: string;
  tajwidExampleLabel: string;
  tajwidPanelTitle: string;
  tajwidPanelClose: string;
  tajwidTapHint: string;
  aboutTajwidAttribution: string;
  translationLanguage: string;
  installApp: string;
  needsInternet: string;
  offlineDataMissing: string;
  offlinePacksTitle: string;
  offlinePacksDesc: string;
  offlinePackBaseTitle: string;
  offlinePackGroupOther: string;
  offlinePackBaseDesc: string;
  offlinePackDownloadAll: string;
  offlinePackUpdateAll: string;
  offlinePackInUse: string;
  offlinePackDownload: string;
  offlinePackUpdate: string;
  offlinePackCancel: string;
  offlinePackDelete: string;
  offlinePackRetry: string;
  offlinePackDownloading: string;
  offlinePackInstalled: string;
  offlinePackOutdated: string;
  offlinePackNotDownloaded: string;
  offlinePackError: string;
  offlinePackActiveNote: string;
  appUpdateTitle: string;
  appUpdateReload: string;
  dataUpdateTitle: string;
  dataUpdateView: string;
  dataUpdateClose: string;
  metadataDescription: string;

  lastReadTitle: string;
  lastReadContinue: string;
  lastReadSurah: (n: number) => string;
  lastReadAyat: (n: number) => string;
  lastReadBadge: string;

  verseOfDayTitle: string;
  verseOfDayRead: string;
  searchSurahPlaceholder: string;
  searchSurahButton: string;
  searchNoResults: (q: string) => string;
  clearSearch: string;
  jumpToVerseLabel: string;
  jumpToVerseButton: string;
  tabSurah: string;
  tabJuz: string;
  juzTitle: (n: number) => string;
  juzRangeSummary: (fromSurah: string, toSurah: string) => string;
  juzSurahRange: (from: number, to: number) => string;
  prevJuz: string;
  nextJuz: string;
  juzJumpSurahLabel: string;
  juzListSubtitle: string;
  copyVerse: string;
  copiedVerse: string;
  shareVerse: string;
  bookmarkVerse: string;
  unbookmarkVerse: string;
  saveLastRead: string;
  savedLastRead: string;
  bookmarksTitle: string;
  bookmarksSubtitle: string;
  bookmarksEmptyTitle: string;
  bookmarksEmptyDesc: string;
  bookmarksStartReading: string;
  removeBookmark: string;
  bookmarksSearchLabel: string;
  bookmarksSearchPlaceholder: string;
  bookmarksSortLabel: string;
  bookmarksSortByName: string;
  bookmarksSortByNumber: string;
  bookmarksNoResults: (q: string) => string;
  bookmarksGroupCount: (count: number) => string;
  correctionToggle: string;
  correctionIntro: string;
  correctionNoteLabel: string;
  correctionNotePlaceholder: string;
  correctionSuggestionLabel: string;
  correctionNameLabel: string;
  correctionEmailLabel: string;
  correctionSubmit: string;
  correctionSending: string;
  correctionSuccess: string;
  correctionErrorMissing: string;
  correctionErrorInvalid: string;
  correctionErrorFailed: string;
  feedbackTitle: string;
  feedbackDesc: string;
  feedbackNameLabel: string;
  feedbackMessageLabel: string;
  feedbackMessagePlaceholder: string;
  feedbackSubmit: string;
  feedbackNote: string;

  backupTitle: string;
  backupDesc: string;
  backupItems: string;
  backupExport: string;
  backupImport: string;
  backupImportHint: string;
  backupExportSuccess: string;
  backupImportSuccess: string;
  backupImportError: string;
  backupImportVersionError: string;
  homeBackupTitle: string;
  homeBackupDesc: string;
  homeBackupCta: string;
  homeDataSource: string;

  notFoundTitle: string;
  notFoundDesc: string;
  notFoundCta: string;
  offlineTitle: string;
  offlineDesc: string;
  offlineCta: string;
  errorTitle: string;
  errorDesc: string;
  errorRetry: string;
  loading: string;
  loadingSurah: string;

  paginationNav: string;
  paginationFirst: string;
  paginationPrev: string;
  paginationNext: string;
  paginationLast: string;

  metadataSurahDescription: (name: string, verses: number) => string;
}

const en: UIStrings = {
  navHome: "Home",
  navRead: "Read Qur'an",
  navAbout: "About",
  navSettings: "Settings",
  navBookmarks: "Bookmarks",
  navChangelog: "Updates",
  navShalat: "Prayer",
  navMore: "More",
  menuTitle: "Menu",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuOpenText: "Menu",
  menuCloseText: "Close",
  footerPrivacy: "Privacy",
  footerTerms: "Terms",

  shalatEyebrow: "Prayer Times & Qibla",
  shalatPageTitle: "Prayer Times & Qibla",
  shalatPageSubtitle:
    "Prayer times and the qibla direction are calculated on your device from your chosen location.",
  shalatLocationFor: (place) => `Prayer times for ${place}`,
  shalatSourcePrefix: "Source",
  shalatSourceManual: "Chosen city",
  shalatSourceGps: "GPS",
  shalatSourceIp: "Estimated from IP",
  shalatSourceDefault: "Default",
  shalatGpsPlace: "My location",
  shalatUseGps: "Use GPS",
  shalatGpsLoading: "Finding your location…",
  shalatGpsDenied: "Location permission was denied. Using the previous source instead.",
  shalatGpsTimeout: "GPS timed out after 10 seconds. Using the previous source instead.",
  shalatGpsError: "GPS failed. Using the previous source instead.",
  shalatChangeLocation: "Change location",
  shalatPrivacyLink: "Privacy",
  shalatGpsNotSavedNote:
    "Only your chosen location (a city or a GPS result) is saved on your device. IP and default locations are not saved.",
  shalatToday: "Today's Prayer Times",
  shalatMethodLabel: "Method",
  shalatMethods: {
    KemenagRI: "Kemenag RI (perkiraan)",
    Singapore: "Singapore (default)",
    MuslimWorldLeague: "Muslim World League",
    Egyptian: "Egyptian",
    Karachi: "Karachi",
    UmmAlQura: "Umm al-Qura",
    Dubai: "Dubai",
    MoonsightingCommittee: "Moonsighting Committee",
    NorthAmerica: "North America (ISNA)",
    Kuwait: "Kuwait",
    Qatar: "Qatar",
    Tehran: "Tehran",
    Turkey: "Turkey",
  },
  shalatFajr: "Fajr",
  shalatSunrise: "Sunrise",
  shalatDhuhr: "Dhuhr",
  shalatAsr: "Asr",
  shalatMaghrib: "Maghrib",
  shalatIsha: "Isha",
  shalatNextPrayer: "Next prayer",
  shalatCountdown: "Countdown",
  shalatQiblaTitle: "Qibla Direction",
  shalatQiblaDesc:
    "The qibla bearing is calculated from the Kaaba in Makkah using your current location.",
  shalatQiblaFromNorth: (deg) => `${deg}° from true north`,
  shalatQiblaKaaba: "Kaaba = qibla direction",
  shalatMagneticNote:
    "The device compass uses magnetic north, while the qibla bearing is calculated from true north. The difference (magnetic declination) varies by region, so calibrate your compass and follow the degree value.",
  shalatCompassEnable: "Enable compass",
  shalatCompassEnabled: "Compass active",
  shalatCompassDenied: "Compass permission was denied. Use the degree value above.",
  shalatCompassUnsupported: "This device does not support a compass sensor. Use the degree value above.",
  shalatCompassCalibrate:
    "Move the device in a figure-eight pattern to calibrate the compass.",
  shalatCompassFallback:
    "Compass sensor is off. Enable it, or use the degree value above as a fallback.",
  shalatCompassActive:
    "Compass active — align the Kaaba marker with the top of the compass.",
  shalatLocationDialogTitle: "Change location",
  shalatClose: "Close",
  shalatSearchLabel: "Search city",
  shalatSearchPlaceholder: "Type a city name…",
  shalatSearchButton: "Search",
  shalatSearchHint:
    "Search a city to set prayer times and the qibla direction.",
  shalatSearching: "Searching…",
  shalatNotFound: "No city found. Try another name.",
  shalatSearchError: "Search failed. Please try again.",
  shalatSearchResultsLabel: "Search results",
  shalatClearManual: "Remove city choice",

  changelogEyebrow: "Changelog",
  changelogTitle: "Update Log",
  changelogSubtitle: "Important updates for this Qur'an web app.",
  changelogPageInfo: (total) => `${total} updates`,
  changelogFilterLabel: "Filter updates by category",
  changelogAllTags: "All",
  changelogLatest: "Latest",
  changelogTags: {
    feature: "Feature",
    fix: "Fix",
    ui: "UI",
    api: "API",
    docs: "Docs",
    performance: "Performance",
  },
  brandSubtitle: "by Lucid Dreamworks Dev",
  themeLabel: "Theme",
  themeSystem: "Follow device",
  themeLight: "Light",
  themeDark: "Dark",

  heroBadge: "English, Indonesian & Japanese translations",
  heroTitle: "Read the Qur'an with ease, anytime.",
  heroDescription:
    "Discover a calm way to read and understand the Qur'an. This app helps you explore the holy verses, wherever and whenever you are.",
  heroCtaRead: "📖 Start Reading",
  heroCtaAbout: "About the App",
  statSurah: "Surahs",
  statAyat: "Verses",
  statUthmani: "Qur'an Texts",
  logoCreditBy: "Logo “Quran Kareem” by",
  features: [
    {
      title: "Uthmani Madinah, MSI & IndoPak Texts",
      description:
        "Read verses in Uthmani Hafs v20 (Madinah, default), Indonesian Standard (MSI) with the LPMQ Isep Misbah font, or IndoPak with a matching font. The text can be changed on the Settings page.",
    },
    {
      title: "English, Indonesian & Japanese Translations",
      description:
        "Verse meanings in English by default, plus Indonesian and Japanese editions — all served through the open QuranEnc API, via the Islamic Content developer portal (dev.islamiccontent.org). The language can be changed on every surah page.",
    },
    {
      title: "Lightweight & Installable",
      description:
        "Surah pages are rendered quickly on the server and cached at the edge — and the app can be installed on your device for comfortable offline reading, anytime.",
    },
  ],

  listEyebrow: "Digital Qur'an",
  listTitle: "List of Surahs",
  listSubtitle:
    "Explore all 114 surahs with a choice of Qur'an text (Uthmani Madinah, Indonesian Standard/MSI, or IndoPak) and English, Indonesian, or Japanese translation. Pick a surah to start reading.",
  versesLabel: (n) => `${n} verses`,
  readSurah: "Read Surah",

  detailBack: "Back to Surah List",
  surahNumber: (n) => `Surah ${n}`,
  activeTranslation: "Active translation",
  changeTranslationHint: "change it on the Settings page.",
  notesLabel: "Note",
  prevSurah: "Previous Surah",
  nextSurah: "Next Surah",

  aboutEyebrow: "About",
  aboutTitle: "About the App",
  aboutIntro: "This Qur'an web app was created for a few purposes:",
  aboutGoalsTitle: "🎯 Goals",
  aboutGoal1:
    "Learning to build websites with React using the Next.js framework.",
  aboutGoal2:
    "Besides learning, the developer wants to create a product that benefits people, especially those who share the developer's faith (Islam).",
  aboutTeamTitle: "☕ Lucid Dreamworks Dev",
  aboutTechTitle: "🚀 Technologies Used",
  aboutFontLine: "Qur'an verse font: Uthmani Hafs v20 (KFGQPC) from QuranEnc (default)",
  aboutApiLine: "API: QuranEnc service via the Islamic Content developer portal — dev.islamiccontent.org (English, Indonesian & Japanese translations)",
  aboutLocationLine:
    "Location: city search by Open-Meteo Geocoding; GPS place names by BigDataCloud",
  aboutTextSources:
    "Additional Qur'an texts & fonts: Indonesian Standard (MSI) text and LPMQ Isep Misbah font from Kemenag/LPMQ; IndoPak text from QUL/Quran.com with the IndoPak Nastaleeq font by QuranWBW.",

  footerTagline:
    "Read the Qur'an with a choice of Qur'an text (Uthmani Madinah, MSI, IndoPak) & English, Indonesian, or Japanese translations.",

  settingsTitle: "Settings",
  settingsEyebrow: "Preferences",
  settingsPageTitle: "App Settings",
  siteLanguage: "App Language",
  fontSize: "Font Size",
  uiFontSizeLabel: "Website text",
  ayatFontSizeLabel: "Qur'an verse text (Arabic)",
  fontSmall: "Small",
  fontNormal: "Normal",
  fontLarge: "Large",
  fontXLarge: "Extra Large",
  fontReset: "Reset to 100%",
  settingsSavedNote: "All settings are saved automatically on this device.",
  quranTextLabel: "Qur'an Text",
  quranTextUthmani: "Uthmani Madinah",
  quranTextMsi: "Indonesian Standard (MSI)",
  quranTextIndopak: "IndoPak",
  quranTextHint:
    "Applies to surah pages, juz pages, and Verse of the Day. Each text is paired with its matching font.",
  tajwidLabel: "Tajwid Colors",
  tajwidAlphaBadge: "ALPHA",
  tajwidWarning:
    "Tajwid colors (ALPHA). This feature is still alpha and its accuracy needs correction. The coloring has not been reviewed (tashih) and may be wrong. Do not use it as a reference for recitation. Refer to a mushaf marked with tashih and learn directly from a teacher.",
  tajwidAcceptWarning: "I understand, turn on when ready",
  tajwidToggleOn: "Tajwid colors on",
  tajwidToggleOff: "Tajwid colors off",
  tajwidUnavailable: "Tajwid colors are not yet available for this text.",
  tajwidLegendTitle: "Tajwid color legend",
  tajwidNotTeacherChecked: "Not yet checked by a teacher",
  tajwidReportWrong: "Report a tajwid color error to the developer",
  tajwidReportNote:
    "Opens your email app to send the report to the developer's email: novalsofyan.business@gmail.com",
  tajwidLegendHint: "Show/hide legend",
  tajwidDefinitionLabel: "Meaning",
  tajwidHowToReadLabel: "How to read",
  tajwidExampleLabel: "Example",
  tajwidPanelTitle: "Tajwid color details",
  tajwidPanelClose: "Close",
  tajwidTapHint: "Tap a colored letter to see the tajwid rule.",
  aboutTajwidAttribution:
    "Tajwid color data (ALPHA, not yet reviewed by a teacher): quran-ws/quran-tajweed, licensed CC BY 4.0.",
  translationLanguage: "Translation Language",
  installApp: "Install App",
  needsInternet: "This feature needs an internet connection.",
  offlineDataMissing:
    "This text or translation has not been downloaded to this device yet. Connect to the internet and download it in Settings first.",
  offlinePacksTitle: "Offline Reading",
  offlinePacksDesc:
    "Download packages to keep reading without internet, like downloading game resources. Packages are stored only on this device and are downloaded only when you press a download button.",
  offlinePackBaseTitle: "Basic Package",
  offlinePackGroupOther: "Other",
  offlinePackBaseDesc:
    "All pages, app files and fonts, tajwid data, the active Qur'an text, and the active translation.",
  offlinePackDownloadAll: "Download all",
  offlinePackUpdateAll: "Update all",
  offlinePackInUse: "In use now",
  offlinePackDownload: "Download",
  offlinePackUpdate: "Update",
  offlinePackCancel: "Cancel",
  offlinePackDelete: "Delete",
  offlinePackRetry: "Try again",
  offlinePackDownloading: "Downloading…",
  offlinePackInstalled: "Downloaded",
  offlinePackOutdated: "Update available",
  offlinePackNotDownloaded: "Not downloaded",
  offlinePackError: "Download failed. Please try again.",
  offlinePackActiveNote:
    "Included in the basic package (active text/translation when downloaded).",
  appUpdateTitle: "New version available",
  appUpdateReload: "Reload",
  dataUpdateTitle: "Data update available",
  dataUpdateView: "View",
  dataUpdateClose: "Close",
  metadataDescription:
    "Read the Qur'an in Uthmani Madinah, MSI, or IndoPak text with English, Indonesian, or Japanese translations — also offline after downloading packages.",

  lastReadTitle: "Continue Reading",
  lastReadContinue: "Continue Reading",
  lastReadSurah: (n) => `Surah ${n} of the Qur'an.`,
  lastReadAyat: (n) => `Verse ${n}`,
  lastReadBadge: "Last read",

  verseOfDayTitle: "Verse of the Day",
  verseOfDayRead: "Read this verse",
  searchSurahPlaceholder: "Search surah by name or number…",
  searchSurahButton: "Search",
  searchNoResults: (q) => `No surah matches “${q}”.`,
  clearSearch: "Reset",
  jumpToVerseLabel: "Go to verse",
  tabSurah: "Surah",
  tabJuz: "Juz",
  juzTitle: (n) => `Juz ${n}`,
  juzRangeSummary: (from, to) => `${from} – ${to}`,
  juzSurahRange: (from, to) => `Verses ${from}–${to}`,
  prevJuz: "Previous juz",
  nextJuz: "Next juz",
  juzJumpSurahLabel: "Surah",
  juzListSubtitle: "Read the Qur'an in 30 parts (ajzāʾ), from Al-Fātiḥah to An-Nās.",
  jumpToVerseButton: "Go",
  copyVerse: "Copy verse",
  copiedVerse: "Copied",
  shareVerse: "Share verse",
  bookmarkVerse: "Bookmark verse",
  unbookmarkVerse: "Remove bookmark",
  saveLastRead: "Save last read",
  savedLastRead: "Saved as last read",
  bookmarksTitle: "Bookmarked Verses",
  bookmarksSubtitle: "Saved verses on this device.",
  bookmarksEmptyTitle: "No bookmarked verses yet",
  bookmarksEmptyDesc:
    "Open any surah and tap “Bookmark verse” under a verse to save it here. Bookmarks are stored on this device.",
  bookmarksStartReading: "Start reading",
  removeBookmark: "Remove bookmark",
  bookmarksSearchLabel: "Search bookmarks",
  bookmarksSearchPlaceholder:
    "Search by surah name or number, e.g. 2:255, or a word in the translation…",
  bookmarksSortLabel: "Group order",
  bookmarksSortByName: "Surah name A–Z",
  bookmarksSortByNumber: "Surah number 1–114",
  bookmarksNoResults: (q) => `No bookmarks match “${q}”.`,
  bookmarksGroupCount: (n) => `${n} saved verse${n === 1 ? "" : "s"}`,
  correctionToggle: "Suggest a verse/translation correction",
  correctionIntro:
    "This form is sent to QuranEnc (a third party), not to this app's developer. Use it for any error in the verse or the translation.",
  correctionNoteLabel: "Verse/translation correction note",
  correctionNotePlaceholder:
    "Describe the error in the verse or translation, e.g. a missing mark or a meaning that is not quite right…",
  correctionSuggestionLabel: "Suggested text or translation (optional)",
  correctionNameLabel: "Name (optional)",
  correctionEmailLabel: "Email (optional)",
  correctionSubmit: "Send correction to QuranEnc",
  correctionSending: "Sending…",
  correctionSuccess: "Thank you — your correction was sent to QuranEnc.",
  correctionErrorMissing: "Please fill in the correction note.",
  correctionErrorInvalid: "Please check your input (valid email, verse 1–114).",
  correctionErrorFailed: "Could not send right now. Please try again later.",
  feedbackTitle: "💬 Suggestions for this website",
  feedbackDesc: "Found a bug, or have an idea to improve this app? Send it to the developer.",
  feedbackNameLabel: "Your name (optional)",
  feedbackMessageLabel: "Message",
  feedbackMessagePlaceholder: "Write your suggestion or the problem you found…",
  feedbackSubmit: "Send via email app",
  feedbackNote: "Opens your email app to novalsofyan.business@gmail.com — nothing is sent until you press send there.",

  backupTitle: "Backup & Move Data",
  backupDesc:
    "Export all app data into one .ldquran file, then import it on another device or browser — no account needed.",
  backupItems: "Contents: settings (language, theme, font sizes, translation), bookmarks, last read, and saved location.",
  backupExport: "Export .ldquran",
  backupImport: "Import .ldquran",
  backupImportHint: "Importing replaces the data on this device.",
  backupExportSuccess: "Backup file downloaded.",
  backupImportSuccess: "Data imported successfully.",
  backupImportError: "Invalid .ldquran file. Please choose a valid backup file.",
  backupImportVersionError:
    "This .ldquran file was made by a newer version of the app and cannot be imported yet.",
  homeBackupTitle: "Back up your settings",
  homeBackupDesc:
    "You can export and import all your data — settings, bookmarks, last read, and saved location — as one .ldquran file on the Settings page.",
  homeBackupCta: "Open Settings",
  homeDataSource:
    "Data sources: Qur'an texts from their official sources (KFGQPC/QuranEnc, Kemenag/LPMQ, QUL/Quran.com) & translations from the open QuranEnc API via the Islamic Content portal",

  notFoundTitle: "Page Not Found",
  notFoundDesc: "The page or surah you are looking for is not available.",
  notFoundCta: "Back to Home",
  offlineTitle: "You Are Offline",
  offlineDesc:
    "This page has not been saved to your device yet. Reconnect to the internet, or open a surah you have visited before — visited pages remain readable offline.",
  offlineCta: "Back to Home",
  errorTitle: "Failed to Load Surah Data",
  errorDesc:
    "Something went wrong while fetching data from the server. Please try again later.",
  errorRetry: "Try Again",
  loading: "Loading surah list…",
  loadingSurah: "Loading surah…",

  paginationNav: "Pagination navigation",
  paginationFirst: "First page",
  paginationPrev: "Previous page",
  paginationNext: "Next page",
  paginationLast: "Last page",

  metadataSurahDescription: (name, verses) =>
    `${name} (${verses} verses) — Qur'an in Uthmani Madinah, MSI, or IndoPak text with your chosen translation`,
};

const id: UIStrings = {
  navHome: "Home",
  navRead: "Baca Qur'an",
  navAbout: "Tentang",
  navSettings: "Pengaturan",
  navBookmarks: "Bookmark",
  navChangelog: "Pembaruan",
  navShalat: "Shalat",
  navMore: "Lainnya",
  menuTitle: "Menu",
  openMenu: "Buka menu",
  closeMenu: "Tutup menu",
  menuOpenText: "Menu",
  menuCloseText: "Tutup",
  footerPrivacy: "Privasi",
  footerTerms: "Ketentuan",

  shalatEyebrow: "Jadwal Shalat & Kiblat",
  shalatPageTitle: "Jadwal Shalat & Kiblat",
  shalatPageSubtitle:
    "Jadwal shalat dan arah kiblat dihitung di perangkatmu berdasarkan lokasi yang dipilih.",
  shalatLocationFor: (place) => `Jadwal shalat untuk ${place}`,
  shalatSourcePrefix: "Sumber",
  shalatSourceManual: "Kota pilihan",
  shalatSourceGps: "GPS",
  shalatSourceIp: "Perkiraan dari IP",
  shalatSourceDefault: "Default",
  shalatGpsPlace: "Lokasiku",
  shalatUseGps: "Pakai GPS",
  shalatGpsLoading: "Mencari lokasimu…",
  shalatGpsDenied: "Izin lokasi ditolak. Memakai sumber lokasi sebelumnya.",
  shalatGpsTimeout: "GPS melebihi 10 detik. Memakai sumber lokasi sebelumnya.",
  shalatGpsError: "GPS gagal. Memakai sumber lokasi sebelumnya.",
  shalatChangeLocation: "Ganti lokasi",
  shalatPrivacyLink: "Privasi",
  shalatGpsNotSavedNote:
    "Hanya lokasi pilihanmu (kota atau hasil GPS) yang disimpan di perangkatmu. Lokasi IP dan default tidak disimpan.",
  shalatToday: "Jadwal Shalat Hari Ini",
  shalatMethodLabel: "Metode",
  shalatMethods: {
    KemenagRI: "Kemenag RI (perkiraan)",
    Singapore: "Singapura (default)",
    MuslimWorldLeague: "Liga Muslim Sedunia",
    Egyptian: "Mesir",
    Karachi: "Karachi",
    UmmAlQura: "Ummul Qura",
    Dubai: "Dubai",
    MoonsightingCommittee: "Komite Moonsighting",
    NorthAmerica: "Amerika Utara (ISNA)",
    Kuwait: "Kuwait",
    Qatar: "Qatar",
    Tehran: "Teheran",
    Turkey: "Turki",
  },
  shalatFajr: "Subuh",
  shalatSunrise: "Terbit",
  shalatDhuhr: "Dzuhur",
  shalatAsr: "Ashar",
  shalatMaghrib: "Maghrib",
  shalatIsha: "Isya",
  shalatNextPrayer: "Waktu shalat berikutnya",
  shalatCountdown: "Hitung mundur",
  shalatQiblaTitle: "Arah Kiblat",
  shalatQiblaDesc:
    "Arah kiblat dihitung dari Ka'bah di Makkah berdasarkan lokasi saat ini.",
  shalatQiblaFromNorth: (deg) => `${deg}° dari utara sejati`,
  shalatQiblaKaaba: "Ka'bah = arah kiblat",
  shalatMagneticNote:
    "Kompas perangkat memakai utara magnetik, sedangkan arah kiblat dihitung dari utara sejati. Selisihnya (deklinasi magnetik) berbeda per daerah, jadi kalibrasi kompas dan ikuti angka derajatnya.",
  shalatCompassEnable: "Aktifkan kompas",
  shalatCompassEnabled: "Kompas aktif",
  shalatCompassDenied: "Izin kompas ditolak. Gunakan angka derajat di atas.",
  shalatCompassUnsupported: "Perangkat ini tidak mendukung sensor kompas. Gunakan angka derajat di atas.",
  shalatCompassCalibrate:
    "Gerakkan perangkat membentuk pola angka 8 untuk mengalibrasi kompas.",
  shalatCompassFallback:
    "Sensor kompas belum aktif. Aktifkan, atau gunakan angka derajat di atas.",
  shalatCompassActive:
    "Kompas aktif — sejajarkan penanda Ka'bah dengan bagian atas kompas.",
  shalatLocationDialogTitle: "Ganti lokasi",
  shalatClose: "Tutup",
  shalatSearchLabel: "Cari kota",
  shalatSearchPlaceholder: "Ketik nama kota…",
  shalatSearchButton: "Cari",
  shalatSearchHint:
    "Cari kota untuk mengatur jadwal shalat dan arah kiblat.",
  shalatSearching: "Mencari…",
  shalatNotFound: "Kota tidak ditemukan. Coba nama lain.",
  shalatSearchError: "Pencarian gagal. Coba lagi nanti.",
  shalatSearchResultsLabel: "Hasil pencarian",
  shalatClearManual: "Hapus pilihan kota",

  changelogEyebrow: "Riwayat Versi",
  changelogTitle: "Log Pembaruan",
  changelogSubtitle: "Pembaruan penting untuk aplikasi web Qur'an ini.",
  changelogPageInfo: (total) => `${total} pembaruan`,
  changelogFilterLabel: "Filter pembaruan berdasarkan kategori",
  changelogAllTags: "Semua",
  changelogLatest: "Terbaru",
  changelogTags: {
    feature: "Fitur",
    fix: "Perbaikan",
    ui: "Tampilan",
    api: "API",
    docs: "Dokumentasi",
    performance: "Performa",
  },
  brandSubtitle: "Oleh Lucid Dreamworks Dev",
  themeLabel: "Tema",
  themeSystem: "Sesuai perangkat",
  themeLight: "Terang",
  themeDark: "Gelap",

  heroBadge: "Terjemahan Inggris, Indonesia & Jepang",
  heroTitle: "Baca Al-Qur'an dengan tenang, kapan saja.",
  heroDescription:
    "Temukan kemudahan membaca dan memahami Al-Qur'an. Aplikasi ini hadir untuk membantumu menjelajahi ayat-ayat suci, di mana pun dan kapan pun kamu inginkan.",
  heroCtaRead: "📖 Mulai Baca",
  heroCtaAbout: "Tentang Aplikasi",
  statSurah: "Surah",
  statAyat: "Ayat",
  statUthmani: "Teks Al-Qur'an",
  logoCreditBy: "Logo “Quran Kareem” oleh",
  features: [
    {
      title: "Teks Utsmani Madinah, MSI & IndoPak",
      description:
        "Ayat ditampilkan dengan teks Utsmani Hafs v20 (Madinah, bawaan), Standar Indonesia (MSI) dengan font LPMQ Isep Misbah, atau IndoPak dengan font yang cocok. Teks bisa diganti di halaman Pengaturan.",
    },
    {
      title: "Terjemahan Inggris, Indonesia & Jepang",
      description:
        "Makna ayat dalam Bahasa Inggris (default), Bahasa Indonesia — termasuk edisi Kemenag RI — dan Bahasa Jepang, disalurkan melalui API terbuka QuranEnc via portal pengembang Islamic Content (dev.islamiccontent.org). Bahasanya bisa dipilih di halaman setiap surat.",
    },
    {
      title: "Ringan & Bisa Dipasang",
      description:
        "Halaman surah dirender cepat di server dan di-cache di edge — dan aplikasi bisa dipasang di perangkat untuk dibaca offline kapan pun dengan nyaman.",
    },
  ],

  listEyebrow: "Al-Qur'an Digital",
  listTitle: "Daftar Surat",
  listSubtitle:
    "Jelajahi 114 surat dengan pilihan teks Al-Qur'an (Utsmani Madinah, Standar Indonesia/MSI, atau IndoPak) dan terjemahan Bahasa Inggris, Indonesia & Jepang. Pilih surat untuk mulai membaca.",
  versesLabel: (n) => `${n} ayat`,
  readSurah: "Baca Surat",

  detailBack: "Kembali ke Daftar Surat",
  surahNumber: (n) => `Surat ke-${n}`,
  activeTranslation: "Terjemahan aktif",
  changeTranslationHint: "ganti di halaman Pengaturan.",
  notesLabel: "Catatan",
  prevSurah: "Surat Sebelumnya",
  nextSurah: "Surat Berikutnya",

  aboutEyebrow: "Tentang",
  aboutTitle: "Tentang Aplikasi",
  aboutIntro: "Aplikasi web Qur'an ini dibuat dengan beberapa tujuan:",
  aboutGoalsTitle: "🎯 Tujuan",
  aboutGoal1:
    "Pembelajaran untuk membuat website berbasis React dengan framework Next.js.",
  aboutGoal2:
    "Selain dijadikan pembelajaran, developer ingin membuat produk yang berguna untuk manusia, khususnya yang satu kepercayaan dengan developer (Islam).",
  aboutTeamTitle: "☕ Lucid Dreamworks Dev",
  aboutTechTitle: "🚀 Teknologi yang digunakan",
  aboutFontLine: "Font ayat Qur'an: Uthmani Hafs v20 (KFGQPC) dari QuranEnc (bawaan)",
  aboutApiLine: "API: layanan QuranEnc via portal pengembang Islamic Content — dev.islamiccontent.org (terjemahan Inggris, Indonesia & Jepang)",
  aboutLocationLine:
    "Lokasi: pencarian kota oleh Open-Meteo Geocoding; nama tempat GPS oleh BigDataCloud",
  aboutTextSources:
    "Teks & font Al-Qur'an tambahan: teks Standar Indonesia (MSI) dan font LPMQ Isep Misbah dari Kemenag/LPMQ; teks IndoPak dari QUL/Quran.com dengan font IndoPak Nastaleeq oleh QuranWBW.",

  footerTagline:
    "Baca Al-Qur'an dengan pilihan teks (Utsmani Madinah, MSI, IndoPak) & terjemahan Inggris, Indonesia & Jepang.",

  settingsTitle: "Pengaturan",
  settingsEyebrow: "Preferensi",
  settingsPageTitle: "Pengaturan Aplikasi",
  siteLanguage: "Bahasa Aplikasi",
  fontSize: "Ukuran Font",
  uiFontSizeLabel: "Teks website",
  ayatFontSizeLabel: "Teks ayat Qur'an (Arab)",
  fontSmall: "Kecil",
  fontNormal: "Normal",
  fontLarge: "Besar",
  fontXLarge: "Sangat Besar",
  fontReset: "Atur ulang ke 100%",
  settingsSavedNote: "Semua pengaturan tersimpan otomatis di perangkat ini.",
  quranTextLabel: "Teks Al-Qur'an",
  quranTextUthmani: "Utsmani Madinah",
  quranTextMsi: "Standar Indonesia (MSI)",
  quranTextIndopak: "IndoPak",
  quranTextHint:
    "Berlaku di halaman surah, halaman juz, dan Ayat Hari Ini. Setiap teks dipasangkan dengan font yang cocok.",
  tajwidLabel: "Tajwid Warna",
  tajwidAlphaBadge: "ALPHA",
  tajwidWarning:
    "Tajwid warna (ALPHA). Fitur ini masih alpha dan keakuratannya perlu dikoreksi. Pewarnaan belum ditashih dan bisa keliru. Jangan dijadikan acuan bacaan. Rujuk mushaf bertanda tashih dan belajarlah langsung kepada guru.",
  tajwidAcceptWarning: "Saya paham, nyalakan bila siap",
  tajwidToggleOn: "Tajwid warna menyala",
  tajwidToggleOff: "Tajwid warna mati",
  tajwidUnavailable: "Tajwid warna belum tersedia untuk teks ini.",
  tajwidLegendTitle: "Legenda warna tajwid",
  tajwidNotTeacherChecked: "Belum diperiksa guru",
  tajwidReportWrong: "Laporkan warna salah ke pengembang",
  tajwidReportNote:
    "Membuka aplikasi email untuk mengirim laporan ke email pengembang: novalsofyan.business@gmail.com",
  tajwidLegendHint: "Buka/tutup legenda",
  tajwidDefinitionLabel: "Pengertian",
  tajwidHowToReadLabel: "Cara baca",
  tajwidExampleLabel: "Contoh",
  tajwidPanelTitle: "Keterangan warna tajwid",
  tajwidPanelClose: "Tutup",
  tajwidTapHint: "Ketuk huruf berwarna untuk melihat hukum tajwidnya.",
  aboutTajwidAttribution:
    "Data warna tajwid (ALPHA, belum diperiksa guru): quran-ws/quran-tajweed, berlisensi CC BY 4.0.",
  translationLanguage: "Bahasa Terjemahan",
  installApp: "Instal Aplikasi",
  needsInternet: "Fitur ini butuh koneksi internet.",
  offlineDataMissing:
    "Teks atau terjemahan ini belum diunduh ke perangkat ini. Sambungkan internet, lalu unduh dulu di Pengaturan.",
  offlinePacksTitle: "Baca Offline",
  offlinePacksDesc:
    "Unduh paket agar tetap bisa membaca tanpa internet, seperti unduh resource di game. Paket hanya tersimpan di perangkat ini dan hanya diunduh saat kamu menekan tombol unduh.",
  offlinePackBaseTitle: "Paket Dasar",
  offlinePackGroupOther: "Lainnya",
  offlinePackBaseDesc:
    "Semua halaman, file aplikasi dan font, data tajwid, teks Al-Qur'an yang aktif, dan terjemahan yang aktif.",
  offlinePackDownloadAll: "Unduh semua",
  offlinePackUpdateAll: "Perbarui semua",
  offlinePackInUse: "Sedang dipakai",
  offlinePackDownload: "Unduh",
  offlinePackUpdate: "Perbarui",
  offlinePackCancel: "Batal",
  offlinePackDelete: "Hapus",
  offlinePackRetry: "Coba ulang",
  offlinePackDownloading: "Mengunduh…",
  offlinePackInstalled: "Sudah diunduh",
  offlinePackOutdated: "Ada versi baru",
  offlinePackNotDownloaded: "Belum diunduh",
  offlinePackError: "Unduhan gagal. Coba lagi ya.",
  offlinePackActiveNote:
    "Termasuk paket dasar (teks/terjemahan aktif saat diunduh).",
  appUpdateTitle: "Versi baru tersedia",
  appUpdateReload: "Muat ulang",
  dataUpdateTitle: "Ada pembaruan data",
  dataUpdateView: "Lihat",
  dataUpdateClose: "Tutup",
  metadataDescription:
    "Baca Al-Qur'an teks Utsmani Madinah, MSI, atau IndoPak dengan terjemahan Inggris, Indonesia, atau Jepang — bisa juga offline setelah mengunduh paket.",

  lastReadTitle: "Terakhir Dibaca",
  lastReadContinue: "Lanjutkan Membaca",
  lastReadSurah: (n) => `Surat ke-${n} dari daftar Al-Qur'an.`,
  lastReadAyat: (n) => `Ayat ${n}`,
  lastReadBadge: "Terakhir dibaca",

  verseOfDayTitle: "Ayat Hari Ini",
  verseOfDayRead: "Baca ayat ini",
  searchSurahPlaceholder: "Cari surat berdasarkan nama atau nomor…",
  searchSurahButton: "Cari",
  searchNoResults: (q) => `Tidak ada surat yang cocok dengan “${q}”.`,
  clearSearch: "Atur Ulang",
  jumpToVerseLabel: "Lompat ke ayat",
  tabSurah: "Surah",
  tabJuz: "Juz",
  juzTitle: (n) => `Juz ${n}`,
  juzRangeSummary: (from, to) => `${from} – ${to}`,
  juzSurahRange: (from, to) => `Ayat ${from}–${to}`,
  prevJuz: "Juz sebelumnya",
  nextJuz: "Juz berikutnya",
  juzJumpSurahLabel: "Surah",
  juzListSubtitle: "Baca Al-Qur'an dalam 30 bagian (juz), dari Al-Fatihah sampai An-Nas.",
  jumpToVerseButton: "Ke ayat",
  copyVerse: "Salin ayat",
  copiedVerse: "Tersalin",
  shareVerse: "Bagikan ayat",
  bookmarkVerse: "Bookmark ayat",
  unbookmarkVerse: "Hapus bookmark",
  saveLastRead: "Simpan terakhir baca",
  savedLastRead: "Tersimpan sebagai terakhir baca",
  bookmarksTitle: "Ayat yang Di-bookmark",
  bookmarksSubtitle: "Ayat tersimpan di perangkat ini.",
  bookmarksEmptyTitle: "Belum ada ayat yang di-bookmark",
  bookmarksEmptyDesc:
    "Buka surat mana pun lalu tekan tombol “Bookmark ayat” di bawah ayat untuk menyimpannya di sini. Bookmark tersimpan di perangkat ini.",
  bookmarksStartReading: "Mulai baca",
  removeBookmark: "Hapus bookmark",
  bookmarksSearchLabel: "Cari bookmark",
  bookmarksSearchPlaceholder:
    "Cari nama/nomor surah, mis. 2:255, atau kata di terjemahan…",
  bookmarksSortLabel: "Urutan kelompok",
  bookmarksSortByName: "Nama surah A–Z",
  bookmarksSortByNumber: "Nomor surah 1–114",
  bookmarksNoResults: (q) => `Tidak ada bookmark yang cocok dengan “${q}”.`,
  bookmarksGroupCount: (n) => `${n} ayat tersimpan`,
  correctionToggle: "Usulkan koreksi ayat/terjemahan",
  correctionIntro:
    "Form ini dikirim ke QuranEnc (pihak ketiga), bukan ke pengembang aplikasi ini. Isi untuk semua kesalahan pada ayat atau terjemahan.",
  correctionNoteLabel: "Catatan koreksi ayat/terjemahan",
  correctionNotePlaceholder:
    "Tulis kesalahan pada ayat atau terjemahannya, mis. harakat kurang atau arti kurang tepat…",
  correctionSuggestionLabel: "Usulan teks atau terjemahan (opsional)",
  correctionNameLabel: "Nama (opsional)",
  correctionEmailLabel: "Email (opsional)",
  correctionSubmit: "Kirim koreksi ke QuranEnc",
  correctionSending: "Mengirim…",
  correctionSuccess: "Terima kasih — koreksi kamu terkirim ke QuranEnc.",
  correctionErrorMissing: "Isi catatan koreksi dulu ya.",
  correctionErrorInvalid: "Periksa lagi isianmu (email valid, surat 1–114).",
  correctionErrorFailed: "Belum bisa terkirim sekarang. Coba lagi nanti ya.",
  feedbackTitle: "💬 Saran untuk Website Ini",
  feedbackDesc: "Menemukan bug, atau punya ide untuk mengembangkan aplikasi ini? Kirimkan ke pengembang.",
  feedbackNameLabel: "Nama kamu (opsional)",
  feedbackMessageLabel: "Pesan",
  feedbackMessagePlaceholder: "Tulis saranmu atau masalah yang kamu temukan…",
  feedbackSubmit: "Kirim lewat aplikasi email",
  feedbackNote: "Membuka aplikasi email kamu ke novalsofyan.business@gmail.com — tidak ada yang terkirim sebelum kamu tekan kirim di sana.",

  backupTitle: "Cadangkan & Pindahkan Data",
  backupDesc:
    "Ekspor semua data aplikasi ke satu file .ldquran, lalu impor di perangkat atau browser lain — tanpa perlu akun.",
  backupItems: "Isi: pengaturan (bahasa, tema, ukuran font, terjemahan), bookmark, terakhir dibaca, dan lokasi tersimpan.",
  backupExport: "Ekspor .ldquran",
  backupImport: "Impor .ldquran",
  backupImportHint: "Impor akan mengganti data di perangkat ini.",
  backupExportSuccess: "File cadangan berhasil diunduh.",
  backupImportSuccess: "Data berhasil diimpor.",
  backupImportError: "File .ldquran tidak valid. Pilih file cadangan yang benar.",
  backupImportVersionError:
    "File .ldquran ini dibuat oleh versi aplikasi yang lebih baru sehingga belum bisa diimpor.",
  homeBackupTitle: "Cadangkan pengaturanmu",
  homeBackupDesc:
    "Kamu bisa mengekspor dan mengimpor semua data — pengaturan, bookmark, terakhir dibaca, dan lokasi tersimpan — dalam satu file .ldquran di halaman Pengaturan.",
  homeBackupCta: "Buka Pengaturan",
  homeDataSource:
    "Sumber data: teks Al-Qur'an dari sumber resminya (KFGQPC/QuranEnc, Kemenag/LPMQ, QUL/Quran.com) & terjemahan dari API terbuka QuranEnc via portal Islamic Content",

  notFoundTitle: "Halaman Tidak Ditemukan",
  notFoundDesc: "Halaman atau surat yang kamu cari tidak tersedia.",
  notFoundCta: "Kembali ke Beranda",
  offlineTitle: "Kamu Sedang Offline",
  offlineDesc:
    "Halaman ini belum tersimpan di perangkat. Sambungkan internet, atau buka surat yang pernah kamu kunjungi — halaman yang sudah pernah dibuka tetap bisa dibaca offline.",
  offlineCta: "Kembali ke Beranda",
  errorTitle: "Gagal Memuat Data Surat",
  errorDesc:
    "Terjadi kesalahan saat mengambil data dari server. Coba lagi nanti.",
  errorRetry: "Coba Lagi",
  loading: "Memuat daftar surat…",
  loadingSurah: "Memuat surat…",

  paginationNav: "Navigasi halaman",
  paginationFirst: "Halaman pertama",
  paginationPrev: "Halaman sebelumnya",
  paginationNext: "Halaman berikutnya",
  paginationLast: "Halaman terakhir",

  metadataSurahDescription: (name, verses) =>
    `${name} (${verses} ayat) — Al-Qur'an teks Utsmani Madinah, MSI, atau IndoPak dengan terjemahan pilihanmu`,
};

const ja: UIStrings = {
  navHome: "ホーム",
  navRead: "クルアーンを読む",
  navAbout: "概要",
  navSettings: "設定",
  navBookmarks: "ブックマーク",
  navChangelog: "更新履歴",
  navShalat: "礼拝",
  navMore: "その他",
  menuTitle: "メニュー",
  openMenu: "メニューを開く",
  closeMenu: "メニューを閉じる",
  menuOpenText: "メニュー",
  menuCloseText: "閉じる",
  footerPrivacy: "プライバシー",
  footerTerms: "利用規約",

  shalatEyebrow: "礼拝時刻とキブラ",
  shalatPageTitle: "礼拝時刻とキブラ",
  shalatPageSubtitle:
    "礼拝時刻とキブラの方向は、選んだ場所をもとに端末上で計算されます。",
  shalatLocationFor: (place) => `${place}の礼拝時刻`,
  shalatSourcePrefix: "取得元",
  shalatSourceManual: "選択した都市",
  shalatSourceGps: "GPS",
  shalatSourceIp: "IP からの推定",
  shalatSourceDefault: "デフォルト",
  shalatGpsPlace: "現在地",
  shalatUseGps: "GPS を使う",
  shalatGpsLoading: "現在地を取得中…",
  shalatGpsDenied: "位置情報の許可が拒否されました。前の取得元を使います。",
  shalatGpsTimeout: "GPS が10秒でタイムアウトしました。前の取得元を使います。",
  shalatGpsError: "GPS に失敗しました。前の取得元を使います。",
  shalatChangeLocation: "場所を変更",
  shalatPrivacyLink: "プライバシー",
  shalatGpsNotSavedNote:
    "端末に保存されるのは選んだ場所（都市または GPS の結果）だけです。IP とデフォルトの場所は保存されません。",
  shalatToday: "今日の礼拝時刻",
  shalatMethodLabel: "計算方法",
  shalatMethods: {
    KemenagRI: "Kemenag RI (perkiraan)",
    Singapore: "シンガポール（既定）",
    MuslimWorldLeague: "世界ムスリム連盟",
    Egyptian: "エジプト",
    Karachi: "カラチ",
    UmmAlQura: "ウンム・アル＝クラー",
    Dubai: "ドバイ",
    MoonsightingCommittee: "ムーンサイティング委員会",
    NorthAmerica: "北米（ISNA）",
    Kuwait: "クウェート",
    Qatar: "カタール",
    Tehran: "テヘラン",
    Turkey: "トルコ",
  },
  shalatFajr: "ファジュル",
  shalatSunrise: "日の出",
  shalatDhuhr: "ズフル",
  shalatAsr: "アスル",
  shalatMaghrib: "マグリブ",
  shalatIsha: "イシャー",
  shalatNextPrayer: "次の礼拝",
  shalatCountdown: "カウントダウン",
  shalatQiblaTitle: "キブラの方向",
  shalatQiblaDesc:
    "キブラの方位は、現在地からメッカのカアバ神殿をもとに計算されます。",
  shalatQiblaFromNorth: (deg) => `真北から ${deg}°`,
  shalatQiblaKaaba: "カアバ = キブラの方向",
  shalatMagneticNote:
    "端末のコンパスは磁北を使い、キブラの方位は真北から計算されます。両者の差（磁気偏角）は地域ごとに異なるため、コンパスを調整し、角度の数値を目安にしてください。",
  shalatCompassEnable: "コンパスを有効にする",
  shalatCompassEnabled: "コンパス有効",
  shalatCompassDenied: "コンパスの許可が拒否されました。上の角度の数値を使ってください。",
  shalatCompassUnsupported: "この端末はコンパスセンサーに対応していません。上の角度の数値を使ってください。",
  shalatCompassCalibrate:
    "端末を8の字に動かしてコンパスを調整してください。",
  shalatCompassFallback:
    "コンパスセンサーは未使用です。有効にするか、上の角度の数値を使ってください。",
  shalatCompassActive:
    "コンパス有効 — カアバのマークをコンパスの上端に合わせてください。",
  shalatLocationDialogTitle: "場所を変更",
  shalatClose: "閉じる",
  shalatSearchLabel: "都市を検索",
  shalatSearchPlaceholder: "都市名を入力…",
  shalatSearchButton: "検索",
  shalatSearchHint:
    "都市を検索して礼拝時刻とキブラの方向を設定します。",
  shalatSearching: "検索中…",
  shalatNotFound: "都市が見つかりません。別の名前で試してください。",
  shalatSearchError: "検索に失敗しました。もう一度お試しください。",
  shalatSearchResultsLabel: "検索結果",
  shalatClearManual: "都市の選択を削除",

  changelogEyebrow: "更新履歴",
  changelogTitle: "アップデートログ",
  changelogSubtitle: "このクルアーン・ウェブアプリの主なアップデートです。",
  changelogPageInfo: (total) => `全 ${total} 件の更新`,
  changelogFilterLabel: "カテゴリで更新を絞り込む",
  changelogAllTags: "すべて",
  changelogLatest: "最新",
  changelogTags: {
    feature: "機能",
    fix: "修正",
    ui: "UI",
    api: "API",
    docs: "ドキュメント",
    performance: "性能",
  },
  brandSubtitle: "Lucid Dreamworks Dev 作",
  themeLabel: "テーマ",
  themeSystem: "端末に合わせる",
  themeLight: "ライト",
  themeDark: "ダーク",

  heroBadge: "英語・インドネシア語・日本語の翻訳",
  heroTitle: "いつでも落ち着いてクルアーンを読めます。",
  heroDescription:
    "クルアーンを読んで理解するための手助けをします。どこにいても、いつでも聖なる節を探求できるアプリです。",
  heroCtaRead: "📖 読み始める",
  heroCtaAbout: "アプリについて",
  statSurah: "スーラ",
  statAyat: "節",
  statUthmani: "クルアーン本文",
  logoCreditBy: "ロゴ「Quran Kareem」作:",
  features: [
    {
      title: "ウスマーニー・マディーナ、MSI、インドパーク本文",
      description:
        "節は、ウスマーニー版ハフス v20（マディーナ、既定）、LPMQ Isep Misbah フォントのインドネシア標準（MSI）、対応フォントのインドパークで読めます。本文は設定ページで変更できます。",
    },
    {
      title: "英語・インドネシア語・日本語の翻訳",
      description:
        "節の意味を英語（デフォルト）、インドネシア語（Kemenag RI 版を含む）と日本語で提供します。Islamic Content 開発者ポータル（dev.islamiccontent.org）経由のオープン API、QuranEnc から配信され、各スーラのページで言語を選べます。",
    },
    {
      title: "軽量でインストール可能",
      description:
        "スーラのページはサーバーで素早く描画され、エッジにキャッシュされます。アプリは端末にインストールでき、いつでも快適にオフラインで読めます。",
    },
  ],

  listEyebrow: "デジタル・クルアーン",
  listTitle: "スーラ一覧",
  listSubtitle:
    "全114スーラを、クルアーン本文（ウスマーニー・マディーナ、インドネシア標準（MSI）、インドパーク）と英語・インドネシア語・日本語の翻訳から選んで読めます。読みたいスーラを選んでください。",
  versesLabel: (n) => `${n} 節`,
  readSurah: "スーラを読む",

  detailBack: "スーラ一覧に戻る",
  surahNumber: (n) => `スーラ第${n}章`,
  activeTranslation: "現在の翻訳",
  changeTranslationHint: "設定ページから変更できます。",
  notesLabel: "注釈",
  prevSurah: "前のスーラ",
  nextSurah: "次のスーラ",

  aboutEyebrow: "概要",
  aboutTitle: "アプリについて",
  aboutIntro: "このクルアーン・ウェブアプリは、いくつかの目的で作られました:",
  aboutGoalsTitle: "🎯 目的",
  aboutGoal1: "Next.js フレームワークを使った React ウェブサイト作成の学習。",
  aboutGoal2:
    "学習だけでなく、開発者と同じ信仰（イスラム）を持つ人々をはじめ、人々に役立つ製品を作りたいという思いから作られました。",
  aboutTeamTitle: "☕ Lucid Dreamworks Dev",
  aboutTechTitle: "🚀 使用技術",
  aboutFontLine: "節のフォント: QuranEnc のウスマーニー版ハフス v20（KFGQPC）（既定）",
  aboutApiLine: "API: Islamic Content 開発者ポータル経由の QuranEnc サービス（dev.islamiccontent.org）（英語・インドネシア語・日本語の翻訳）",
  aboutLocationLine:
    "位置情報: 都市検索は Open-Meteo Geocoding、GPS の地名は BigDataCloud",
  aboutTextSources:
    "追加のクルアーン本文とフォント：インドネシア標準（MSI）本文と Kemenag/LPMQ の LPMQ Isep Misbah フォント、QUL/Quran.com のインドパーク本文と QuranWBW の IndoPak Nastaleeq フォント。",

  footerTagline:
    "クルアーン本文（ウスマーニー・マディーナ、MSI、インドパーク）と英語・インドネシア語・日本語の翻訳でクルアーンを読めます。",

  settingsTitle: "設定",
  settingsEyebrow: "環境設定",
  settingsPageTitle: "アプリの設定",
  siteLanguage: "アプリの言語",
  fontSize: "フォントサイズ",
  uiFontSizeLabel: "ウェブサイトの文字",
  ayatFontSizeLabel: "クルアーン節の文字（アラビア語）",
  fontSmall: "小",
  fontNormal: "標準",
  fontLarge: "大",
  fontXLarge: "特大",
  fontReset: "100% に戻す",
  settingsSavedNote: "すべての設定はこの端末に自動的に保存されます。",
  quranTextLabel: "クルアーンの本文",
  quranTextUthmani: "ウスマーニー・マディーナ",
  quranTextMsi: "インドネシア標準（MSI）",
  quranTextIndopak: "インドパーク",
  quranTextHint:
    "スーラのページ、ジュズのページ、「今日の一節」に適用されます。各本文には対応するフォントが使われます。",
  tajwidLabel: "タジュウィードの色付け",
  tajwidAlphaBadge: "ALPHA",
  tajwidWarning:
    "タジュウィードの色付け（ALPHA）。この機能はまだアルファ版であり、正確さの確認が必要です。色付けはタスヒーフ（検校）されておらず、間違っている可能性があります。読誦の基準として使わないでください。タスヒーフ済みのムスハフを参照し、教師から直接学んでください。",
  tajwidAcceptWarning: "理解しました。準備ができたら有効にします",
  tajwidToggleOn: "タジュウィードの色付け：オン",
  tajwidToggleOff: "タジュウィードの色付け：オフ",
  tajwidUnavailable: "この本文ではタジュウィードの色付けはまだ利用できません。",
  tajwidLegendTitle: "タジュウィードの色付けの凡例",
  tajwidNotTeacherChecked: "教師による確認はまだありません",
  tajwidReportWrong: "タジュウィードの色の誤りを開発者に報告",
  tajwidReportNote:
    "メールアプリを開き、開発者のメール（novalsofyan.business@gmail.com）へ報告を送ります",
  tajwidLegendHint: "凡例を開く／閉じる",
  tajwidDefinitionLabel: "意味",
  tajwidHowToReadLabel: "読み方",
  tajwidExampleLabel: "例",
  tajwidPanelTitle: "タジュウィードの色の説明",
  tajwidPanelClose: "閉じる",
  tajwidTapHint: "色の付いた文字をタップするとタジュウィードの規則が表示されます。",
  aboutTajwidAttribution:
    "タジュウィード色付けデータ（ALPHA、教師の確認はまだ）：quran-ws/quran-tajweed、CC BY 4.0 ライセンス。",
  translationLanguage: "翻訳の言語",
  installApp: "アプリをインストール",
  needsInternet: "この機能にはインターネット接続が必要です。",
  offlineDataMissing:
    "この本文または翻訳はまだこの端末にダウンロードされていません。インターネットに接続し、設定で先にダウンロードしてください。",
  offlinePacksTitle: "オフライン閲覧",
  offlinePacksDesc:
    "ゲームのリソースをダウンロードするように、パッケージをダウンロードしてインターネットなしでも読み続けられます。パッケージはこの端末にのみ保存され、ダウンロードボタンを押したときだけ取得されます。",
  offlinePackBaseTitle: "基本パッケージ",
  offlinePackGroupOther: "その他",
  offlinePackBaseDesc:
    "すべてのページ、アプリのファイルとフォント、タジュウィードのデータ、アクティブなクルアーン本文、アクティブな翻訳。",
  offlinePackDownloadAll: "すべてダウンロード",
  offlinePackUpdateAll: "すべて更新",
  offlinePackInUse: "使用中",
  offlinePackDownload: "ダウンロード",
  offlinePackUpdate: "更新",
  offlinePackCancel: "キャンセル",
  offlinePackDelete: "削除",
  offlinePackRetry: "もう一度試す",
  offlinePackDownloading: "ダウンロード中…",
  offlinePackInstalled: "ダウンロード済み",
  offlinePackOutdated: "新しいバージョンがあります",
  offlinePackNotDownloaded: "未ダウンロード",
  offlinePackError: "ダウンロードに失敗しました。もう一度お試しください。",
  offlinePackActiveNote:
    "基本パッケージに含まれます（ダウンロード時のアクティブな本文／翻訳）。",
  appUpdateTitle: "新しいバージョンがあります",
  appUpdateReload: "再読み込み",
  dataUpdateTitle: "データの更新があります",
  dataUpdateView: "表示",
  dataUpdateClose: "閉じる",
  metadataDescription:
    "ウスマーニー・マディーナ、MSI、インドパークの本文で、英語・インドネシア語・日本語の翻訳付きクルアーンを読めます — パッケージをダウンロードすればオフラインでも。",

  lastReadTitle: "最後に読んだ箇所",
  lastReadContinue: "続きを読む",
  lastReadSurah: (n) => `クルアーン第${n}章です。`,
  lastReadAyat: (n) => `${n} 節`,
  lastReadBadge: "最後に読んだ箇所",

  verseOfDayTitle: "今日の節",
  verseOfDayRead: "この節を読む",
  searchSurahPlaceholder: "名前や番号でスーラを検索…",
  searchSurahButton: "検索",
  searchNoResults: (q) => `「${q}」に一致するスーラはありません。`,
  clearSearch: "リセット",
  jumpToVerseLabel: "節へ移動",
  tabSurah: "スーラ",
  tabJuz: "ジュズ",
  juzTitle: (n) => `第${n}ジュズ`,
  juzRangeSummary: (from, to) => `${from} – ${to}`,
  juzSurahRange: (from, to) => `${from}–${to} 節`,
  prevJuz: "前のジュズ",
  nextJuz: "次のジュズ",
  juzJumpSurahLabel: "スーラ",
  juzListSubtitle: "クルアーンを30の部分（ジュズ）で読む：アル・ファーティハからアン・ナースまで。",
  jumpToVerseButton: "移動",
  copyVerse: "節をコピー",
  copiedVerse: "コピーしました",
  shareVerse: "節を共有",
  bookmarkVerse: "節をブックマーク",
  unbookmarkVerse: "ブックマークを削除",
  saveLastRead: "最後に読んだ箇所に保存",
  savedLastRead: "最後に読んだ箇所として保存しました",
  bookmarksTitle: "ブックマークした節",
  bookmarksSubtitle: "この端末に保存された節です。",
  bookmarksEmptyTitle: "ブックマークした節はまだありません",
  bookmarksEmptyDesc:
    "好きなスーラを開き、節の下にある「節をブックマーク」ボタンを押すとここに保存されます。ブックマークはこの端末に保存されます。",
  bookmarksStartReading: "読み始める",
  removeBookmark: "ブックマークを削除",
  bookmarksSearchLabel: "ブックマークを検索",
  bookmarksSearchPlaceholder:
    "スーラ名や番号（例：2:255）、または訳文の言葉で検索…",
  bookmarksSortLabel: "グループの順序",
  bookmarksSortByName: "スーラ名 A–Z",
  bookmarksSortByNumber: "スーラ番号 1–114",
  bookmarksNoResults: (q) => `「${q}」に一致するブックマークはありません。`,
  bookmarksGroupCount: (n) => `${n} 節保存済み`,
  correctionToggle: "節・翻訳の修正を提案",
  correctionIntro:
    "このフォームは QuranEnc（第三者）へ送信されます。このアプリの開発者には送られません。節または翻訳の誤り全般にご利用ください。",
  correctionNoteLabel: "節・翻訳の修正メモ",
  correctionNotePlaceholder:
    "節または翻訳の誤りを記入してください（例：記号が欠けている、意味が不正確…）",
  correctionSuggestionLabel: "修正後の本文または翻訳（任意）",
  correctionNameLabel: "名前（任意）",
  correctionEmailLabel: "メール（任意）",
  correctionSubmit: "QuranEnc へ修正を送信",
  correctionSending: "送信中…",
  correctionSuccess: "ありがとうございます — 修正内容は QuranEnc へ送信されました。",
  correctionErrorMissing: "修正メモを入力してください。",
  correctionErrorInvalid: "入力を確認してください（有効なメール、1〜114章）。",
  correctionErrorFailed: "今は送信できません。後でもう一度お試しください。",
  feedbackTitle: "💬 ウェブサイトへのご提案",
  feedbackDesc: "バグを見つけた場合や、アプリ改善のアイデアがある場合は開発者へお送りください。",
  feedbackNameLabel: "お名前（任意）",
  feedbackMessageLabel: "メッセージ",
  feedbackMessagePlaceholder: "ご提案や見つけた問題をお書きください…",
  feedbackSubmit: "メールアプリで送信",
  feedbackNote: "メールアプリで novalsofyan.business@gmail.com を開きます — 送信されるまで何も送られません。",

  backupTitle: "データのバックアップと移行",
  backupDesc:
    "すべてのアプリデータを .ldquran ファイル1つにエクスポートし、別の端末やブラウザでインポートできます — アカウント不要。",
  backupItems: "内容: 設定（言語・テーマ・フォントサイズ・翻訳）、ブックマーク、最後に読んだ箇所、保存した場所。",
  backupExport: ".ldquran をエクスポート",
  backupImport: ".ldquran をインポート",
  backupImportHint: "インポートするとこの端末のデータは置き換えられます。",
  backupExportSuccess: "バックアップファイルをダウンロードしました。",
  backupImportSuccess: "データをインポートしました。",
  backupImportError: "無効な .ldquran ファイルです。正しいバックアップファイルを選んでください。",
  backupImportVersionError:
    "この .ldquran ファイルは新しいバージョンのアプリで作成されたため、まだインポートできません。",
  homeBackupTitle: "設定をバックアップ",
  homeBackupDesc:
    "設定・ブックマーク・最後に読んだ箇所・保存した場所のすべてのデータを、設定ページで .ldquran ファイル1つにエクスポート／インポートできます。",
  homeBackupCta: "設定を開く",
  homeDataSource:
    "データ提供：クルアーン本文は公式出典（KFGQPC/QuranEnc、Kemenag/LPMQ、QUL/Quran.com）、翻訳は Islamic Content ポータル経由のオープン API「QuranEnc」",

  notFoundTitle: "ページが見つかりません",
  notFoundDesc: "お探しのページやスーラは利用できません。",
  notFoundCta: "ホームに戻る",
  offlineTitle: "オフラインです",
  offlineDesc:
    "このページはまだ端末に保存されていません。インターネットに接続するか、以前に開いたスーラを開いてください。開いたことのあるページはオフラインでも読めます。",
  offlineCta: "ホームに戻る",
  errorTitle: "スーラの読み込みに失敗しました",
  errorDesc:
    "サーバーからデータを取得中にエラーが発生しました。しばらくしてからもう一度お試しください。",
  errorRetry: "もう一度試す",
  loading: "スーラ一覧を読み込み中…",
  loadingSurah: "スーラを読み込み中…",

  paginationNav: "ページナビゲーション",
  paginationFirst: "最初のページ",
  paginationPrev: "前のページ",
  paginationNext: "次のページ",
  paginationLast: "最後のページ",

  metadataSurahDescription: (name, verses) =>
    `${name}（${verses}節）— ウスマーニー・マディーナ、MSI、インドパークのクルアーンとお選びの翻訳`,
};

export const dictionaries: Record<Locale, UIStrings> = { en, id, ja };

/** Terjemahan makna default per bahasa antarmuka. */
export const DEFAULT_TRANSLATION_BY_LOCALE: Record<Locale, string> = {
  en: "english_saheeh",
  id: "indonesian_affairs",
  ja: "japanese_saeedsato",
};
