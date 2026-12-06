import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

const ru = {
  brand: { name: 'АВАНГАРД', tabTitle: 'Заявки' },
  common: { signIn: 'Войти', signOut: 'Выйти', loading: 'Загрузка', skip: 'К содержимому', retry: 'Повторить' },
  theme: { light: 'Светлая тема', dark: 'Тёмная тема' },
  lang: { select: 'Выбрать язык' },
  status: {
    new: 'Новая',
    in_progress: 'В работе',
    inspection_scheduled: 'Осмотр назначен',
    inspection_completed: 'Осмотр завершён',
    appraisal: 'Оценка',
    report_sent: 'Отчёт отправлен',
    closed: 'Закрыта',
  },
  stage: {
    new: 'Новая',
    in_progress: 'В работе',
    inspection_scheduled: 'Осмотр назн.',
    inspection_completed: 'Осмотр готов',
    appraisal: 'Оценка',
    report_sent: 'Отчёт',
    closed: 'Закрыта',
  },
  object: {
    apartment: 'Квартира',
    house: 'Дом',
    land: 'Земельный участок',
    commercial: 'Коммерческая',
    car: 'Автомобиль',
  },
  signin: { title: 'Вход', lead: 'Подайте заявку на оценку, следите за статусом и скачайте готовый отчёт.', error: 'Не удалось войти. Попробуйте ещё раз.' },
  home: { title: 'Мои заявки', sub: 'Статусы оценки и готовые отчёты по вашим объектам.', newRequest: 'Новая заявка', back: 'К моим заявкам' },
  form: {
    intro: 'Укажите данные объекта и контакты для связи.',
    emailPlaceholder: 'name@example.com',
    errAddressLength: 'Адрес не должен превышать 500 символов.',
    email: 'Email',
    phone: 'Телефон',
    objectType: 'Тип объекта',
    address: 'Адрес',
    addressHint: 'Можно уточнить позже',
    addressPlaceholder: 'Город, улица, дом',
    submit: 'Подать заявку',
    errEmailRequired: 'Укажите email',
    errEmailFormat: 'Неверный формат email',
    errPhoneRequired: 'Укажите телефон',
    errPhoneFormat: 'Неверный формат телефона',
    fail: 'Не удалось отправить заявку. Попробуйте ещё раз.',
    ok: 'Заявка отправлена. Статус доступен в списке заявок.',
  },
  list: {
    label: 'Список заявок',
    filterLabel: 'Статус заявок',
    all: 'Все',
    active: 'Активные',
    closed: 'Закрытые',
    count: 'Показано: {{count}}',
    emptyFilter: 'В этой категории пока нет заявок',
    errLoad: 'Не удалось загрузить заявки. Обновите страницу.',
    emptyTitle: 'Пока нет заявок',
    emptyBody: 'Подайте заявку, чтобы начать оценку объекта.',
  },
  card: {
    timeline: 'Этапы заявки',
    progress: 'Этап {{current}} из {{total}}',
    downloadReport: 'Скачать отчёт',
    reportUnavailable: 'Отчёт недоступен. Попробуйте позже.', noAddress: 'Адрес не указан' },
  layout: { footer: 'ООО «Авангард» · оценка недвижимости', userFallback: 'Клиент' },
};

const en: typeof ru = {
  brand: { name: 'AVANGARD', tabTitle: 'Requests' },
  common: { signIn: 'Sign in', signOut: 'Sign out', loading: 'Loading', skip: 'Skip to content', retry: 'Retry' },
  theme: { light: 'Light theme', dark: 'Dark theme' },
  lang: { select: 'Choose a language' },
  status: {
    new: 'New',
    in_progress: 'In progress',
    inspection_scheduled: 'Inspection scheduled',
    inspection_completed: 'Inspection done',
    appraisal: 'Appraisal',
    report_sent: 'Report sent',
    closed: 'Closed',
  },
  stage: {
    new: 'New',
    in_progress: 'In progress',
    inspection_scheduled: 'Insp. sched.',
    inspection_completed: 'Insp. done',
    appraisal: 'Appraisal',
    report_sent: 'Report',
    closed: 'Closed',
  },
  object: {
    apartment: 'Apartment',
    house: 'House',
    land: 'Land plot',
    commercial: 'Commercial',
    car: 'Vehicle',
  },
  signin: { title: 'Sign in', lead: 'Submit an appraisal request, track its status, and download the completed report.', error: 'Could not sign in. Please try again.' },
  home: { title: 'My requests', sub: 'Appraisal progress and completed reports for your properties.', newRequest: 'New request', back: 'Back to my requests' },
  form: {
    intro: 'Enter the property details and your contact information.',
    emailPlaceholder: 'name@example.com',
    errAddressLength: 'The address must be 500 characters or fewer.',
    email: 'Email',
    phone: 'Phone',
    objectType: 'Object type',
    address: 'Address',
    addressHint: 'Can be specified later',
    addressPlaceholder: 'City, street, building',
    submit: 'Submit request',
    errEmailRequired: 'Enter an email',
    errEmailFormat: 'Invalid email format',
    errPhoneRequired: 'Enter a phone number',
    errPhoneFormat: 'Invalid phone format',
    fail: 'Could not submit the request. Please try again.',
    ok: 'Request submitted. You can track it in your request list.',
  },
  list: {
    label: 'Request list',
    filterLabel: 'Request status',
    all: 'All',
    active: 'Active',
    closed: 'Closed',
    count: 'Showing {{count}}',
    emptyFilter: 'No requests in this category',
    errLoad: 'Could not load requests. Refresh the page.',
    emptyTitle: 'No requests yet',
    emptyBody: 'Submit a request to start a property appraisal.',
  },
  card: {
    timeline: 'Request stages',
    progress: 'Step {{current}} of {{total}}',
    downloadReport: 'Download report',
    reportUnavailable: 'The report is unavailable. Try again later.', noAddress: 'No address' },
  layout: { footer: 'Avangard LLC · property valuation', userFallback: 'Client' },
};

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language.startsWith('en') ? 'en' : 'ru';
  document.title = `${i18n.t('brand.name')} · ${i18n.t('brand.tabTitle')}`;
});

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { ru: { translation: ru }, en: { translation: en } },
    fallbackLng: 'ru',
    supportedLngs: ['ru', 'en'],
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'], lookupLocalStorage: 'appraisal-lang' },
    interpolation: { escapeValue: false },
  });

export { i18n };
export const localeOf = (lng: string) => (lng.startsWith('en') ? 'en-US' : 'ru-RU');
