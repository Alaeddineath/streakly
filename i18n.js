/*
 * Streakly translations: English, French, Arabic.
 * Placeholders like {name} are filled in by translate().
 * A key can be an object of plural forms: one, other, and for Arabic also
 * zero, two, few (3 to 10) and many (11 to 99).
 */
(function (root) {
  'use strict';

  var LANGS = [
    // weekStart: 0 Sunday, 1 Monday. Used for the heatmap columns.
    { code: 'en', label: 'English', dir: 'ltr', locale: 'en-GB', weekStart: 1 },
    { code: 'fr', label: 'Français', dir: 'ltr', locale: 'fr-FR', weekStart: 1 },
    { code: 'ar', label: 'العربية', dir: 'rtl', locale: 'ar-DZ', weekStart: 0 }
  ];

  var STRINGS = {
    en: {
      language: 'Language',
      tagline: 'Small habits, every day.',
      addHabitPlaceholder: 'New habit, e.g. Read 10 pages',
      add: 'Add',
      color: 'Colour',
      today: 'Today',
      emptyHabits: 'No habits yet. Add one above and tick it off each day.',
      todayProgress: '{done} of {total} done today',
      allDone: 'All done for today. Nice work!',
      markDone: 'Mark “{name}” done today',
      markUndone: 'Undo “{name}” for today',
      days: { one: '{n} day', other: '{n} days' },
      labelValue: '{label}: {value}',
      streak: 'Streak',
      best: 'Best',
      last7: 'Last 7 days',
      history: 'History',
      less: 'Less',
      more: 'More',
      totalDone: 'Days done',
      rate30: 'Last 30 days',
      since: 'Since {date}',
      rename: 'Rename',
      delete: 'Delete',
      close: 'Close',
      renamePrompt: 'New name for this habit:',
      confirmDelete: 'Delete “{name}” and all its history?',
      dayDone: '{date}: done',
      dayNotDone: '{date}: not done',
      backup: 'Backup',
      exportData: 'Export data',
      importData: 'Import data',
      confirmImport: 'Replace your current habits with the {n} from this file?',
      importOk: { one: 'Imported {n} habit.', other: 'Imported {n} habits.' },
      importBad: 'This file is not a Streakly backup.',
      footer: 'Everything stays in this browser. Nothing is sent anywhere.'
    },
    fr: {
      language: 'Langue',
      tagline: 'De petites habitudes, chaque jour.',
      addHabitPlaceholder: 'Nouvelle habitude, ex. Lire 10 pages',
      add: 'Ajouter',
      color: 'Couleur',
      today: 'Aujourd’hui',
      emptyHabits: 'Aucune habitude pour l’instant. Ajoutez-en une et cochez-la chaque jour.',
      todayProgress: '{done} sur {total} faites aujourd’hui',
      allDone: 'Tout est fait pour aujourd’hui. Bravo !',
      markDone: 'Marquer « {name} » comme fait aujourd’hui',
      markUndone: 'Annuler « {name} » pour aujourd’hui',
      days: { one: '{n} jour', other: '{n} jours' },
      labelValue: '{label} : {value}',
      streak: 'Série',
      best: 'Record',
      last7: '7 derniers jours',
      history: 'Historique',
      less: 'Moins',
      more: 'Plus',
      totalDone: 'Jours faits',
      rate30: '30 derniers jours',
      since: 'Depuis le {date}',
      rename: 'Renommer',
      delete: 'Supprimer',
      close: 'Fermer',
      renamePrompt: 'Nouveau nom pour cette habitude :',
      confirmDelete: 'Supprimer « {name} » et tout son historique ?',
      dayDone: '{date} : fait',
      dayNotDone: '{date} : pas fait',
      backup: 'Sauvegarde',
      exportData: 'Exporter les données',
      importData: 'Importer des données',
      confirmImport: 'Remplacer vos habitudes actuelles par les {n} de ce fichier ?',
      importOk: { one: '{n} habitude importée.', other: '{n} habitudes importées.' },
      importBad: 'Ce fichier n’est pas une sauvegarde Streakly.',
      footer: 'Tout reste dans ce navigateur. Rien n’est envoyé nulle part.'
    },
    ar: {
      language: 'اللغة',
      tagline: 'عادات صغيرة، كل يوم.',
      addHabitPlaceholder: 'عادة جديدة، مثلاً قراءة 10 صفحات',
      add: 'إضافة',
      color: 'اللون',
      today: 'اليوم',
      emptyHabits: 'لا توجد عادات بعد. أضف عادة في الأعلى وأشّر عليها كل يوم.',
      todayProgress: '{done} من {total} أُنجزت اليوم',
      allDone: 'أنجزت كل شيء اليوم. أحسنت!',
      markDone: 'تأشير «{name}» كمنجزة اليوم',
      markUndone: 'إلغاء «{name}» لهذا اليوم',
      days: { zero: '{n} يوم', one: 'يوم واحد', two: 'يومان', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' },
      labelValue: '{label}: {value}',
      streak: 'السلسلة',
      best: 'الأفضل',
      last7: 'آخر 7 أيام',
      history: 'السجل',
      less: 'أقل',
      more: 'أكثر',
      totalDone: 'أيام الإنجاز',
      rate30: 'آخر 30 يومًا',
      since: 'منذ {date}',
      rename: 'إعادة تسمية',
      delete: 'حذف',
      close: 'إغلاق',
      renamePrompt: 'الاسم الجديد لهذه العادة:',
      confirmDelete: 'حذف «{name}» وكل سجلها؟',
      dayDone: '{date}: منجز',
      dayNotDone: '{date}: غير منجز',
      backup: 'نسخة احتياطية',
      exportData: 'تصدير البيانات',
      importData: 'استيراد البيانات',
      confirmImport: 'استبدال عاداتك الحالية بالعادات الموجودة في هذا الملف ({n})؟',
      importOk: { zero: 'لم تُستورد أي عادة.', one: 'استُوردت عادة واحدة.', two: 'استُوردت عادتان.', few: 'استُوردت {n} عادات.', many: 'استُوردت {n} عادة.', other: 'استُوردت {n} عادة.' },
      importBad: 'هذا الملف ليس نسخة احتياطية من Streakly.',
      footer: 'كل شيء يبقى في هذا المتصفح. لا يُرسل أي شيء إلى أي مكان.'
    }
  };

  function langInfo(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }

  /** Plural form name for n in a language. */
  function pluralForm(lang, n) {
    n = Math.abs(n);
    if (lang === 'ar') {
      var m = n % 100;
      if (n === 0) return 'zero';
      if (n === 1) return 'one';
      if (n === 2) return 'two';
      if (m >= 3 && m <= 10) return 'few';
      if (m >= 11 && m <= 99) return 'many';
      return 'other';
    }
    if (lang === 'fr') return n < 2 ? 'one' : 'other';
    return n === 1 ? 'one' : 'other';
  }

  function translate(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var s = table[key] !== undefined ? table[key] : STRINGS.en[key];
    if (s === undefined) return key;
    vars = vars || {};
    if (typeof s === 'object') {
      var form = pluralForm(STRINGS[lang] ? lang : 'en', Number(vars.n) || 0);
      s = s[form] !== undefined ? s[form] : s.other;
    }
    return s.replace(/\{(\w+)\}/g, function (all, name) {
      return vars[name] !== undefined ? String(vars[name]) : all;
    });
  }

  /** First supported language in a browser language list, or English. */
  function detect(list) {
    for (var i = 0; i < (list || []).length; i++) {
      var code = String(list[i]).slice(0, 2).toLowerCase();
      if (STRINGS[code]) return code;
    }
    return 'en';
  }

  var api = { LANGS: LANGS, STRINGS: STRINGS, langInfo: langInfo, pluralForm: pluralForm, translate: translate, detect: detect };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.I18n = api;
})(this);
