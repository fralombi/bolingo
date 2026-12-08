import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Text as NativeText, type TextProps } from 'react-native';

export type Language = 'fr' | 'en' | 'ar' | 'pt' | 'es';

export const supportedLanguages: { code: Language; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'pt', label: 'Português' },
  { code: 'es', label: 'Español' },
];

type Translations = Partial<Record<Language, string>>;

const messages: Record<string, Translations> = {
  'Découvrir': { en: 'Discover', ar: 'اكتشف', pt: 'Descobrir', es: 'Descubrir' },
  'Likes': { en: 'Likes', ar: 'الإعجابات', pt: 'Curtidas', es: 'Me gusta' },
  'Messages': { en: 'Messages', ar: 'الرسائل', pt: 'Mensagens', es: 'Mensajes' },
  'Alertes': { en: 'Alerts', ar: 'التنبيهات', pt: 'Alertas', es: 'Avisos' },
  'Notifications': { en: 'Notifications', ar: 'الإشعارات', pt: 'Notificações', es: 'Notificaciones' },
  'TES ACTUALITÉS': { en: 'YOUR UPDATES', ar: 'تحديثاتك', pt: 'SUAS ATUALIZAÇÕES', es: 'TUS NOVEDADES' },
  'Likes, nouveaux matchs, messages et propositions.': {
    en: 'Likes, new matches, messages, and activity proposals.',
    ar: 'الإعجابات والمباريات الجديدة والرسائل واقتراحات الأنشطة.',
    pt: 'Curtidas, novos matches, mensagens e propostas de atividades.',
    es: 'Me gusta, nuevos matches, mensajes y propuestas de actividades.',
  },
  'Aucune notification': { en: 'No notifications', ar: 'لا توجد إشعارات', pt: 'Nenhuma notificação', es: 'No hay notificaciones' },
  'Tes nouveaux likes, matchs et messages apparaîtront ici.': {
    en: 'Your new likes, matches, and messages will appear here.',
    ar: 'ستظهر إعجاباتك ومبارياتك ورسائلك الجديدة هنا.',
    pt: 'Suas novas curtidas, matches e mensagens aparecerão aqui.',
    es: 'Aquí aparecerán tus nuevos «me gusta», matches y mensajes.',
  },
  'Likes envoyés': { en: 'Likes sent', ar: 'الإعجابات المرسلة', pt: 'Curtidas enviadas', es: 'Me gusta enviados' },
  'Genre des profils que je souhaite rencontrer': {
    en: 'Gender of the profiles I want to meet',
    ar: 'جنس الأشخاص الذين أرغب في التعرف عليهم',
    pt: 'Gênero dos perfis que quero conhecer',
    es: 'Género de los perfiles que quiero conocer',
  },
  'Zone de recherche': { en: 'Search area', ar: 'نطاق البحث', pt: 'Área de busca', es: 'Zona de búsqueda' },
  'Distance': { en: 'Distance', ar: 'المسافة', pt: 'Distância', es: 'Distancia' },
  'Un pays': { en: 'One country', ar: 'بلد واحد', pt: 'Um país', es: 'Un país' },
  'Tous les pays': { en: 'All countries', ar: 'كل البلدان', pt: 'Todos os países', es: 'Todos los países' },
  'Profil': { en: 'Profile', ar: 'الملف الشخصي', pt: 'Perfil', es: 'Perfil' },
  'Profil démo': { en: 'Demo profile', ar: 'ملف تجريبي', pt: 'Perfil de demonstração', es: 'Perfil de demostración' },
  'Profil de démonstration — ces informations sont fictives.': {
    en: 'Demo profile — this information is fictional.',
    ar: 'ملف تجريبي — هذه المعلومات خيالية.',
    pt: 'Perfil de demonstração — estas informações são fictícias.',
    es: 'Perfil de demostración: esta información es ficticia.',
  },
  'LA RENCONTRE, TOUT SIMPLEMENT': { en: 'MEETING, MADE SIMPLE', ar: 'التعارف ببساطة', pt: 'CONHECER ALGUÉM, SIMPLESMENTE', es: 'CONOCER A ALGUIEN, SIN COMPLICACIONES' },
  'Fais de belles rencontres.': { en: 'Make meaningful connections.', ar: 'ابدأ تعارفًا جميلًا.', pt: 'Faça boas conexões.', es: 'Conoce a personas increíbles.' },
  'Profils proches d’abord · rayon actuel : {radius} km': {
    en: 'Closest profiles first · current radius: {radius} km',
    ar: 'الملفات الأقرب أولًا · النطاق الحالي: {radius} كم',
    pt: 'Perfis mais próximos primeiro · raio atual: {radius} km',
    es: 'Primero los perfiles cercanos · radio actual: {radius} km',
  },
  'Likes disponibles : {remaining}/{limit}': {
    en: 'Likes available: {remaining}/{limit}',
    ar: 'الإعجابات المتاحة: {remaining}/{limit}',
    pt: 'Curtidas disponíveis: {remaining}/{limit}',
    es: 'Me gusta disponibles: {remaining}/{limit}',
  },
  'Renouvellement 24 h après ton dernier like.': {
    en: 'They renew 24 hours after your last like.',
    ar: 'تتجدد بعد 24 ساعة من آخر إعجاب.',
    pt: 'Renovam 24 horas após sua última curtida.',
    es: 'Se renuevan 24 horas después de tu último «me gusta».',
  },
  'Tes likes sont renouvelés.': { en: 'Your likes have renewed.', ar: 'تم تجديد إعجاباتك.', pt: 'Suas curtidas foram renovadas.', es: 'Tus «me gusta» se han renovado.' },
  'Renouvellement dans {countdown} après ton dernier like.': {
    en: 'Renewal in {countdown}.',
    ar: 'التجديد خلال {countdown}.',
    pt: 'Renovação em {countdown}.',
    es: 'Se renuevan en {countdown}.',
  },
  'Voir le profil complet': { en: 'View full profile', ar: 'عرض الملف الكامل', pt: 'Ver perfil completo', es: 'Ver perfil completo' },
  'Voir le profil complet de {name}': { en: 'View {name}’s full profile', ar: 'عرض الملف الكامل لـ{name}', pt: 'Ver o perfil completo de {name}', es: 'Ver el perfil completo de {name}' },
  'Ouvrir le profil de {name}': { en: 'Open {name}’s profile', ar: 'فتح ملف {name}', pt: 'Abrir o perfil de {name}', es: 'Abrir el perfil de {name}' },
  'À 3 km': { en: '3 km away', ar: 'على بُعد 3 كم', pt: 'A 3 km', es: 'A 3 km' },
  'À 5 km': { en: '5 km away', ar: 'على بُعد 5 كم', pt: 'A 5 km', es: 'A 5 km' },
  'À 8 km': { en: '8 km away', ar: 'على بُعد 8 كم', pt: 'A 8 km', es: 'A 8 km' },
  'Passer': { en: 'Pass', ar: 'تخطَّ', pt: 'Passar', es: 'Pasar' },
  'Passer {name}': { en: 'Pass on {name}', ar: 'تخطَّ {name}', pt: 'Passar {name}', es: 'Pasar a {name}' },
  'Profil suivant': { en: 'Next profile', ar: 'الملف التالي', pt: 'Próximo perfil', es: 'Siguiente perfil' },
  'Super like': { en: 'Super like', ar: 'إعجاب مميز', pt: 'Supercurtida', es: 'Superlike' },
  'Super like pour {name}': { en: 'Super like {name}', ar: 'إعجاب مميز لـ{name}', pt: 'Supercurtida para {name}', es: 'Superlike para {name}' },
  'J’aime': { en: 'Like', ar: 'أعجبني', pt: 'Curtir', es: 'Me gusta' },
  'J’aime {name}': { en: 'Like {name}', ar: 'أعجبني {name}', pt: 'Curtir {name}', es: 'Me gusta {name}' },
  'J’aime {name}  ♡': { en: 'Like {name}  ♡', ar: 'أعجبني {name}  ♡', pt: 'Curtir {name}  ♡', es: 'Me gusta {name}  ♡' },
  'Une rencontre commence toujours par le respect.': {
    en: 'Every connection begins with respect.',
    ar: 'كل تعارف يبدأ بالاحترام.',
    pt: 'Todo encontro começa com respeito.',
    es: 'Todo encuentro comienza con respeto.',
  },
  '‹  Retour aux profils': { en: '‹  Back to profiles', ar: '‹  العودة إلى الملفات', pt: '‹  Voltar aos perfis', es: '‹  Volver a los perfiles' },
  '‹  Retour à mon espace': { en: '‹  Back to my space', ar: '‹  العودة إلى مساحتي', pt: '‹  Voltar ao meu espaço', es: '‹  Volver a mi espacio' },
  'Mon profil': { en: 'My profile', ar: 'ملفي الشخصي', pt: 'Meu perfil', es: 'Mi perfil' },
  'À propos de moi': { en: 'About me', ar: 'نبذة عني', pt: 'Sobre mim', es: 'Sobre mí' },
  'À propos de {name}': { en: 'About {name}', ar: 'نبذة عن {name}', pt: 'Sobre {name}', es: 'Sobre {name}' },
  'Mes centres d’intérêt': { en: 'My interests', ar: 'اهتماماتي', pt: 'Meus interesses', es: 'Mis intereses' },
  'Ses centres d’intérêt': { en: 'Their interests', ar: 'اهتمامات هذا الملف', pt: 'Interesses desta pessoa', es: 'Sus intereses' },
  'Quelques détails': { en: 'A few details', ar: 'بعض التفاصيل', pt: 'Alguns detalhes', es: 'Algunos detalles' },
  'Métier': { en: 'Occupation', ar: 'المهنة', pt: 'Profissão', es: 'Profesión' },
  'Études': { en: 'Education', ar: 'الدراسة', pt: 'Estudos', es: 'Estudios' },
  'Taille': { en: 'Height', ar: 'الطول', pt: 'Altura', es: 'Estatura' },
  'Langues': { en: 'Languages', ar: 'اللغات', pt: 'Idiomas', es: 'Idiomas' },
  'Ce que je recherche': { en: 'What I’m looking for', ar: 'ما أبحث عنه', pt: 'O que procuro', es: 'Lo que busco' },
  'Ce qu’elle recherche': { en: 'What they’re looking for', ar: 'ما يبحث عنه هذا الملف', pt: 'O que esta pessoa procura', es: 'Lo que busca' },
  'Mon quotidien': { en: 'My lifestyle', ar: 'أسلوب حياتي', pt: 'Meu estilo de vida', es: 'Mi estilo de vida' },
  'Son quotidien': { en: 'Their lifestyle', ar: 'أسلوب حياة هذا الملف', pt: 'Estilo de vida desta pessoa', es: 'Su estilo de vida' },
  'Mes idées de rencontre': { en: 'My date ideas', ar: 'أفكار للقاء', pt: 'Minhas ideias de encontro', es: 'Mis ideas para una cita' },
  'Ses idées de rencontre': { en: 'Their date ideas', ar: 'أفكار هذا الملف للقاء', pt: 'Ideias de encontro desta pessoa', es: 'Sus ideas para una cita' },
  'Bloquer': { en: 'Block', ar: 'حظر', pt: 'Bloquear', es: 'Bloquear' },
  'Signaler': { en: 'Report', ar: 'إبلاغ', pt: 'Denunciar', es: 'Denunciar' },
  'Tu ne te sens pas à l’aise ?': { en: 'Feeling uncomfortable?', ar: 'هل تشعر بعدم الارتياح؟', pt: 'Não está se sentindo à vontade?', es: '¿Te sientes incómodo/a?' },
  'Tu peux masquer ce profil ou le signaler.': { en: 'You can hide or report this profile.', ar: 'يمكنك إخفاء هذا الملف أو الإبلاغ عنه.', pt: 'Você pode ocultar ou denunciar este perfil.', es: 'Puedes ocultar o denunciar este perfil.' },
  '‹  Retour au profil': { en: '‹  Back to profile', ar: '‹  العودة إلى الملف', pt: '‹  Voltar ao perfil', es: '‹  Volver al perfil' },
  'SÉCURITÉ': { en: 'SAFETY', ar: 'السلامة', pt: 'SEGURANÇA', es: 'SEGURIDAD' },
  'Signaler {name}': { en: 'Report {name}', ar: 'الإبلاغ عن {name}', pt: 'Denunciar {name}', es: 'Denunciar a {name}' },
  'Bloquer {name} ?': { en: 'Block {name}?', ar: 'حظر {name}؟', pt: 'Bloquear {name}?', es: '¿Bloquear a {name}?' },
  'Choisis le motif qui décrit le mieux la situation.': { en: 'Choose the reason that best describes the situation.', ar: 'اختر السبب الذي يصف الموقف بشكل أفضل.', pt: 'Escolha o motivo que melhor descreve a situação.', es: 'Elige el motivo que mejor describe la situación.' },
  'Ce profil sera retiré de ta découverte dans cette démonstration.': { en: 'This profile will be removed from discovery in this demo.', ar: 'سيُزال هذا الملف من الاستكشاف في هذه النسخة التجريبية.', pt: 'Este perfil será removido da descoberta nesta demonstração.', es: 'Este perfil se quitará de Descubrir en esta demostración.' },
  'Faux profil ou usurpation': { en: 'Fake profile or impersonation', ar: 'ملف مزيف أو انتحال شخصية', pt: 'Perfil falso ou usurpação de identidade', es: 'Perfil falso o suplantación de identidad' },
  'Comportement inapproprié': { en: 'Inappropriate behavior', ar: 'سلوك غير لائق', pt: 'Comportamento inadequado', es: 'Comportamiento inapropiado' },
  'Photo ou contenu inapproprié': { en: 'Inappropriate photo or content', ar: 'صورة أو محتوى غير لائق', pt: 'Foto ou conteúdo inadequado', es: 'Foto o contenido inapropiado' },
  'Autre motif': { en: 'Other reason', ar: 'سبب آخر', pt: 'Outro motivo', es: 'Otro motivo' },
  'Tu as déjà signalé ce profil dans cette démonstration.': { en: 'You have already reported this profile in this demo.', ar: 'لقد أبلغت عن هذا الملف بالفعل في هذه النسخة التجريبية.', pt: 'Você já denunciou este perfil nesta demonstração.', es: 'Ya has denunciado este perfil en esta demostración.' },
  'Les signalements ne sont pas transmis ni examinés par une équipe dans cette démo.': { en: 'Reports are not sent to or reviewed by a team in this demo.', ar: 'لا تُرسل البلاغات إلى فريق ولا يراجعها أحد في هذه النسخة التجريبية.', pt: 'As denúncias não são enviadas nem analisadas por uma equipe nesta demonstração.', es: 'En esta demostración, los avisos no se envían ni son revisados por un equipo.' },
  '{name} ne pourra plus apparaître dans ta découverte sur cet appareil pendant cette session de démonstration.': { en: '{name} will no longer appear in discovery on this device during this demo session.', ar: 'لن يظهر {name} مجددًا في الاستكشاف على هذا الجهاز خلال هذه الجلسة التجريبية.', pt: '{name} não aparecerá mais na descoberta neste aparelho durante esta sessão de demonstração.', es: '{name} dejará de aparecer en Descubrir en este dispositivo durante esta sesión de demostración.' },
  'Confirmer le blocage': { en: 'Confirm block', ar: 'تأكيد الحظر', pt: 'Confirmar bloqueio', es: 'Confirmar bloqueo' },
  'Annuler': { en: 'Cancel', ar: 'إلغاء', pt: 'Cancelar', es: 'Cancelar' },
  'Le blocage ne sera pas conservé après fermeture et ne s’applique pas à d’autres comptes.': { en: 'The block will not be kept after closing the app and does not apply to other accounts.', ar: 'لن يبقى الحظر بعد إغلاق التطبيق ولا ينطبق على حسابات أخرى.', pt: 'O bloqueio não será mantido após fechar o app e não se aplica a outras contas.', es: 'El bloqueo no se conservará al cerrar la app ni se aplicará a otras cuentas.' },
  'Les champs affichés sont des exemples à personnaliser. Aucune information personnelle n’est enregistrée.': { en: 'These are sample fields to customize. No personal information is saved.', ar: 'هذه حقول نموذجية قابلة للتخصيص. لا تُحفظ أي معلومات شخصية.', pt: 'Estes são campos de exemplo para personalizar. Nenhuma informação pessoal é salva.', es: 'Estos campos son ejemplos para personalizar. No se guarda información personal.' },
  'Ton profil est visible uniquement dans cette session de démonstration et n’est pas enregistré sur un compte.': { en: 'Your profile is visible only in this demo session and is not saved to an account.', ar: 'يظهر ملفك في هذه الجلسة التجريبية فقط ولا يُحفظ في حساب.', pt: 'Seu perfil fica visível apenas nesta sessão de demonstração e não é salvo em uma conta.', es: 'Tu perfil solo es visible durante esta sesión de demostración y no se guarda en una cuenta.' },
  '‹  Retour aux messages': { en: '‹  Back to messages', ar: '‹  العودة إلى الرسائل', pt: '‹  Voltar às mensagens', es: '‹  Volver a mensajes' },
  'MATCH DE DÉMONSTRATION': { en: 'DEMO MATCH', ar: 'تطابق تجريبي', pt: 'MATCH DE DEMONSTRAÇÃO', es: 'MATCH DE DEMOSTRACIÓN' },
  'Une première sortie avec {name}': { en: 'A first date with {name}', ar: 'لقاء أول مع {name}', pt: 'Um primeiro encontro com {name}', es: 'Una primera cita con {name}' },
  'Choisis plusieurs activités ou créneaux préremplis par {name}.': { en: 'Choose several activities or time slots suggested by {name}.', ar: 'اختر عدة أنشطة أو أوقات اقترحها {name}.', pt: 'Escolha várias atividades ou horários sugeridos por {name}.', es: 'Elige varias actividades u horarios propuestos por {name}.' },
  'Choisis un créneau proposé par {name}. Avec Plus, tu pourras en sélectionner plusieurs.': { en: 'Choose a time slot suggested by {name}. With Plus, you can choose several.', ar: 'اختر وقتًا اقترحه {name}. مع Plus يمكنك اختيار عدة أوقات.', pt: 'Escolha um horário sugerido por {name}. Com Plus, você pode escolher vários.', es: 'Elige un horario propuesto por {name}. Con Plus podrás elegir varios.' },
  'ACTIVITÉS ET CRÉNEAUX PROPOSÉS PAR {name}': { en: 'ACTIVITIES AND TIMES SUGGESTED BY {name}', ar: 'الأنشطة والأوقات التي اقترحها {name}', pt: 'ATIVIDADES E HORÁRIOS SUGERIDOS POR {name}', es: 'ACTIVIDADES Y HORARIOS PROPUESTOS POR {name}' },
  '{count} créneau(x) sélectionné(s). {name} pourra répondre à tes propositions.': { en: '{count} time slot(s) selected. {name} can respond to your suggestions.', ar: 'تم اختيار {count} من الأوقات. يمكن لـ{name} الرد على اقتراحاتك.', pt: '{count} horário(s) selecionado(s). {name} poderá responder às suas sugestões.', es: '{count} horario(s) seleccionado(s). {name} podrá responder a tus propuestas.' },
  'Choisis un seul créneau. {name} devra ensuite accepter ta proposition.': { en: 'Choose one time slot. {name} will then need to accept your suggestion.', ar: 'اختر وقتًا واحدًا. على {name} قبول اقتراحك بعد ذلك.', pt: 'Escolha um horário. Depois, {name} precisará aceitar sua sugestão.', es: 'Elige un horario. Después, {name} tendrá que aceptar tu propuesta.' },
  'Découvrir Plus pour proposer plusieurs créneaux': { en: 'Discover Plus to suggest several time slots', ar: 'اكتشف Plus لاقتراح عدة أوقات', pt: 'Conheça o Plus para sugerir vários horários', es: 'Descubre Plus para proponer varios horarios' },
  '✦  Découvrir Plus pour proposer plusieurs créneaux': { en: '✦  Discover Plus to suggest several time slots', ar: '✦  اكتشف Plus لاقتراح عدة أوقات', pt: '✦  Conheça o Plus para sugerir vários horários', es: '✦  Descubre Plus para proponer varios horarios' },
  'Envoyer {count} proposition(s)': { en: 'Send {count} suggestion(s)', ar: 'إرسال {count} من الاقتراحات', pt: 'Enviar {count} sugestão(ões)', es: 'Enviar {count} propuesta(s)' },
  'Envoyer ma proposition': { en: 'Send my suggestion', ar: 'إرسال اقتراحي', pt: 'Enviar minha sugestão', es: 'Enviar mi propuesta' },
  'Démo uniquement : aucune proposition n’est réellement envoyée.': { en: 'Demo only: no suggestion is actually sent.', ar: 'نسخة تجريبية فقط: لا يُرسل أي اقتراح فعليًا.', pt: 'Apenas demonstração: nenhuma sugestão é enviada de verdade.', es: 'Solo demostración: no se envía ninguna propuesta real.' },
  '‹  Modifier ma proposition': { en: '‹  Edit my suggestion', ar: '‹  تعديل اقتراحي', pt: '‹  Editar minha sugestão', es: '‹  Editar mi propuesta' },
  'FILE D’ATTENTE · DÉMO': { en: 'WAITLIST · DEMO', ar: 'قائمة الانتظار · تجريبي', pt: 'LISTA DE ESPERA · DEMO', es: 'LISTA DE ESPERA · DEMO' },
  'Ta proposition pour {name}': { en: 'Your suggestion for {name}', ar: 'اقتراحك لـ{name}', pt: 'Sua sugestão para {name}', es: 'Tu propuesta para {name}' },
  '{count} créneau(x) proposé(s)': { en: '{count} time slot(s) suggested', ar: 'الأوقات المقترحة: {count}', pt: '{count} horário(s) sugerido(s)', es: '{count} horario(s) propuesto(s)' },
  '{activity} · {day} à {time}': { en: '{activity} · {day} at {time}', ar: '{activity} · {day} الساعة {time}', pt: '{activity} · {day} às {time}', es: '{activity} · {day} a las {time}' },
  'POSITION DANS LA FILE DE {name}': { en: 'YOUR PLACE IN {name}’S WAITLIST', ar: 'موقعك في قائمة انتظار {name}', pt: 'SUA POSIÇÃO NA FILA DE {name}', es: 'TU POSICIÓN EN LA LISTA DE {name}' },
  'Ta proposition est en tête de cette file de démonstration.': { en: 'Your suggestion is first in this demo waitlist.', ar: 'اقتراحك في مقدمة قائمة الانتظار التجريبية.', pt: 'Sua sugestão está no início desta fila de demonstração.', es: 'Tu propuesta está al principio de esta lista de demostración.' },
  'Avec Plus, tu peux remonter ta proposition dans la file.': { en: 'With Plus, you can move your suggestion up the waitlist.', ar: 'مع Plus يمكنك تقديم اقتراحك في قائمة الانتظار.', pt: 'Com Plus, você pode avançar sua sugestão na fila.', es: 'Con Plus puedes subir puestos en la lista.' },
  'Les membres Plus peuvent remonter leurs propositions dans la file.': { en: 'Plus members can move their suggestions up the waitlist.', ar: 'يمكن لأعضاء Plus تقديم اقتراحاتهم في قائمة الانتظار.', pt: 'Membros Plus podem avançar suas sugestões na fila.', es: 'Los miembros Plus pueden subir sus propuestas en la lista.' },
  '{name} doit encore accepter une proposition. La priorité ne garantit pas une réponse.': { en: '{name} still needs to accept a suggestion. Priority does not guarantee a reply.', ar: 'لا يزال على {name} قبول اقتراح. الأولوية لا تضمن الرد.', pt: '{name} ainda precisa aceitar uma sugestão. A prioridade não garante resposta.', es: '{name} aún debe aceptar una propuesta. La prioridad no garantiza una respuesta.' },
  'Remonter d’une place avec Plus': { en: 'Move up one place with Plus', ar: 'التقدم مركزًا واحدًا مع Plus', pt: 'Avançar uma posição com Plus', es: 'Subir un puesto con Plus' },
  'Priorité Plus · simulation': { en: 'Plus priority · simulation', ar: 'أولوية Plus · محاكاة', pt: 'Prioridade Plus · simulação', es: 'Prioridad Plus · simulación' },
  'Tu es en tête de la file dans cette démonstration.': { en: 'You are first in this demo waitlist.', ar: 'أنت في مقدمة قائمة الانتظار التجريبية.', pt: 'Você está no início da fila nesta demonstração.', es: 'Estás al principio de la lista en esta demostración.' },
  'Découvrir Plus pour remonter dans la file': { en: 'Discover Plus to move up the waitlist', ar: 'اكتشف Plus للتقدم في قائمة الانتظار', pt: 'Conheça o Plus para avançar na fila', es: 'Descubre Plus para subir en la lista' },
  'Retour aux messages': { en: 'Back to messages', ar: 'العودة إلى الرسائل', pt: 'Voltar às mensagens', es: 'Volver a mensajes' },
  'Position et file d’attente fictives. Aucun abonnement ni paiement n’est activé.': { en: 'The position and waitlist are fictional. No subscription or payment is active.', ar: 'الموقع وقائمة الانتظار خياليان. لا يوجد اشتراك أو دفع مفعّل.', pt: 'A posição e a fila são fictícias. Nenhuma assinatura ou pagamento está ativo.', es: 'La posición y la lista son ficticias. No hay suscripción ni pago activo.' },
  'Tu as aimé tous les profils disponibles': { en: 'You’ve liked every available profile', ar: 'أعجبتك جميع الملفات المتاحة', pt: 'Você curtiu todos os perfis disponíveis', es: 'Te gustan todos los perfiles disponibles' },
  'De nouveaux profils apparaîtront ici lorsqu’ils seront ajoutés à Bolingo.': { en: 'New profiles will appear here when they are added to Bolingo.', ar: 'ستظهر ملفات جديدة هنا عند إضافتها إلى Bolingo.', pt: 'Novos perfis aparecerão aqui quando forem adicionados ao Bolingo.', es: 'Aquí aparecerán nuevos perfiles cuando se añadan a Bolingo.' },
  'Les profils aimés ne reviennent pas dans cette maquette.': { en: 'Liked profiles do not return in this prototype.', ar: 'لا تعود الملفات التي أعجبتك في هذه النسخة التجريبية.', pt: 'Os perfis curtidos não voltam nesta maquete.', es: 'Los perfiles que te gustan no vuelven en esta maqueta.' },
  'ÇA COMMENCE BIEN': { en: 'A GOOD START', ar: 'بداية جميلة', pt: 'UM BOM COMEÇO', es: 'UN BUEN COMIENZO' },
  'Tes admirateurs': { en: 'People who like you', ar: 'المعجبون بك', pt: 'Quem curtiu você', es: 'Personas a las que les gustas' },
  'Quelqu’un a déjà remarqué ton profil.': { en: 'Someone has already noticed your profile.', ar: 'لقد لاحظ أحدهم ملفك بالفعل.', pt: 'Alguém já notou seu perfil.', es: 'Alguien ya se ha fijado en tu perfil.' },
  '12 personnes aiment ton profil': { en: '12 people like your profile', ar: '12 شخصًا أعجبهم ملفك', pt: '12 pessoas curtiram seu perfil', es: 'A 12 personas les gusta tu perfil' },
  'Découvre qui s’intéresse à toi et fais le premier pas.': { en: 'See who is interested and make the first move.', ar: 'اكتشف من يهتم بك وخذ الخطوة الأولى.', pt: 'Descubra quem se interessa por você e tome a iniciativa.', es: 'Descubre quién se interesa por ti y da el primer paso.' },
  'Voir mes likes avec Plus': { en: 'See my likes with Plus', ar: 'عرض إعجاباتي مع Plus', pt: 'Ver minhas curtidas com Plus', es: 'Ver mis «me gusta» con Plus' },
  'Aperçu de démonstration — aucun like réel pour le moment.': { en: 'Demo preview — there are no real likes yet.', ar: 'معاينة تجريبية — لا توجد إعجابات حقيقية بعد.', pt: 'Prévia de demonstração — ainda não há curtidas reais.', es: 'Vista previa: todavía no hay «me gusta» reales.' },
  'À TOI DE JOUER': { en: 'YOUR TURN', ar: 'دورك الآن', pt: 'SUA VEZ', es: 'TE TOCA' },
  'Après un match, proposez une première activité.': { en: 'After a match, suggest a first activity.', ar: 'بعد التطابق، اقترح نشاطًا أولًا.', pt: 'Depois de um match, sugira uma primeira atividade.', es: 'Después de un match, propón una primera actividad.' },
  'PARCOURS INTERACTIF · DÉMO': { en: 'INTERACTIVE DEMO · TEST', ar: 'تجربة تفاعلية · تجريبي', pt: 'PERCURSO INTERATIVO · DEMO', es: 'RECORRIDO INTERACTIVO · DEMO' },
  'Un match avec Aïcha': { en: 'A match with Aïcha', ar: 'تطابق مع عائشة', pt: 'Um match com Aïcha', es: 'Un match con Aïcha' },
  'Choisis une activité qu’elle a proposée, puis un jour et une heure.': { en: 'Choose an activity she suggested, then a day and time.', ar: 'اختر نشاطًا اقترحته، ثم يومًا ووقتًا.', pt: 'Escolha uma atividade sugerida por ela, depois um dia e horário.', es: 'Elige una actividad que propuso y luego un día y una hora.' },
  'Tester le parcours après match': { en: 'Try the post-match flow', ar: 'جرّب خطوات ما بعد التطابق', pt: 'Testar o fluxo após o match', es: 'Probar el flujo después del match' },
  'Tes conversations t’attendent': { en: 'Your conversations are waiting', ar: 'محادثاتك بانتظارك', pt: 'Suas conversas estão esperando', es: 'Tus conversaciones te esperan' },
  'Les conversations et matchs réels apparaîtront ici quand les comptes seront activés.': { en: 'Real conversations and matches will appear here when accounts are enabled.', ar: 'ستظهر المحادثات والتطابقات الحقيقية هنا عند تفعيل الحسابات.', pt: 'Conversas e matches reais aparecerão aqui quando as contas forem ativadas.', es: 'Aquí aparecerán conversaciones y matches reales cuando se activen las cuentas.' },
  'TON ESPACE': { en: 'YOUR SPACE', ar: 'مساحتك', pt: 'SEU ESPAÇO', es: 'TU ESPACIO' },
  'Un profil sincère, c’est le début d’une belle rencontre.': { en: 'An honest profile is the start of a meaningful connection.', ar: 'الملف الصادق بداية تعارف جميل.', pt: 'Um perfil sincero é o começo de um bom encontro.', es: 'Un perfil sincero es el comienzo de un buen encuentro.' },
  'Mon profil à compléter': { en: 'Complete my profile', ar: 'أكمل ملفي الشخصي', pt: 'Completar meu perfil', es: 'Completar mi perfil' },
  'Ajoute ta ville pour compléter ton profil.': { en: 'Add your city to complete your profile.', ar: 'أضف مدينتك لإكمال ملفك.', pt: 'Adicione sua cidade para completar seu perfil.', es: 'Añade tu ciudad para completar tu perfil.' },
  '{percent}% complété · temporaire': { en: '{percent}% complete · temporary', ar: 'اكتمل {percent}% · مؤقت', pt: '{percent}% concluído · temporário', es: '{percent}% completado · temporal' },
  'Voir mon profil complet': { en: 'View my full profile', ar: 'عرض ملفي الكامل', pt: 'Ver meu perfil completo', es: 'Ver mi perfil completo' },
  'Mes informations': { en: 'My details', ar: 'معلوماتي', pt: 'Minhas informações', es: 'Mis datos' },
  'Prénom': { en: 'First name', ar: 'الاسم الأول', pt: 'Nome', es: 'Nombre' },
  'Âge (18 à 120 ans)': { en: 'Age (18 to 120)', ar: 'العمر (من 18 إلى 120)', pt: 'Idade (18 a 120)', es: 'Edad (18 a 120)' },
  'L’âge affiché doit être un nombre compris entre 18 et 120 ans.': { en: 'The displayed age must be a number from 18 to 120.', ar: 'يجب أن يكون العمر المعروض رقمًا بين 18 و120.', pt: 'A idade exibida deve ser um número entre 18 e 120.', es: 'La edad mostrada debe ser un número entre 18 y 120.' },
  'Ville': { en: 'City', ar: 'المدينة', pt: 'Cidade', es: 'Ciudad' },
  'Centres d’intérêt': { en: 'Interests', ar: 'الاهتمامات', pt: 'Interesses', es: 'Intereses' },
  'Quelques mots pour te présenter': { en: 'A few words about yourself', ar: 'اكتب نبذة قصيرة عن نفسك', pt: 'Algumas palavras sobre você', es: 'Cuéntanos un poco sobre ti' },
  'Facultatif': { en: 'Optional', ar: 'اختياري', pt: 'Opcional', es: 'Opcional' },
  'Une relation sincère, par exemple': { en: 'For example, an honest relationship', ar: 'مثال: علاقة صادقة', pt: 'Por exemplo, uma relação sincera', es: 'Por ejemplo, una relación sincera' },
  'Sépare les centres d’intérêt, langues et habitudes par des virgules. Ces données ne sont pas encore enregistrées sur un compte.': { en: 'Separate interests, languages, and lifestyle details with commas. This information is not saved to an account yet.', ar: 'افصل بين الاهتمامات واللغات والعادات بفواصل. لم تُحفظ هذه البيانات في حساب بعد.', pt: 'Separe interesses, idiomas e hábitos com vírgulas. Esses dados ainda não são salvos em uma conta.', es: 'Separa los intereses, idiomas y hábitos con comas. Estos datos todavía no se guardan en una cuenta.' },
  'Mes photos': { en: 'My photos', ar: 'صوري', pt: 'Minhas fotos', es: 'Mis fotos' },
  '{count}/{limit} · Choisis ta photo principale.': { en: '{count}/{limit} · Choose your main photo.', ar: '{count}/{limit} · اختر صورتك الرئيسية.', pt: '{count}/{limit} · Escolha sua foto principal.', es: '{count}/{limit} · Elige tu foto principal.' },
  '+ Ajouter': { en: '+ Add', ar: '+ إضافة', pt: '+ Adicionar', es: '+ Añadir' },
  'Photo principale du profil': { en: 'Main profile photo', ar: 'الصورة الرئيسية للملف', pt: 'Foto principal do perfil', es: 'Foto principal del perfil' },
  'Définir la photo {number} comme principale': { en: 'Set photo {number} as main photo', ar: 'تعيين الصورة {number} كرئيسية', pt: 'Definir a foto {number} como principal', es: 'Establecer la foto {number} como principal' },
  'Retirer la photo {number}': { en: 'Remove photo {number}', ar: 'إزالة الصورة {number}', pt: 'Remover foto {number}', es: 'Quitar foto {number}' },
  'Principale': { en: 'Main', ar: 'رئيسية', pt: 'Principal', es: 'Principal' },
  'Choisir': { en: 'Choose', ar: 'اختيار', pt: 'Escolher', es: 'Elegir' },
  'Retirer': { en: 'Remove', ar: 'إزالة', pt: 'Remover', es: 'Quitar' },
  'Ajoute des photos depuis ta galerie pour personnaliser ton profil.': { en: 'Add photos from your library to personalize your profile.', ar: 'أضف صورًا من مكتبتك لتخصيص ملفك.', pt: 'Adicione fotos da sua galeria para personalizar seu perfil.', es: 'Añade fotos de tu galería para personalizar tu perfil.' },
  'Les photos restent temporairement sur cet appareil. Elles ne sont pas envoyées ni enregistrées sur un compte.': { en: 'Photos stay temporarily on this device. They are not uploaded or saved to an account.', ar: 'تبقى الصور مؤقتًا على هذا الجهاز. لا تُرفع ولا تُحفظ في حساب.', pt: 'As fotos ficam temporariamente neste aparelho. Elas não são enviadas nem salvas em uma conta.', es: 'Las fotos se guardan temporalmente en este dispositivo. No se suben ni se guardan en una cuenta.' },
  'Mes activités proposées': { en: 'Activities I suggest', ar: 'الأنشطة التي أقترحها', pt: 'Atividades que sugiro', es: 'Actividades que propongo' },
  'Offre gratuite : jusqu’à 3 activités. Plus : jusqu’à 10.': { en: 'Free plan: up to 3 activities. Plus: up to 10.', ar: 'الخطة المجانية: حتى 3 أنشطة. Plus: حتى 10.', pt: 'Plano grátis: até 3 atividades. Plus: até 10.', es: 'Plan gratis: hasta 3 actividades. Plus: hasta 10.' },
  'Plus permet d’en proposer jusqu’à 10.': { en: 'Plus lets you suggest up to 10.', ar: 'يتيح لك Plus اقتراح ما يصل إلى 10 أنشطة.', pt: 'O Plus permite sugerir até 10.', es: 'Plus te permite proponer hasta 10.' },
  'Découvrir Bolingo Plus  ✦': { en: 'Discover Bolingo Plus  ✦', ar: 'اكتشف Bolingo Plus  ✦', pt: 'Conheça o Bolingo Plus  ✦', es: 'Descubre Bolingo Plus  ✦' },
  'Bolingo Plus est actif  ✦': { en: 'Bolingo Plus is active  ✦', ar: 'Bolingo Plus مفعّل  ✦', pt: 'Bolingo Plus está ativo  ✦', es: 'Bolingo Plus está activo  ✦' },
  'BOLINGO PLUS': { en: 'BOLINGO PLUS', ar: 'BOLINGO PLUS', pt: 'BOLINGO PLUS', es: 'BOLINGO PLUS' },
  'Rencontre à ton rythme.': { en: 'Meet at your own pace.', ar: 'تعارف على وتيرتك.', pt: 'Conheça alguém no seu ritmo.', es: 'Conoce a tu ritmo.' },
  'Plus de façons de découvrir, plus d’occasions de créer un lien.': { en: 'More ways to discover, more chances to connect.', ar: 'طرق أكثر للاكتشاف وفرص أكثر للتواصل.', pt: 'Mais formas de descobrir e mais oportunidades de criar conexões.', es: 'Más formas de descubrir y más oportunidades de conectar.' },
  'Découvre qui a aimé ton profil': { en: 'See who liked your profile', ar: 'اكتشف من أعجب بملفك', pt: 'Descubra quem curtiu seu perfil', es: 'Descubre a quién le gusta tu perfil' },
  'Reviens sur un profil passé': { en: 'Revisit a profile you passed', ar: 'ارجع إلى ملف تخطيته', pt: 'Volte a um perfil que você passou', es: 'Vuelve a ver un perfil que descartaste' },
  'Envoie des Super likes': { en: 'Send Super Likes', ar: 'أرسل إعجابات مميزة', pt: 'Envie Supercurtidas', es: 'Envía Superlikes' },
  '50 likes, renouvelés 24 h après ton dernier like': { en: '50 likes, renewed 24 hours after your last like', ar: '50 إعجابًا، تتجدد بعد 24 ساعة من آخر إعجاب', pt: '50 curtidas, renovadas 24 horas após a última', es: '50 «me gusta», se renuevan 24 horas después del último' },
  'Jusqu’à 10 activités proposées sur ton profil': { en: 'Suggest up to 10 activities on your profile', ar: 'اقترح حتى 10 أنشطة في ملفك', pt: 'Sugira até 10 atividades no seu perfil', es: 'Propón hasta 10 actividades en tu perfil' },
  'Plusieurs activités ou créneaux après un match': { en: 'Multiple activities or time slots after a match', ar: 'عدة أنشطة أو أوقات بعد التطابق', pt: 'Várias atividades ou horários após um match', es: 'Varias actividades u horarios después de un match' },
  'Remonte ta proposition dans la file d’attente': { en: 'Move your suggestion up the waitlist', ar: 'قدّم اقتراحك في قائمة الانتظار', pt: 'Avance sua sugestão na fila', es: 'Sube tu propuesta en la lista de espera' },
  '1 mois': { en: '1 month', ar: 'شهر واحد', pt: '1 mês', es: '1 mes' },
  '12 mois': { en: '12 months', ar: '12 شهرًا', pt: '12 meses', es: '12 meses' },
  'Sans engagement': { en: 'No commitment', ar: 'بدون التزام', pt: 'Sem compromisso', es: 'Sin compromiso' },
  'Le meilleur rapport qualité-prix': { en: 'Best value', ar: 'أفضل قيمة', pt: 'Melhor custo-benefício', es: 'La mejor relación calidad-precio' },
  'Prix à définir': { en: 'Price to be determined', ar: 'السعر يُحدد لاحقًا', pt: 'Preço a definir', es: 'Precio por definir' },
  '/ mois': { en: '/ month', ar: '/ شهريًا', pt: '/ mês', es: '/ mes' },
  'Activer Plus (démo)': { en: 'Activate Plus (demo)', ar: 'تفعيل Plus (تجريبي)', pt: 'Ativar Plus (demo)', es: 'Activar Plus (demo)' },
  'Retourner à l’application': { en: 'Return to the app', ar: 'العودة إلى التطبيق', pt: 'Voltar ao aplicativo', es: 'Volver a la aplicación' },
  'Maquette uniquement : aucun abonnement ni paiement n’est activé.': { en: 'Prototype only: no subscription or payment is active.', ar: 'نموذج تجريبي فقط: لا يوجد اشتراك أو دفع مفعّل.', pt: 'Apenas protótipo: nenhuma assinatura ou pagamento está ativo.', es: 'Solo prototipo: no hay suscripción ni pago activo.' },
  'Les prix et avantages affichés sont indicatifs et seront à confirmer avant tout lancement.': { en: 'Displayed prices and benefits are indicative and must be confirmed before launch.', ar: 'الأسعار والمزايا المعروضة إرشادية ويجب تأكيدها قبل الإطلاق.', pt: 'Os preços e benefícios exibidos são indicativos e devem ser confirmados antes do lançamento.', es: 'Los precios y ventajas son orientativos y deben confirmarse antes del lanzamiento.' },
  'Un retour est impossible.': { en: 'There is no profile to return to.', ar: 'لا يوجد ملف للعودة إليه.', pt: 'Não há perfil para voltar.', es: 'No hay ningún perfil al que volver.' },
  'Aucun abonnement ni paiement n’est activé.': { en: 'No subscription or payment is active.', ar: 'لا يوجد اشتراك أو دفع مفعّل.', pt: 'Nenhuma assinatura ou pagamento está ativo.', es: 'No hay suscripción ni pago activo.' },
  'Aide et contact': { en: 'Help and contact', ar: 'المساعدة والتواصل', pt: 'Ajuda e contato', es: 'Ayuda y contacto' },
  'Conditions d’utilisation': { en: 'Terms of use', ar: 'شروط الاستخدام', pt: 'Termos de uso', es: 'Términos de uso' },
  'Politique de confidentialité': { en: 'Privacy policy', ar: 'سياسة الخصوصية', pt: 'Política de privacidade', es: 'Política de privacidad' },
  'Langue de l’application': { en: 'App language', ar: 'لغة التطبيق', pt: 'Idioma do aplicativo', es: 'Idioma de la aplicación' },
  'BIENVENUE SUR BOLINGO': { en: 'WELCOME TO BOLINGO', ar: 'مرحبًا بك في Bolingo', pt: 'BEM-VINDO AO BOLINGO', es: 'TE DAMOS LA BIENVENIDA A BOLINGO' },
  'Connecte-toi ou crée un compte pour continuer.': { en: 'Sign in or create an account to continue.', ar: 'سجّل الدخول أو أنشئ حسابًا للمتابعة.', pt: 'Entre ou crie uma conta para continuar.', es: 'Inicia sesión o crea una cuenta para continuar.' },
  'Continuer avec Google': { en: 'Continue with Google', ar: 'المتابعة باستخدام Google', pt: 'Continuar com o Google', es: 'Continuar con Google' },
  'Google / Gmail': { en: 'Google / Gmail', ar: 'Google / Gmail', pt: 'Google / Gmail', es: 'Google / Gmail' },
  'Continuer avec téléphone': { en: 'Continue with phone', ar: 'المتابعة باستخدام الهاتف', pt: 'Continuar com telefone', es: 'Continuar con el teléfono' },
  'Continuer avec e-mail': { en: 'Continue with email', ar: 'المتابعة باستخدام البريد الإلكتروني', pt: 'Continuar com e-mail', es: 'Continuar con correo electrónico' },
  'Prénom (facultatif)': { en: 'First name (optional)', ar: 'الاسم الأول (اختياري)', pt: 'Nome (opcional)', es: 'Nombre (opcional)' },
  'Adresse e-mail': { en: 'Email address', ar: 'عنوان البريد الإلكتروني', pt: 'Endereço de e-mail', es: 'Dirección de correo electrónico' },
  'Mot de passe': { en: 'Password', ar: 'كلمة المرور', pt: 'Senha', es: 'Contraseña' },
  'Mot de passe (8 caractères minimum)': { en: 'Password (at least 8 characters)', ar: 'كلمة المرور (8 أحرف على الأقل)', pt: 'Senha (mínimo de 8 caracteres)', es: 'Contraseña (mínimo 8 caracteres)' },
  'Créer mon compte': { en: 'Create my account', ar: 'إنشاء حسابي', pt: 'Criar minha conta', es: 'Crear mi cuenta' },
  'Se connecter': { en: 'Sign in', ar: 'تسجيل الدخول', pt: 'Entrar', es: 'Iniciar sesión' },
  'Pas encore de compte ? Créer un compte': { en: 'No account yet? Create one', ar: 'ليس لديك حساب بعد؟ أنشئ حسابًا', pt: 'Ainda não tem uma conta? Crie uma', es: '¿Aún no tienes cuenta? Crea una' },
  'J’ai déjà un compte · Se connecter': { en: 'I already have an account · Sign in', ar: 'لدي حساب بالفعل · تسجيل الدخول', pt: 'Já tenho uma conta · Entrar', es: 'Ya tengo una cuenta · Iniciar sesión' },
  'Patiente…': { en: 'Please wait…', ar: 'يرجى الانتظار…', pt: 'Aguarde…', es: 'Espera…' },
  'Saisis une adresse e-mail valide.': { en: 'Enter a valid email address.', ar: 'أدخل عنوان بريد إلكتروني صالحًا.', pt: 'Digite um endereço de e-mail válido.', es: 'Introduce una dirección de correo electrónico válida.' },
  'Le mot de passe doit contenir au moins 8 caractères.': { en: 'The password must contain at least 8 characters.', ar: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.', pt: 'A senha deve ter pelo menos 8 caracteres.', es: 'La contraseña debe tener al menos 8 caracteres.' },
  'La configuration Supabase est incomplète.': { en: 'Supabase configuration is incomplete.', ar: 'إعداد Supabase غير مكتمل.', pt: 'A configuração do Supabase está incompleta.', es: 'La configuración de Supabase está incompleta.' },
  'Compte créé. Le profil de rencontre reste à configurer dans l’application.': { en: 'Account created. Your dating profile still needs to be set up in the app.', ar: 'تم إنشاء الحساب. لا يزال ملف التعارف بحاجة إلى الإعداد في التطبيق.', pt: 'Conta criada. Seu perfil de namoro ainda precisa ser configurado no aplicativo.', es: 'Cuenta creada. Aún tienes que configurar tu perfil de citas en la aplicación.' },
  'Inscription reçue. Vérifie ta boîte e-mail et clique sur le lien de confirmation avant de te connecter.': { en: 'Sign-up received. Check your email and click the confirmation link before signing in.', ar: 'تم استلام طلب التسجيل. تحقق من بريدك الإلكتروني واضغط على رابط التأكيد قبل تسجيل الدخول.', pt: 'Cadastro recebido. Verifique seu e-mail e clique no link de confirmação antes de entrar.', es: 'Registro recibido. Revisa tu correo y pulsa el enlace de confirmación antes de iniciar sesión.' },
  'Connexion réussie. Le profil de rencontre reste à configurer dans l’application.': { en: 'Signed in. Your dating profile still needs to be set up in the app.', ar: 'تم تسجيل الدخول. لا يزال ملف التعارف بحاجة إلى الإعداد في التطبيق.', pt: 'Sessão iniciada. Seu perfil de namoro ainda precisa ser configurado no aplicativo.', es: 'Sesión iniciada. Aún tienes que configurar tu perfil de citas en la aplicación.' },
  'La connexion a échoué. Réessaie.': { en: 'Sign-in failed. Please try again.', ar: 'فشل تسجيل الدخول. حاول مرة أخرى.', pt: 'Falha ao entrar. Tente novamente.', es: 'No se pudo iniciar sesión. Inténtalo de nuevo.' },
  'Impossible de vérifier la session…': { en: 'Checking your session…', ar: 'جارٍ التحقق من جلستك…', pt: 'Verificando sua sessão…', es: 'Comprobando tu sesión…' },
  'Les inscriptions et connexions par e-mail passent par Supabase.': { en: 'Email sign-ups and sign-ins are handled by Supabase.', ar: 'تتم إدارة التسجيل وتسجيل الدخول عبر البريد الإلكتروني بواسطة Supabase.', pt: 'Os cadastros e acessos por e-mail são processados pelo Supabase.', es: 'Supabase gestiona los registros e inicios de sesión por correo electrónico.' },
  'Vérification de la session…': { en: 'Checking your session…', ar: 'جارٍ التحقق من جلستك…', pt: 'Verificando sua sessão…', es: 'Comprobando tu sesión…' },
  'La connexion réelle sera activée après la configuration de Supabase.': { en: 'Real sign-in will be enabled after Supabase is configured.', ar: 'سيتم تفعيل تسجيل الدخول الفعلي بعد إعداد Supabase.', pt: 'O acesso real será ativado após a configuração do Supabase.', es: 'El inicio de sesión real se habilitará después de configurar Supabase.' },
  'Continuer sans compte (démo)': { en: 'Continue without an account (demo)', ar: 'المتابعة دون حساب (تجريبي)', pt: 'Continuar sem conta (demonstração)', es: 'Continuar sin cuenta (demo)' },
  'La connexion Google n’est pas encore configurée dans Supabase.': { en: 'Google sign-in is not configured in Supabase yet.', ar: 'لم يتم إعداد تسجيل الدخول عبر Google في Supabase بعد.', pt: 'O acesso pelo Google ainda não foi configurado no Supabase.', es: 'El acceso con Google aún no está configurado en Supabase.' },
  'La connexion par téléphone n’est pas encore configurée dans Supabase.': { en: 'Phone sign-in is not configured in Supabase yet.', ar: 'لم يتم إعداد تسجيل الدخول عبر الهاتف في Supabase بعد.', pt: 'O acesso por telefone ainda não foi configurado no Supabase.', es: 'El acceso con teléfono aún no está configurado en Supabase.' },
  'La connexion par e-mail sera activée après la configuration de Supabase.': { en: 'Email sign-in will be enabled after Supabase is configured.', ar: 'سيتم تفعيل تسجيل الدخول عبر البريد الإلكتروني بعد إعداد Supabase.', pt: 'O acesso por e-mail será ativado após a configuração do Supabase.', es: 'El acceso por correo electrónico se habilitará después de configurar Supabase.' },
  'Mon compte': { en: 'My account', ar: 'حسابي', pt: 'Minha conta', es: 'Mi cuenta' },
  'Mode démonstration — aucun compte réel n’est connecté.': { en: 'Demo mode — no real account is signed in.', ar: 'وضع تجريبي — لا يوجد حساب حقيقي مسجّل الدخول.', pt: 'Modo demonstração — nenhuma conta real está conectada.', es: 'Modo demo: no hay ninguna cuenta real conectada.' },
  'Se déconnecter': { en: 'Sign out', ar: 'تسجيل الخروج', pt: 'Sair', es: 'Cerrar sesión' },
  'Cette action ferme la démonstration et efface les données non enregistrées de ce profil.': { en: 'This closes the demo and clears this profile’s unsaved data.', ar: 'يؤدي هذا الإجراء إلى إغلاق النسخة التجريبية ومسح البيانات غير المحفوظة لهذا الملف.', pt: 'Esta ação fecha a demonstração e apaga os dados não salvos deste perfil.', es: 'Esta acción cierra la demo y borra los datos no guardados de este perfil.' },
  'La langue est enregistrée sur cet appareil.': { en: 'Your language choice is saved on this device.', ar: 'يُحفظ اختيار اللغة على هذا الجهاز.', pt: 'O idioma escolhido é salvo neste aparelho.', es: 'El idioma elegido se guarda en este dispositivo.' },
  'Impossible d’enregistrer la langue. Réessaie.': { en: 'Could not save the language. Please try again.', ar: 'تعذر حفظ اللغة. حاول مرة أخرى.', pt: 'Não foi possível salvar o idioma. Tente novamente.', es: 'No se pudo guardar el idioma. Inténtalo de nuevo.' },
  'Impossible d’ouvrir l’application e-mail.': { en: 'Could not open the email app.', ar: 'تعذر فتح تطبيق البريد الإلكتروني.', pt: 'Não foi possível abrir o aplicativo de e-mail.', es: 'No se pudo abrir la aplicación de correo.' },
  'Assistance': { en: 'Support', ar: 'الدعم', pt: 'Suporte', es: 'Asistencia' },
  'Écris-nous à l’adresse :': { en: 'Email us at:', ar: 'راسلنا عبر البريد الإلكتروني:', pt: 'Escreva para:', es: 'Escríbenos a:' },
  'Ouvrir mon application e-mail': { en: 'Open my email app', ar: 'فتح تطبيق البريد الإلكتروني', pt: 'Abrir meu aplicativo de e-mail', es: 'Abrir mi aplicación de correo' },
  'Adresse de démonstration à remplacer avant publication.': { en: 'Demo address; replace it before publication.', ar: 'عنوان تجريبي؛ يجب استبداله قبل النشر.', pt: 'Endereço de demonstração; substitua antes da publicação.', es: 'Dirección de demostración; cámbiala antes de publicar.' },
  '‹ Retour': { en: '‹ Back', ar: '‹ رجوع', pt: '‹ Voltar', es: '‹ Volver' },
  '‹  Retour': { en: '‹  Back', ar: '‹  رجوع', pt: '‹  Voltar', es: '‹  Volver' },
  'Politique et conditions · brouillon': { en: 'Policy and terms · draft', ar: 'السياسة والشروط · مسودة', pt: 'Política e termos · rascunho', es: 'Política y términos · borrador' },
  'Ces textes sont des brouillons pour la maquette, pas un avis juridique. Faites-les vérifier au Maroc avant toute publication.': {
    en: 'These texts are prototype drafts, not legal advice. Have them reviewed in Morocco before publication.',
    ar: 'هذه النصوص مسودات للنموذج وليست استشارة قانونية. يجب مراجعتها في المغرب قبل النشر.',
    pt: 'Estes textos são rascunhos do protótipo, não aconselhamento jurídico. Peça uma revisão no Marrocos antes de publicar.',
    es: 'Estos textos son borradores del prototipo, no asesoramiento jurídico. Revísalos con un profesional en Marruecos antes de publicarlos.',
  },
  'Réessayer': { en: 'Try again', ar: 'أعد المحاولة', pt: 'Tentar novamente', es: 'Volver a intentar' },
  '‹  Retour aux paramètres': { en: '‹  Back to settings', ar: '‹  العودة إلى الإعدادات', pt: '‹  Voltar às configurações', es: '‹  Volver a ajustes' },
  'Profil vérifié': { en: 'Verified profile', ar: 'ملف موثّق', pt: 'Perfil verificado', es: 'Perfil verificado' },
  'Profil vérifié — faux label': { en: 'Verified profile — false label', ar: 'ملف موثّق — تسمية غير صحيحة', pt: 'Perfil verificado — rótulo incorreto', es: 'Perfil verificado — etiqueta incorrecta' },
  'Renouvellement dans {countdown}.': { en: 'Renews in {countdown}.', ar: 'يتجدد خلال {countdown}.', pt: 'Renova em {countdown}.', es: 'Se renueva en {countdown}.' },
  'Tu peux ajouter jusqu’à {limit} photos.': { en: 'You can add up to {limit} photos.', ar: 'يمكنك إضافة ما يصل إلى {limit} صور.', pt: 'Você pode adicionar até {limit} fotos.', es: 'Puedes añadir hasta {limit} fotos.' },
  '{count} photo(s) ajoutée(s). Elles restent sur cet appareil dans cette démo.': { en: '{count} photo(s) added. They stay on this device in this demo.', ar: 'تمت إضافة {count} صورة. تبقى على هذا الجهاز في هذه النسخة التجريبية.', pt: '{count} foto(s) adicionada(s). Elas ficam neste aparelho nesta demonstração.', es: 'Se añadieron {count} foto(s). Permanecen en este dispositivo en esta demostración.' },
  'Impossible d’ouvrir la galerie : {details}': { en: 'Could not open the photo library: {details}', ar: 'تعذر فتح مكتبة الصور: {details}', pt: 'Não foi possível abrir a galeria: {details}', es: 'No se pudo abrir la galería: {details}' },
  'Limite de {limit} likes atteinte. Renouvellement dans {countdown}.': { en: 'The limit of {limit} likes has been reached. They renew in {countdown}.', ar: 'تم بلوغ حد {limit} إعجابًا. تتجدد خلال {countdown}.', pt: 'O limite de {limit} curtidas foi atingido. Renovam em {countdown}.', es: 'Has alcanzado el límite de {limit} «me gusta». Se renuevan en {countdown}.' },
  'Like envoyé à {name} ♡': { en: 'Like sent to {name} ♡', ar: 'تم إرسال إعجاب إلى {name} ♡', pt: 'Curtida enviada para {name} ♡', es: '«Me gusta» enviado a {name} ♡' },
  'Super like envoyé à {name} ✦': { en: 'Super like sent to {name} ✦', ar: 'تم إرسال إعجاب مميز إلى {name} ✦', pt: 'Supercurtida enviada para {name} ✦', es: 'Superlike enviado a {name} ✦' },
  'Tu as atteint la limite de 10 activités de cette maquette.': { en: 'You have reached the 10-activity limit in this prototype.', ar: 'لقد بلغت حد 10 أنشطة في هذا النموذج.', pt: 'Você atingiu o limite de 10 atividades deste protótipo.', es: 'Has alcanzado el límite de 10 actividades de esta maqueta.' },
  'La limite gratuite est de 3 activités. Découvre Plus pour en ajouter jusqu’à 10.': { en: 'The free limit is 3 activities. Discover Plus to add up to 10.', ar: 'الحد المجاني هو 3 أنشطة. اكتشف Plus لإضافة حتى 10.', pt: 'O limite grátis é de 3 atividades. Conheça o Plus para adicionar até 10.', es: 'El límite gratuito es de 3 actividades. Descubre Plus para añadir hasta 10.' },
  'Like envoyé à': { en: 'Like sent to', ar: 'تم إرسال إعجاب إلى', pt: 'Curtida enviada para', es: '«Me gusta» enviado a' },
  'Aïcha': { en: 'Aïcha', ar: 'عائشة', pt: 'Aïcha', es: 'Aïcha' },
  'Brunch': { en: 'Brunch', ar: 'برانش', pt: 'Brunch', es: 'Brunch' },
  'Balade au parc': { en: 'Park walk', ar: 'نزهة في الحديقة', pt: 'Passeio no parque', es: 'Paseo por el parque' },
  'Expo et café': { en: 'Exhibition and coffee', ar: 'معرض وقهوة', pt: 'Exposição e café', es: 'Exposición y café' },
  'Promenade photo': { en: 'Photo walk', ar: 'نزهة للتصوير', pt: 'Passeio fotográfico', es: 'Paseo fotográfico' },
  'Café-librairie': { en: 'Bookshop café', ar: 'مقهى ومكتبة', pt: 'Café-livraria', es: 'Café-librería' },
  'Cours de danse': { en: 'Dance class', ar: 'درس رقص', pt: 'Aula de dança', es: 'Clase de baile' },
  'Café en terrasse': { en: 'Outdoor café', ar: 'مقهى في الهواء الطلق', pt: 'Café ao ar livre', es: 'Café en una terraza' },
  'Marché local': { en: 'Local market', ar: 'سوق محلي', pt: 'Mercado local', es: 'Mercado local' },
  'Visite de musée': { en: 'Museum visit', ar: 'زيارة متحف', pt: 'Visita ao museu', es: 'Visita a un museo' },
  'Dîner convivial': { en: 'Friendly dinner', ar: 'عشاء ودي', pt: 'Jantar descontraído', es: 'Cena informal' },
  'Samedi': { en: 'Saturday', ar: 'السبت', pt: 'sábado', es: 'sábado' },
  'Dimanche': { en: 'Sunday', ar: 'الأحد', pt: 'domingo', es: 'domingo' },
  'Mercredi': { en: 'Wednesday', ar: 'الأربعاء', pt: 'quarta-feira', es: 'miércoles' },
  'Vendredi': { en: 'Friday', ar: 'الجمعة', pt: 'sexta-feira', es: 'viernes' },
  'Samedi, Dimanche': { en: 'Saturday, Sunday', ar: 'السبت، الأحد', pt: 'sábado, domingo', es: 'sábado, domingo' },
  'Mercredi, Samedi': { en: 'Wednesday, Saturday', ar: 'الأربعاء، السبت', pt: 'quarta-feira, sábado', es: 'miércoles, sábado' },
  'Vendredi, Samedi': { en: 'Friday, Saturday', ar: 'الجمعة، السبت', pt: 'sexta-feira, sábado', es: 'viernes, sábado' },
  'Ton profil': { en: 'Your profile', ar: 'ملفك الشخصي', pt: 'Seu perfil', es: 'Tu perfil' },
  'Aucune information personnelle n’est enregistrée.': { en: 'No personal information is saved.', ar: 'لا تُحفظ أي معلومات شخصية.', pt: 'Nenhuma informação pessoal é salva.', es: 'No se guarda información personal.' },
  '‹  Modifier': { en: '‹  Edit', ar: '‹  تعديل', pt: '‹  Editar', es: '‹  Editar' },
  'PLUS ACTIF': { en: 'PLUS ACTIVE', ar: 'PLUS مفعّل', pt: 'PLUS ATIVO', es: 'PLUS ACTIVO' },
  'PLUS': { en: 'PLUS', ar: 'PLUS', pt: 'PLUS', es: 'PLUS' },
  'DÉMO': { en: 'DEMO', ar: 'تجريبي', pt: 'DEMO', es: 'DEMO' },
  'ASSISTANCE': { en: 'SUPPORT', ar: 'الدعم', pt: 'SUPORTE', es: 'ASISTENCIA' },
  'Des questions, un problème ou une suggestion ? Contacte l’équipe Bolingo.': { en: 'Questions, a problem, or a suggestion? Contact the Bolingo team.', ar: 'هل لديك سؤال أو مشكلة أو اقتراح؟ تواصل مع فريق Bolingo.', pt: 'Dúvidas, um problema ou uma sugestão? Fale com a equipe Bolingo.', es: '¿Tienes dudas, un problema o una sugerencia? Contacta con el equipo de Bolingo.' },
  'Cette adresse de démonstration est provisoire et devra être remplacée avant la publication.': { en: 'This demo address is temporary and must be replaced before publication.', ar: 'هذا العنوان التجريبي مؤقت ويجب استبداله قبل النشر.', pt: 'Este endereço de demonstração é provisório e deverá ser substituído antes da publicação.', es: 'Esta dirección de demostración es provisional y deberá cambiarse antes de publicar.' },
  'contact@test.com': { en: 'contact@test.com', ar: 'contact@test.com', pt: 'contact@test.com', es: 'contact@test.com' },
  'Question pour Bolingo': { en: 'Question about Bolingo', ar: 'استفسار حول Bolingo', pt: 'Dúvida sobre o Bolingo', es: 'Consulta sobre Bolingo' },
  'Envoyer un e-mail à contact@test.com': { en: 'Email contact@test.com', ar: 'إرسال بريد إلى contact@test.com', pt: 'Enviar e-mail para contact@test.com', es: 'Enviar un correo a contact@test.com' },
  'E-mail': { en: 'Email', ar: 'البريد الإلكتروني', pt: 'E-mail', es: 'Correo electrónico' },
  'Ce contact est provisoire et devra être remplacé avant la publication.': { en: 'This contact is temporary and must be replaced before publication.', ar: 'بيانات التواصل مؤقتة ويجب استبدالها قبل النشر.', pt: 'Este contato é provisório e deverá ser substituído antes da publicação.', es: 'Este contacto es provisional y deberá cambiarse antes de publicar.' },
  'Informations légales': { en: 'Legal information', ar: 'معلومات قانونية', pt: 'Informações legais', es: 'Información legal' },
  'Progression du profil': { en: 'Profile completion', ar: 'اكتمال الملف الشخصي', pt: 'Conclusão do perfil', es: 'Progreso del perfil' },
  'Paramètres et informations': { en: 'Settings and information', ar: 'الإعدادات والمعلومات', pt: 'Configurações e informações', es: 'Ajustes e información' },
  'Au sujet de Bolingo': { en: 'About Bolingo', ar: 'حول Bolingo', pt: 'Sobre o Bolingo', es: 'Acerca de Bolingo' },
  'Votre langue est enregistrée sur cet appareil.': { en: 'Your language choice is saved on this device.', ar: 'يُحفظ اختيار اللغة على هذا الجهاز.', pt: 'O idioma escolhido é salvo neste aparelho.', es: 'El idioma elegido se guarda en este dispositivo.' },
  'BROUILLON — À FAIRE VÉRIFIER AVANT PUBLICATION': { en: 'DRAFT — REVIEW BEFORE PUBLICATION', ar: 'مسودة — يجب مراجعتها قبل النشر', pt: 'RASCUNHO — REVISAR ANTES DE PUBLICAR', es: 'BORRADOR — REVISAR ANTES DE PUBLICAR' },
  'Ex. Alex': { en: 'e.g. Alex', ar: 'مثال: أليكس', pt: 'Ex.: Alex', es: 'P. ej.: Alex' },
  'Ex. 28': { en: 'e.g. 28', ar: 'مثال: 28', pt: 'Ex.: 28', es: 'P. ej.: 28' },
  'Ex. Paris': { en: 'e.g. Casablanca', ar: 'مثال: الدار البيضاء', pt: 'Ex.: Casablanca', es: 'P. ej.: Casablanca' },
  'Ex. cuisine, voyages, musique': { en: 'e.g. cooking, travel, music', ar: 'مثال: الطبخ والسفر والموسيقى', pt: 'Ex.: culinária, viagens, música', es: 'P. ej.: cocina, viajes, música' },
  'Ex. infirmier': { en: 'e.g. nurse', ar: 'مثال: ممرض', pt: 'Ex.: enfermeiro', es: 'P. ej.: enfermero/a' },
  'Ex. français, lingala': { en: 'e.g. French, Lingala', ar: 'مثال: الفرنسية واللينغالا', pt: 'Ex.: francês, lingala', es: 'P. ej.: francés, lingala' },
  'Ex. ne fume pas, aime marcher': { en: 'e.g. non-smoker, enjoys walking', ar: 'مثال: لا يدخن، يحب المشي', pt: 'Ex.: não fuma, gosta de caminhar', es: 'P. ej.: no fuma, le gusta caminar' },
  'Voyages': { en: 'Travel', ar: 'السفر', pt: 'Viagens', es: 'Viajes' },
  'Cuisine': { en: 'Cooking', ar: 'الطبخ', pt: 'Culinária', es: 'Cocina' },
  'Afrobeat': { en: 'Afrobeat', ar: 'أفروبيت', pt: 'Afrobeat', es: 'Afrobeat' },
  'Lecture': { en: 'Reading', ar: 'القراءة', pt: 'Leitura', es: 'Lectura' },
  'Photo': { en: 'Photography', ar: 'التصوير', pt: 'Fotografia', es: 'Fotografía' },
  'Nature': { en: 'Nature', ar: 'الطبيعة', pt: 'Natureza', es: 'Naturaleza' },
  'Danse': { en: 'Dance', ar: 'الرقص', pt: 'Dança', es: 'Baile' },
  'Musique': { en: 'Music', ar: 'الموسيقى', pt: 'Música', es: 'Música' },
  'Français': { en: 'French', ar: 'الفرنسية', pt: 'Francês', es: 'Francés' },
  'Anglais': { en: 'English', ar: 'الإنجليزية', pt: 'Inglês', es: 'Inglés' },
  'Espagnol': { en: 'Spanish', ar: 'الإسبانية', pt: 'Espanhol', es: 'Español' },
  'Lingala': { en: 'Lingala', ar: 'اللينغالا', pt: 'Lingala', es: 'Lingala' },
  'Paris': { en: 'Paris', ar: 'باريس', pt: 'Paris', es: 'París' },
  'Lyon': { en: 'Lyon', ar: 'ليون', pt: 'Lyon', es: 'Lyon' },
  '{city} · {distance}': { en: '{city} · {distance}', ar: '{city} · {distance}', pt: '{city} · {distance}', es: '{city} · {distance}' },
  'Français, Lingala, Anglais': { en: 'French, Lingala, English', ar: 'الفرنسية، اللينغالا، الإنجليزية', pt: 'Francês, Lingala, Inglês', es: 'Francés, lingala, inglés' },
  'Français, Anglais': { en: 'French, English', ar: 'الفرنسية، الإنجليزية', pt: 'Francês, Inglês', es: 'Francés, inglés' },
  'Français, Espagnol': { en: 'French, Spanish', ar: 'الفرنسية، الإسبانية', pt: 'Francês, Espanhol', es: 'Francés, español' },
  '1,68 m': { en: '1.68 m', ar: '1.68 م', pt: '1,68 m', es: '1,68 m' },
  '1,70 m': { en: '1.70 m', ar: '1.70 م', pt: '1,70 m', es: '1,70 m' },
  '1,65 m': { en: '1.65 m', ar: '1.65 م', pt: '1,65 m', es: '1,65 m' },
  'Ta ville à ajouter': { en: 'Add your city', ar: 'أضف مدينتك', pt: 'Adicione sua cidade', es: 'Añade tu ciudad' },
  'À compléter': { en: 'To be completed', ar: 'يُستكمل', pt: 'A completar', es: 'Por completar' },
  'À renseigner': { en: 'To be provided', ar: 'يُضاف لاحقًا', pt: 'A informar', es: 'Por indicar' },
  'À définir selon tes envies.': { en: 'To be defined based on what you want.', ar: 'يُحدد حسب رغباتك.', pt: 'A definir de acordo com o que você deseja.', es: 'Por definir según lo que quieras.' },
  'Afficher la photo {number} sur {total}': { en: 'Show photo {number} of {total}', ar: 'عرض الصورة {number} من {total}', pt: 'Mostrar foto {number} de {total}', es: 'Mostrar foto {number} de {total}' },
  'Retirer {activity}': { en: 'Remove {activity}', ar: 'إزالة {activity}', pt: 'Remover {activity}', es: 'Quitar {activity}' },
  '{days} · {times}': { en: '{days} · {times}', ar: '{days} · {times}', pt: '{days} · {times}', es: '{days} · {times}' },
  '{day} · {time}': { en: '{day} · {time}', ar: '{day} · {time}', pt: '{day} · {time}', es: '{day} · {time}' },
  '{hours} h {minutes} min {seconds} s': { en: '{hours} hr {minutes} min {seconds} sec', ar: '{hours} س {minutes} د {seconds} ث', pt: '{hours} h {minutes} min {seconds} s', es: '{hours} h {minutes} min {seconds} s' },
  'Ne fume pas': { en: 'Non-smoker', ar: 'لا يدخن', pt: 'Não fuma', es: 'No fuma' },
  'Sport le week-end': { en: 'Exercises on weekends', ar: 'يمارس الرياضة في عطلة نهاية الأسبوع', pt: 'Pratica esportes nos fins de semana', es: 'Hace deporte los fines de semana' },
  'Aime les balades': { en: 'Enjoys walks', ar: 'يحب التنزه', pt: 'Gosta de passear', es: 'Le gustan los paseos' },
  'Danseuse passionnée': { en: 'Passionate dancer', ar: 'راقصة شغوفة', pt: 'Dançarina apaixonada', es: 'Apasionada por el baile' },
  'Toujours partante pour un brunch, une expo ou une escapade improvisée.': { en: 'Always up for brunch, an exhibition, or a spontaneous getaway.', ar: 'تحب دائمًا البرانش أو المعارض أو الرحلات العفوية.', pt: 'Sempre pronta para um brunch, uma exposição ou uma viagem improvisada.', es: 'Siempre dispuesta a un brunch, una exposición o una escapada improvisada.' },
  'Je collectionne les beaux livres et les bonnes adresses.': { en: 'I collect beautiful books and great local spots.', ar: 'أجمع الكتب الجميلة وأفضل الأماكن.', pt: 'Coleciono livros bonitos e bons lugares.', es: 'Colecciono libros bonitos y buenas recomendaciones.' },
  'Danser, rire et découvrir de nouveaux endroits : mon trio gagnant.': { en: 'Dancing, laughing, and discovering new places: my winning trio.', ar: 'الرقص والضحك واكتشاف أماكن جديدة: ثلاثيتي المفضلة.', pt: 'Dançar, rir e conhecer lugares novos: minha combinação favorita.', es: 'Bailar, reír y descubrir lugares nuevos: mi combinación favorita.' },
  'Architecte d’intérieur': { en: 'Interior designer', ar: 'مصممة داخلية', pt: 'Designer de interiores', es: 'Diseñadora de interiores' },
  'Master en design': { en: 'Master’s in design', ar: 'ماجستير في التصميم', pt: 'Mestrado em design', es: 'Máster en diseño' },
  'Photographe': { en: 'Photographer', ar: 'مصورة', pt: 'Fotógrafa', es: 'Fotógrafa' },
  'École de photographie': { en: 'Photography school', ar: 'مدرسة التصوير الفوتوغرافي', pt: 'Escola de fotografia', es: 'Escuela de fotografía' },
  'Cheffe de projet': { en: 'Project manager', ar: 'مديرة مشاريع', pt: 'Gerente de projetos', es: 'Jefa de proyectos' },
  'Master en communication': { en: 'Master’s in communications', ar: 'ماجستير في التواصل', pt: 'Mestrado em comunicação', es: 'Máster en comunicación' },
  'Une relation sérieuse, en prenant le temps de se connaître.': { en: 'A serious relationship, taking time to get to know each other.', ar: 'علاقة جادة مع أخذ الوقت للتعارف.', pt: 'Um relacionamento sério, com tempo para nos conhecermos.', es: 'Una relación seria, tomándonos tiempo para conocernos.' },
  'Une belle complicité et des projets à partager.': { en: 'A genuine connection and plans to share.', ar: 'تفاهم جميل وخطط نتشاركها.', pt: 'Uma boa conexão e planos para compartilhar.', es: 'Una buena conexión y proyectos para compartir.' },
  'Une rencontre sincère, sans se mettre la pression.': { en: 'A genuine connection, without pressure.', ar: 'تعارف صادق دون ضغط.', pt: 'Um encontro sincero, sem pressão.', es: 'Una conexión sincera, sin presiones.' },
  'Tu as aimé tous les profils disponibles pour le moment.': { en: 'You have liked all profiles currently available.', ar: 'لقد أعجبتك جميع الملفات المتاحة حاليًا.', pt: 'Você curtiu todos os perfis disponíveis no momento.', es: 'Te gustan todos los perfiles disponibles por ahora.' },
  '{feedback} Rayon élargi à {radius} km.': { en: '{feedback} Radius expanded to {radius} km.', ar: '{feedback} تم توسيع النطاق إلى {radius} كم.', pt: '{feedback} Raio ampliado para {radius} km.', es: '{feedback} Radio ampliado a {radius} km.' },
  '{feedback} Les profils non likés reviennent dans la découverte.': { en: '{feedback} Profiles you have not liked return to discovery.', ar: '{feedback} تعود الملفات التي لم تعجبك إلى الاستكشاف.', pt: '{feedback} Os perfis que você não curtiu voltam à descoberta.', es: '{feedback} Los perfiles que no te gustan vuelven a Descubrir.' },
  'Ta proposition a remonté d’une place dans cette démo.': { en: 'Your suggestion moved up one place in this demo.', ar: 'تقدم اقتراحك مركزًا واحدًا في هذه النسخة التجريبية.', pt: 'Sua sugestão avançou uma posição nesta demonstração.', es: 'Tu propuesta subió un puesto en esta demostración.' },
  'Bolingo Plus est activé pour cette démonstration.': { en: 'Bolingo Plus is activated for this demo.', ar: 'تم تفعيل Bolingo Plus لهذه النسخة التجريبية.', pt: 'O Bolingo Plus foi ativado para esta demonstração.', es: 'Bolingo Plus está activado para esta demostración.' },
  'Signalement « {reason} » noté dans cette démo uniquement. Il n’a pas été transmis.': { en: 'Report “{reason}” noted in this demo only. It was not sent.', ar: 'تم تسجيل البلاغ «{reason}» في هذه النسخة فقط. لم يُرسل.', pt: 'Denúncia “{reason}” registrada apenas nesta demonstração. Ela não foi enviada.', es: 'Aviso «{reason}» anotado solo en esta demostración. No se ha enviado.' },
  '{name} masqué(e) dans cette démo. Le blocage ne sera pas conservé après fermeture.': { en: '{name} hidden in this demo. The block will not be kept after closing.', ar: 'تم إخفاء {name} في هذه النسخة. لن يبقى الحظر بعد الإغلاق.', pt: '{name} ocultado(a) nesta demonstração. O bloqueio não será mantido após fechar.', es: '{name} ocultado/a en esta demostración. El bloqueo no se conservará al cerrar.' },
};

function translateMessage(message: string, language: Language): string {
  if (language === 'fr') {
    return message;
  }

  const leading = message.match(/^\s*/)?.[0] ?? '';
  const trailing = message.match(/\s*$/)?.[0] ?? '';
  const source = message.trim();
  const exact = messages[source]?.[language];
  if (exact) {
    return `${leading}${exact}${trailing}`;
  }

  for (const [pattern, translations] of Object.entries(messages)) {
    if (!pattern.includes('{') || !translations[language]) {
      continue;
    }

    const placeholders: string[] = [];
    const escaped = pattern
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\\\{([a-zA-Z]+)\\\}/g, (_match, placeholder: string) => {
        placeholders.push(placeholder);
        return '(.+?)';
      });
    const match = source.match(new RegExp(`^${escaped}$`));
    if (match) {
      const values = Object.fromEntries(
        placeholders.map((placeholder, index) => [
          placeholder,
          translateMessage(match[index + 1], language),
        ]),
      );
      const translated = translations[language]!.replace(
        /\{([a-zA-Z]+)\}/g,
        (_token, placeholder: string) => values[placeholder] ?? '',
      );
      return `${leading}${translated}${trailing}`;
    }
  }

  return message;
}

function translateNode(node: ReactNode, language: Language): ReactNode {
  if (typeof node === 'string') {
    return translateMessage(node, language);
  }
  if (Array.isArray(node)) {
    return node.map((child) => translateNode(child, language));
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    return cloneElement(node, undefined, translateNode(node.props.children, language));
  }
  return node;
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  languageSaveFailed: boolean;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLanguage(value: string | null): value is Language {
  return value === 'fr' || value === 'en' || value === 'ar' || value === 'pt' || value === 'es';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>('fr');
  const [languageSaveFailed, setLanguageSaveFailed] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('bolingo.language')
      .then((storedLanguage) => {
        if (active && isLanguage(storedLanguage)) {
          updateLanguage(storedLanguage);
        }
      })
      .catch(() => {
        if (active) {
          setLanguageSaveFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    updateLanguage(nextLanguage);
    setLanguageSaveFailed(false);
    AsyncStorage.setItem('bolingo.language', nextLanguage).catch(() => {
      setLanguageSaveFailed(true);
    });
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, languageSaveFailed }),
    [language, setLanguage, languageSaveFailed],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider.');
  }
  return context;
}

export function translateText(message: string, language: Language) {
  return translateMessage(message, language);
}

export function LocalizedText({ children, style, ...props }: TextProps) {
  const { language } = useLanguage();
  return (
    <NativeText
      {...props}
      style={[
        language === 'ar' ? { writingDirection: 'rtl', textAlign: 'auto' } : undefined,
        style,
      ]}
    >
      {translateNode(children, language)}
    </NativeText>
  );
}
