import type { Language } from './localization';

type LegalSection = {
  heading: string;
  paragraphs: string[];
};

type LegalDocument = {
  title: string;
  introduction: string;
  sections: LegalSection[];
};

type LegalPages = {
  terms: LegalDocument;
  privacy: LegalDocument;
};

export const legalDocuments: Record<Language, LegalPages> = {
  fr: {
    terms: {
      title: 'Conditions d’utilisation',
      introduction:
        'BROUILLON DE MAQUETTE — Ce texte est une base de travail, pas un avis juridique ni un document prêt à publier. L’identité légale et les coordonnées de l’éditeur restent à compléter et le texte doit être vérifié par un professionnel au Maroc.',
      sections: [
        {
          heading: '1. Objet et statut de la maquette',
          paragraphs: [
            'Bolingo est un projet de service de rencontre. La version actuelle est une démonstration : les profils, likes, matchs, messages, abonnements, files d’attente, signalements et blocages sont fictifs ou limités à la session de démonstration. Aucun signalement n’est transmis à une équipe et aucun paiement n’est effectué.',
            'Les présentes conditions décrivent des règles générales envisagées. Elles devront être adaptées au service réellement exploité, à l’identité de son éditeur et aux lois applicables avant son ouverture au public.',
          ],
        },
        {
          heading: '2. Âge et compte',
          paragraphs: [
            'Le service est destiné uniquement aux personnes âgées d’au moins 18 ans. En version réelle, l’utilisateur devra fournir des informations exactes, garder ses moyens de connexion confidentiels et ne pas créer un compte au nom d’une autre personne.',
          ],
        },
        {
          heading: '3. Respect et contenus',
          paragraphs: [
            'Les membres devront respecter les autres personnes, leurs choix et leur vie privée. Sont notamment interdits les menaces, le harcèlement, les discriminations, l’usurpation d’identité, les contenus illégaux et les images publiées sans autorisation.',
            'Chaque membre reste responsable des contenus qu’il publie et doit disposer des droits nécessaires. Dans le service réel, un mécanisme de signalement, de blocage et de modération devra être disponible; celui de la maquette n’est pas opérationnel.',
          ],
        },
        {
          heading: '4. Rencontres et sécurité',
          paragraphs: [
            'Un profil, un match ou une proposition d’activité ne garantit ni l’identité d’une personne, ni sa compatibilité, ni sa présence ou son comportement. Les membres décident librement de poursuivre ou non une conversation et une rencontre.',
            'Pour une rencontre, privilégiez un lieu public, organisez votre propre transport et informez une personne de confiance. Ces conseils ne remplacent pas les consignes des autorités ni les précautions adaptées à votre situation.',
          ],
        },
        {
          heading: '5. Abonnements et achats',
          paragraphs: [
            'Aucun abonnement ni achat n’est actuellement actif. Les avantages et prix présentés dans la maquette sont indicatifs. Avant une vente réelle, la durée, le prix, le renouvellement, l’annulation et les modalités de remboursement seront affichés clairement et les paiements suivront les règles de la boutique concernée.',
          ],
        },
        {
          heading: '6. Disponibilité et responsabilités',
          paragraphs: [
            'Une version de démonstration peut être modifiée, interrompue ou contenir des erreurs. Pour le futur service, l’éditeur cherchera à assurer un fonctionnement raisonnable et à protéger les utilisateurs, sans promettre une disponibilité permanente ou un résultat de rencontre.',
            'Aucune clause de ce brouillon ne vise à écarter une responsabilité ou un droit qui ne peut légalement être exclu, notamment les droits impératifs des consommateurs et les obligations légales de l’éditeur. Les limites de responsabilité devront être revues par un juriste marocain avant publication.',
          ],
        },
        {
          heading: '7. Contact et modifications',
          paragraphs: [
            'Pour les questions relatives au projet, écrivez à contact@test.com. Cette adresse est un exemple à remplacer avant publication. Les conditions finales indiqueront l’identité et les coordonnées légales de l’éditeur ainsi que la date d’entrée en vigueur.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      introduction:
        'BROUILLON DE MAQUETTE — Cette notice décrit la démonstration actuelle et les points à compléter avant le lancement. Elle ne constitue pas un avis juridique. L’éditeur devra vérifier les formalités applicables au Maroc, notamment auprès de la CNDP.',
      sections: [
        {
          heading: '1. Responsable et contact',
          paragraphs: [
            'Le responsable légal du traitement, son adresse et ses coordonnées officielles doivent être ajoutés avant toute collecte réelle. Pour cette maquette, le contact provisoire est contact@test.com; cette adresse doit être remplacée et surveillée avant publication.',
          ],
        },
        {
          heading: '2. Données dans la démonstration',
          paragraphs: [
            'La maquette ne crée pas de compte et n’envoie pas au serveur les informations saisies dans le profil. Le profil de démonstration, les choix et les notifications restent en mémoire pendant la session. Les photos choisies sont affichées depuis l’appareil et ne sont pas téléversées vers un compte.',
            'Les photos de profils fictifs sont chargées depuis Unsplash. Lors de ces requêtes, ce fournisseur peut recevoir l’adresse IP et des métadonnées ordinaires de connexion. Les URL d’images examinées ne contiennent pas les informations du profil saisies par l’utilisateur.',
          ],
        },
        {
          heading: '3. Service réel envisagé',
          paragraphs: [
            'Si Bolingo est lancé, le service pourra traiter les coordonnées de compte, les informations et photos du profil, la localisation approximative, les likes, les matchs, les messages, les signalements et l’état d’un abonnement. Les finalités, bases légales, prestataires, champs obligatoires et durées devront être définis avant l’activation du backend.',
            'Supabase n’est pas connecté à cette version. Si ce fournisseur ou un autre est choisi, la notice finale devra préciser les données hébergées, la région, les sous-traitants, les mesures de sécurité et les éventuels transferts hors du Maroc.',
          ],
        },
        {
          heading: '4. Durée de conservation et sécurité',
          paragraphs: [
            'Dans la démonstration, les données en mémoire disparaissent normalement à la fermeture ou au rechargement; les fichiers de photos restent soumis au fonctionnement du sélecteur de photos de l’appareil. Aucun délai de conservation d’un service réel n’est encore établi.',
            'Un service réel devra limiter l’accès aux données, sécuriser les comptes et prévoir une procédure de suppression. Aucun système ne peut garantir une sécurité absolue; les mesures concrètes et la gestion des incidents devront être documentées avant lancement.',
          ],
        },
        {
          heading: '5. Vos choix et vos droits',
          paragraphs: [
            'Avant le lancement, l’éditeur devra fournir les moyens de consulter, corriger ou supprimer un compte et traiter les demandes liées aux données personnelles. Pour toute question, contactez contact@test.com, qui reste une adresse provisoire.',
            'Les formalités, droits applicables et transferts internationaux devront être confirmés au regard de la loi marocaine 09-08 et des indications de la CNDP. Cette page ne remplace pas les démarches ou mentions légalement requises.',
          ],
        },
        {
          heading: '6. Mineurs et mises à jour',
          paragraphs: [
            'Bolingo est conçu pour les adultes de 18 ans et plus. Le service réel devra définir une procédure adaptée pour limiter l’accès des mineurs et traiter les incidents.',
            'Cette notice devra être mise à jour avant l’activation des comptes, du chat, des paiements, de la modération ou du stockage distant, puis chaque fois que les pratiques changent de manière importante.',
          ],
        },
      ],
    },
  },
  en: {
    terms: {
      title: 'Terms of Use',
      introduction:
        'PROTOTYPE DRAFT — This is a working starting point, not legal advice or a publication-ready document. The operator’s legal identity and contact details are still missing, and a qualified professional in Morocco should review this text.',
      sections: [
        {
          heading: '1. Purpose and prototype status',
          paragraphs: [
            'Bolingo is a dating-service project. The current version is a demo: profiles, likes, matches, messages, subscriptions, waitlists, reports, and blocks are fictional or limited to the demo session. Reports are not sent to a team and no payment is processed.',
            'These terms describe general rules under consideration. They must be adapted to the service actually operated, the operator’s identity, and applicable law before public launch.',
          ],
        },
        {
          heading: '2. Age and accounts',
          paragraphs: [
            'The service is intended only for people aged 18 or older. In a live version, users must provide accurate information, keep their sign-in details secure, and never create an account in another person’s name.',
          ],
        },
        {
          heading: '3. Respect and content',
          paragraphs: [
            'Members must respect other people, their choices, and their privacy. Threats, harassment, discrimination, impersonation, unlawful content, and images shared without permission are prohibited.',
            'Each member remains responsible for the content they post and must have the necessary rights. A live service must provide reporting, blocking, and moderation; these demo tools are not operational.',
          ],
        },
        {
          heading: '4. Dating and safety',
          paragraphs: [
            'A profile, match, or activity suggestion does not guarantee someone’s identity, compatibility, attendance, or conduct. Members are free to continue or end a conversation or decide whether to meet.',
            'For an in-person meeting, consider choosing a public place, arranging your own transport, and telling someone you trust. This guidance does not replace official advice or precautions suited to your circumstances.',
          ],
        },
        {
          heading: '5. Subscriptions and purchases',
          paragraphs: [
            'No subscription or purchase is currently active. Benefits and prices shown in the prototype are indicative. Before any real sale, duration, price, renewal, cancellation, and refund terms will be clearly presented, and payments will follow the relevant app-store rules.',
          ],
        },
        {
          heading: '6. Availability and liability',
          paragraphs: [
            'A demo may change, be interrupted, or contain errors. For a future service, the operator will seek reasonable operation and user protection, without promising uninterrupted availability or a dating outcome.',
            'Nothing in this draft is intended to exclude a responsibility or right that cannot legally be excluded, including mandatory consumer rights and the operator’s legal duties. A Moroccan lawyer should review any liability limits before publication.',
          ],
        },
        {
          heading: '7. Contact and changes',
          paragraphs: [
            'For questions about the project, write to contact@test.com. This is a placeholder that must be replaced before publication. Final terms will identify the operator, provide legal contact details, and state their effective date.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      introduction:
        'PROTOTYPE DRAFT — This notice describes the current demo and items to complete before launch. It is not legal advice. The operator must verify Moroccan requirements, including with the CNDP.',
      sections: [
        {
          heading: '1. Data controller and contact',
          paragraphs: [
            'The legal data controller, its address, and official contact details must be added before real data is collected. The provisional contact for this prototype is contact@test.com; it must be replaced and monitored before publication.',
          ],
        },
        {
          heading: '2. Data in this demo',
          paragraphs: [
            'The prototype does not create accounts or send profile information entered in the app to a server. Demo profiles, choices, and notices remain in memory during the session. Photos selected by the user are displayed from the device and are not uploaded to an account.',
            'Images for fictional profiles are loaded from Unsplash. When those requests are made, that provider may receive the IP address and ordinary connection metadata. The image URLs reviewed do not contain profile information entered by the user.',
          ],
        },
        {
          heading: '3. Planned live service',
          paragraphs: [
            'If Bolingo launches, it may process account details, profile information and photos, approximate location, likes, matches, messages, reports, and subscription status. Purposes, legal bases, providers, required fields, and retention periods must be determined before the backend is activated.',
            'Supabase is not connected to this version. If that or another provider is selected, the final notice must state what is hosted, the region, processors, security measures, and any transfers outside Morocco.',
          ],
        },
        {
          heading: '4. Retention and security',
          paragraphs: [
            'In this demo, in-memory data normally disappears when the app is closed or reloaded; photo files remain subject to the device photo picker’s behavior. No retention period for a live service has been set.',
            'A live service must restrict access to data, secure accounts, and provide a deletion process. No system can guarantee absolute security; actual safeguards and incident handling must be documented before launch.',
          ],
        },
        {
          heading: '5. Your choices and rights',
          paragraphs: [
            'Before launch, the operator must provide ways to access, correct, or delete an account and handle personal-data requests. For questions, contact contact@test.com, which remains a placeholder.',
            'Applicable formalities, rights, and international transfers must be checked under Moroccan Law 09-08 and CNDP guidance. This page does not replace legally required notices or filings.',
          ],
        },
        {
          heading: '6. Minors and updates',
          paragraphs: [
            'Bolingo is designed for adults aged 18 and over. The live service must define appropriate measures to restrict minors’ access and handle incidents.',
            'This notice must be updated before activating accounts, chat, payments, moderation, or remote storage, and whenever practices materially change.',
          ],
        },
      ],
    },
  },
  ar: {
    terms: {
      title: 'شروط الاستخدام',
      introduction:
        'مسودة للنموذج التجريبي — هذه نقطة بداية للعمل وليست استشارة قانونية أو وثيقة جاهزة للنشر. لا تزال الهوية القانونية للمشغّل وبيانات الاتصال ناقصة، ويجب مراجعة النص من مختص في المغرب.',
      sections: [
        {
          heading: '1. الغرض وحالة النموذج',
          paragraphs: [
            'Bolingo مشروع لخدمة تعارف. النسخة الحالية تجريبية: الملفات والإعجابات والتطابقات والرسائل والاشتراكات وقوائم الانتظار والبلاغات والحظر إما خيالية أو محدودة بجلسة التجربة. لا تُرسل البلاغات إلى فريق ولا تتم معالجة أي دفعة.',
            'تصف هذه الشروط قواعد عامة قيد الإعداد. يجب تكييفها مع الخدمة الفعلية وهوية المشغّل والقوانين المعمول بها قبل الإطلاق للجمهور.',
          ],
        },
        {
          heading: '2. العمر والحسابات',
          paragraphs: [
            'الخدمة مخصصة للأشخاص الذين تبلغ أعمارهم 18 عامًا أو أكثر فقط. في النسخة الفعلية، يجب تقديم معلومات صحيحة والحفاظ على سرية بيانات الدخول وعدم إنشاء حساب باسم شخص آخر.',
          ],
        },
        {
          heading: '3. الاحترام والمحتوى',
          paragraphs: [
            'يجب على الأعضاء احترام الآخرين واختياراتهم وخصوصيتهم. يُحظر التهديد والتحرش والتمييز وانتحال الشخصية والمحتوى غير القانوني ونشر الصور دون إذن.',
            'يبقى كل عضو مسؤولًا عن المحتوى الذي ينشره، ويجب أن يمتلك الحقوق اللازمة. يجب أن توفر الخدمة الفعلية آليات للإبلاغ والحظر والإشراف؛ أدوات النموذج التجريبي غير مفعّلة.',
          ],
        },
        {
          heading: '4. التعارف والسلامة',
          paragraphs: [
            'لا يضمن الملف أو التطابق أو اقتراح النشاط هوية الشخص أو التوافق معه أو حضوره أو سلوكه. يقرر الأعضاء بحرية مواصلة المحادثة أو إنهاءها أو اللقاء.',
            'عند اللقاء، يُنصح باختيار مكان عام وترتيب وسيلة النقل الخاصة وإخبار شخص موثوق. لا تحل هذه النصائح محل توجيهات السلطات أو الاحتياطات المناسبة لظروفك.',
          ],
        },
        {
          heading: '5. الاشتراكات والمشتريات',
          paragraphs: [
            'لا يوجد اشتراك أو شراء مفعّل حاليًا. المزايا والأسعار الظاهرة في النموذج إرشادية. قبل أي بيع فعلي، ستُعرض المدة والسعر والتجديد والإلغاء والاسترداد بوضوح، وستتبع المدفوعات قواعد متجر التطبيقات المعني.',
          ],
        },
        {
          heading: '6. التوفر والمسؤولية',
          paragraphs: [
            'قد يتغير النموذج التجريبي أو يتوقف أو يحتوي على أخطاء. في الخدمة المستقبلية، سيسعى المشغّل إلى توفير تشغيل معقول وحماية المستخدمين دون ضمان التوفر الدائم أو نتيجة للتعارف.',
            'لا تهدف أي عبارة في هذه المسودة إلى استبعاد مسؤولية أو حق لا يجوز استبعاده قانونًا، بما في ذلك حقوق المستهلك الإلزامية والواجبات القانونية للمشغّل. يجب على محامٍ مغربي مراجعة أي حدود للمسؤولية قبل النشر.',
          ],
        },
        {
          heading: '7. التواصل والتعديلات',
          paragraphs: [
            'للاستفسارات حول المشروع، راسل contact@test.com. هذا عنوان مؤقت يجب تغييره قبل النشر ومتابعته. ستحدد الشروط النهائية هوية المشغّل وبياناته القانونية وتاريخ سريانها.',
          ],
        },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      introduction:
        'مسودة للنموذج التجريبي — توضح هذه الصفحة النموذج الحالي وما يجب استكماله قبل الإطلاق. ليست استشارة قانونية. يجب على المشغّل التحقق من المتطلبات المغربية، بما فيها متطلبات اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP).',
      sections: [
        {
          heading: '1. المسؤول عن البيانات والتواصل',
          paragraphs: [
            'يجب إضافة اسم المسؤول القانوني عن معالجة البيانات وعنوانه وبيانات الاتصال الرسمية قبل جمع بيانات حقيقية. جهة الاتصال المؤقتة لهذا النموذج هي contact@test.com؛ يجب استبدالها ومتابعتها قبل النشر.',
          ],
        },
        {
          heading: '2. البيانات في النموذج التجريبي',
          paragraphs: [
            'لا ينشئ النموذج حسابات ولا يرسل معلومات الملف التي تُدخل في التطبيق إلى خادم. تبقى الملفات التجريبية والاختيارات والإشعارات في الذاكرة خلال الجلسة. تُعرض الصور المختارة من الجهاز ولا تُرفع إلى حساب.',
            'تُحمّل صور الملفات الخيالية من Unsplash. قد يحصل هذا المزوّد عند الطلب على عنوان IP وبيانات اتصال عادية. لا تتضمن روابط الصور التي تمت مراجعتها معلومات الملف التي أدخلها المستخدم.',
          ],
        },
        {
          heading: '3. الخدمة الفعلية المخطط لها',
          paragraphs: [
            'إذا أُطلقت Bolingo، فقد تعالج بيانات الحساب ومعلومات الملف وصوره والموقع التقريبي والإعجابات والتطابقات والرسائل والبلاغات وحالة الاشتراك. يجب تحديد الأغراض والأسس القانونية والمزوّدين والحقول المطلوبة ومدد الاحتفاظ قبل تفعيل الخادم.',
            'لم يتم ربط Supabase بهذه النسخة. إذا تم اختياره أو اختيار مزوّد آخر، فيجب أن توضح السياسة النهائية البيانات المستضافة والمنطقة ومقدمي الخدمات الفرعيين وإجراءات الأمان وأي نقل خارج المغرب.',
          ],
        },
        {
          heading: '4. الاحتفاظ والأمان',
          paragraphs: [
            'في هذا النموذج، تختفي البيانات الموجودة في الذاكرة عادة عند إغلاق التطبيق أو إعادة تحميله؛ وتخضع ملفات الصور لطريقة عمل أداة اختيار الصور في الجهاز. لم تُحدد مدة احتفاظ لخدمة فعلية.',
            'يجب على الخدمة الفعلية تقييد الوصول إلى البيانات وتأمين الحسابات وتوفير آلية للحذف. لا يمكن لأي نظام ضمان أمان مطلق؛ ويجب توثيق التدابير الفعلية وإدارة الحوادث قبل الإطلاق.',
          ],
        },
        {
          heading: '5. خياراتك وحقوقك',
          paragraphs: [
            'قبل الإطلاق، يجب توفير وسائل لعرض الحساب أو تصحيحه أو حذفه ومعالجة طلبات البيانات الشخصية. للاستفسار، تواصل عبر contact@test.com، وهو عنوان مؤقت.',
            'يجب التحقق من الإجراءات والحقوق وعمليات النقل الدولية وفق القانون المغربي 09-08 وإرشادات CNDP. لا تحل هذه الصفحة محل الإشعارات أو التصاريح المطلوبة قانونًا.',
          ],
        },
        {
          heading: '6. القاصرون والتحديثات',
          paragraphs: [
            'صُممت Bolingo للبالغين من 18 عامًا فما فوق. يجب أن تحدد الخدمة الفعلية التدابير المناسبة لمنع وصول القاصرين ومعالجة الحوادث.',
            'يجب تحديث هذه السياسة قبل تفعيل الحسابات أو المحادثات أو المدفوعات أو الإشراف أو التخزين البعيد، وكلما تغيرت الممارسات بشكل جوهري.',
          ],
        },
      ],
    },
  },
  pt: {
    terms: {
      title: 'Termos de Uso',
      introduction:
        'RASCUNHO DO PROTÓTIPO — Este texto é um ponto de partida, não aconselhamento jurídico nem um documento pronto para publicação. A identidade legal e os contatos do operador ainda precisam ser preenchidos e o texto deve ser revisado por um profissional no Marrocos.',
      sections: [
        {
          heading: '1. Objetivo e estado do protótipo',
          paragraphs: [
            'Bolingo é um projeto de serviço de encontros. A versão atual é uma demonstração: perfis, curtidas, matches, mensagens, assinaturas, filas, denúncias e bloqueios são fictícios ou limitados à sessão de demonstração. As denúncias não são enviadas a uma equipe e nenhum pagamento é processado.',
            'Estes termos descrevem regras gerais em estudo. Antes do lançamento público, devem ser adaptados ao serviço realmente operado, à identidade do operador e às leis aplicáveis.',
          ],
        },
        {
          heading: '2. Idade e contas',
          paragraphs: [
            'O serviço destina-se exclusivamente a pessoas com 18 anos ou mais. Na versão real, os usuários deverão fornecer informações corretas, proteger os dados de acesso e não criar uma conta em nome de outra pessoa.',
          ],
        },
        {
          heading: '3. Respeito e conteúdo',
          paragraphs: [
            'Os membros devem respeitar as outras pessoas, suas escolhas e sua privacidade. São proibidos ameaças, assédio, discriminação, falsidade de identidade, conteúdo ilegal e imagens compartilhadas sem autorização.',
            'Cada membro continua responsável pelo conteúdo que publica e deve possuir os direitos necessários. O serviço real deverá oferecer denúncia, bloqueio e moderação; essas ferramentas da demonstração não estão operacionais.',
          ],
        },
        {
          heading: '4. Encontros e segurança',
          paragraphs: [
            'Um perfil, match ou sugestão de atividade não garante a identidade, compatibilidade, presença ou comportamento de alguém. Os membros decidem livremente se continuam a conversa ou se encontram.',
            'Para um encontro presencial, considere escolher um local público, organizar seu próprio transporte e avisar alguém de confiança. Estas orientações não substituem recomendações oficiais ou cuidados adequados à sua situação.',
          ],
        },
        {
          heading: '5. Assinaturas e compras',
          paragraphs: [
            'Nenhuma assinatura ou compra está ativa atualmente. Os benefícios e preços mostrados no protótipo são indicativos. Antes de qualquer venda real, duração, preço, renovação, cancelamento e reembolso serão apresentados claramente, e os pagamentos seguirão as regras da loja de aplicativos correspondente.',
          ],
        },
        {
          heading: '6. Disponibilidade e responsabilidade',
          paragraphs: [
            'Uma demonstração pode mudar, ser interrompida ou conter erros. Em um futuro serviço, o operador buscará um funcionamento razoável e a proteção dos usuários, sem prometer disponibilidade contínua ou um resultado amoroso.',
            'Nenhuma cláusula deste rascunho pretende excluir uma responsabilidade ou um direito que não possa ser legalmente excluído, incluindo direitos obrigatórios do consumidor e deveres legais do operador. Um advogado marroquino deve revisar os limites de responsabilidade antes da publicação.',
          ],
        },
        {
          heading: '7. Contato e alterações',
          paragraphs: [
            'Para dúvidas sobre o projeto, escreva para contact@test.com. Este é um endereço provisório que deve ser substituído antes da publicação e monitorado. Os termos finais identificarão o operador, incluirão seus contatos legais e indicarão a data de vigência.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Política de Privacidade',
      introduction:
        'RASCUNHO DO PROTÓTIPO — Este aviso descreve a demonstração atual e os itens a completar antes do lançamento. Não é aconselhamento jurídico. O operador deve verificar as exigências marroquinas, inclusive junto à CNDP.',
      sections: [
        {
          heading: '1. Controlador e contato',
          paragraphs: [
            'O controlador legal dos dados, seu endereço e seus contatos oficiais devem ser adicionados antes de qualquer coleta real. O contato provisório deste protótipo é contact@test.com; ele deverá ser substituído e monitorado antes da publicação.',
          ],
        },
        {
          heading: '2. Dados nesta demonstração',
          paragraphs: [
            'O protótipo não cria contas nem envia ao servidor as informações de perfil inseridas no aplicativo. Perfis de demonstração, escolhas e avisos permanecem na memória durante a sessão. As fotos selecionadas são exibidas a partir do aparelho e não são enviadas para uma conta.',
            'As imagens dos perfis fictícios são carregadas do Unsplash. Nessas solicitações, o fornecedor pode receber o endereço IP e metadados comuns de conexão. As URLs de imagem analisadas não contêm os dados de perfil inseridos pelo usuário.',
          ],
        },
        {
          heading: '3. Serviço real planejado',
          paragraphs: [
            'Se Bolingo for lançado, poderá processar dados da conta, informações e fotos do perfil, localização aproximada, curtidas, matches, mensagens, denúncias e estado da assinatura. Finalidades, bases legais, fornecedores, campos obrigatórios e prazos de retenção devem ser definidos antes de ativar o backend.',
            'O Supabase não está conectado a esta versão. Se ele ou outro fornecedor for escolhido, o aviso final deverá informar os dados hospedados, a região, os operadores, as medidas de segurança e eventuais transferências para fora do Marrocos.',
          ],
        },
        {
          heading: '4. Retenção e segurança',
          paragraphs: [
            'Nesta demonstração, os dados em memória normalmente desaparecem quando o aplicativo é fechado ou recarregado; os arquivos de fotos dependem do funcionamento do seletor de fotos do aparelho. Ainda não há prazo de retenção definido para um serviço real.',
            'Um serviço real deverá restringir o acesso aos dados, proteger as contas e oferecer um processo de exclusão. Nenhum sistema pode garantir segurança absoluta; as medidas concretas e o tratamento de incidentes devem ser documentados antes do lançamento.',
          ],
        },
        {
          heading: '5. Suas escolhas e direitos',
          paragraphs: [
            'Antes do lançamento, o operador deverá oferecer meios para acessar, corrigir ou excluir uma conta e atender solicitações sobre dados pessoais. Para dúvidas, contate contact@test.com, ainda um endereço provisório.',
            'As formalidades, direitos e transferências internacionais aplicáveis devem ser verificados segundo a Lei marroquina 09-08 e as orientações da CNDP. Esta página não substitui avisos ou registros exigidos por lei.',
          ],
        },
        {
          heading: '6. Menores e atualizações',
          paragraphs: [
            'Bolingo foi pensado para adultos com 18 anos ou mais. O serviço real deverá definir medidas adequadas para restringir o acesso de menores e lidar com incidentes.',
            'Este aviso deverá ser atualizado antes de ativar contas, chat, pagamentos, moderação ou armazenamento remoto e sempre que as práticas mudarem de forma relevante.',
          ],
        },
      ],
    },
  },
  es: {
    terms: {
      title: 'Condiciones de uso',
      introduction:
        'BORRADOR DEL PROTOTIPO — Este texto es un punto de partida, no asesoramiento jurídico ni un documento listo para publicar. Faltan la identidad legal y los datos de contacto del operador, y un profesional en Marruecos debe revisar el texto.',
      sections: [
        {
          heading: '1. Objeto y estado del prototipo',
          paragraphs: [
            'Bolingo es un proyecto de servicio de citas. La versión actual es una demostración: los perfiles, «me gusta», matches, mensajes, suscripciones, listas de espera, avisos y bloqueos son ficticios o se limitan a la sesión de demostración. Los avisos no se envían a ningún equipo y no se procesa ningún pago.',
            'Estas condiciones describen reglas generales previstas. Antes del lanzamiento público, deberán adaptarse al servicio real, a la identidad del operador y a las leyes aplicables.',
          ],
        },
        {
          heading: '2. Edad y cuentas',
          paragraphs: [
            'El servicio está destinado únicamente a personas mayores de 18 años. En la versión real, los usuarios deberán proporcionar información correcta, proteger sus credenciales y no crear una cuenta en nombre de otra persona.',
          ],
        },
        {
          heading: '3. Respeto y contenido',
          paragraphs: [
            'Los miembros deben respetar a las demás personas, sus decisiones y su privacidad. Se prohíben las amenazas, el acoso, la discriminación, la suplantación de identidad, el contenido ilegal y las imágenes compartidas sin permiso.',
            'Cada miembro es responsable del contenido que publica y debe tener los derechos necesarios. El servicio real deberá ofrecer herramientas para denunciar, bloquear y moderar; las herramientas de esta demostración no están operativas.',
          ],
        },
        {
          heading: '4. Citas y seguridad',
          paragraphs: [
            'Un perfil, match o propuesta de actividad no garantiza la identidad, compatibilidad, asistencia ni conducta de una persona. Cada miembro decide libremente si continúa una conversación o queda en persona.',
            'Para una cita presencial, considera elegir un lugar público, organizar tu propio transporte e informar a alguien de confianza. Estas recomendaciones no sustituyen las instrucciones oficiales ni las precauciones adecuadas a tu situación.',
          ],
        },
        {
          heading: '5. Suscripciones y compras',
          paragraphs: [
            'Actualmente no hay suscripciones ni compras activas. Las ventajas y precios del prototipo son orientativos. Antes de vender, se mostrarán claramente la duración, el precio, la renovación, la cancelación y los reembolsos, y los pagos seguirán las reglas de la tienda de aplicaciones correspondiente.',
          ],
        },
        {
          heading: '6. Disponibilidad y responsabilidad',
          paragraphs: [
            'Una demostración puede cambiar, interrumpirse o contener errores. En el futuro servicio, el operador procurará un funcionamiento razonable y la protección de los usuarios, sin prometer disponibilidad continua ni un resultado sentimental.',
            'Ninguna cláusula de este borrador pretende excluir una responsabilidad o un derecho que no pueda excluirse legalmente, incluidos los derechos imperativos de los consumidores y las obligaciones legales del operador. Un abogado marroquí deberá revisar cualquier límite de responsabilidad antes de publicar.',
          ],
        },
        {
          heading: '7. Contacto y cambios',
          paragraphs: [
            'Para consultas sobre el proyecto, escribe a contact@test.com. Es una dirección provisional que debe sustituirse antes de publicar y mantenerse atendida. Las condiciones finales identificarán al operador, incluirán sus datos legales y señalarán la fecha de entrada en vigor.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Política de privacidad',
      introduction:
        'BORRADOR DEL PROTOTIPO — Este aviso describe la demostración actual y los puntos que deben completarse antes del lanzamiento. No es asesoramiento jurídico. El operador debe verificar los requisitos de Marruecos, también con la CNDP.',
      sections: [
        {
          heading: '1. Responsable y contacto',
          paragraphs: [
            'Antes de recopilar datos reales, deben añadirse el responsable legal del tratamiento, su dirección y sus datos oficiales de contacto. El contacto provisional de este prototipo es contact@test.com; deberá sustituirse y atenderse antes de publicar.',
          ],
        },
        {
          heading: '2. Datos en esta demostración',
          paragraphs: [
            'El prototipo no crea cuentas ni envía a un servidor la información del perfil introducida en la aplicación. Los perfiles de demostración, las elecciones y los avisos permanecen en la memoria durante la sesión. Las fotos seleccionadas se muestran desde el dispositivo y no se suben a una cuenta.',
            'Las imágenes de los perfiles ficticios se cargan desde Unsplash. En esas solicitudes, el proveedor puede recibir la dirección IP y metadatos habituales de conexión. Las URL de imágenes revisadas no contienen la información del perfil introducida por el usuario.',
          ],
        },
        {
          heading: '3. Servicio real previsto',
          paragraphs: [
            'Si Bolingo se lanza, podrá tratar datos de la cuenta, información y fotos del perfil, ubicación aproximada, «me gusta», matches, mensajes, avisos y estado de suscripción. Los fines, las bases legales, los proveedores, los campos obligatorios y los plazos de conservación deben definirse antes de activar el backend.',
            'Supabase no está conectado a esta versión. Si se elige ese proveedor u otro, el aviso final deberá indicar qué datos se alojan, la región, los encargados, las medidas de seguridad y las posibles transferencias fuera de Marruecos.',
          ],
        },
        {
          heading: '4. Conservación y seguridad',
          paragraphs: [
            'En esta demostración, los datos en memoria normalmente desaparecen al cerrar o recargar la aplicación; los archivos de fotos dependen del funcionamiento del selector de fotos del dispositivo. Todavía no se ha establecido un plazo de conservación para un servicio real.',
            'Un servicio real deberá limitar el acceso a los datos, proteger las cuentas y ofrecer un proceso de eliminación. Ningún sistema puede garantizar una seguridad absoluta; las medidas concretas y la gestión de incidentes deberán documentarse antes del lanzamiento.',
          ],
        },
        {
          heading: '5. Tus opciones y derechos',
          paragraphs: [
            'Antes del lanzamiento, el operador deberá ofrecer medios para acceder, corregir o eliminar una cuenta y atender solicitudes sobre datos personales. Para consultas, contacta con contact@test.com, todavía provisional.',
            'Las formalidades, los derechos y las transferencias internacionales aplicables deben comprobarse conforme a la Ley marroquí 09-08 y las indicaciones de la CNDP. Esta página no sustituye los avisos ni trámites exigidos legalmente.',
          ],
        },
        {
          heading: '6. Menores y actualizaciones',
          paragraphs: [
            'Bolingo está diseñado para adultos de 18 años o más. El servicio real deberá definir medidas adecuadas para limitar el acceso de menores y gestionar incidentes.',
            'Este aviso deberá actualizarse antes de activar cuentas, chat, pagos, moderación o almacenamiento remoto, y siempre que las prácticas cambien de forma sustancial.',
          ],
        },
      ],
    },
  },
};
