/* Luna TV additions share the legacy upload/arrangement engine and TV preferences. No framework. */
(() => {
'use strict';
const labels = {
 dashboard:['管理首页','Overview'], apps:['应用管理','Apps'], desktop:['桌面外观','Appearance'], clock:['时钟天气','Clock & weather'], wallpapers:['壁纸屏保','Wallpaper & saver'], family:['儿童长辈','Family modes'], performance:['性能维护','Performance'], about:['关于','About'],
 intro:['把大屏，调成你喜欢的样子。','Make the big screen yours.'], local:['本地连接 · 设置直接同步到电视','Local connection · Changes sync to your TV'],
 introSub:['管理桌面、上传照片与视频，更换图标。手机与电视需在同一网络，无需注册账号。','Arrange apps, upload photos and videos, and personalize your TV. Stay on the same network; no account required.'],
 appHint:['整理顺序、替换图标与名称','Reorder apps, change icons and names'], layout:['桌面布局','Home layout'], single:['单排','Single row'], double:['双排','Two rows'], columns:['每排应用','Apps per row'], peek:['露出第二排','Peek at next row'], names:['显示全部应用名称','Show all app names'], plate:['Dock 底板','Dock background'], frosted:['磨砂玻璃','Frosted glass'], liquid:['液态玻璃','Liquid glass'], none:['不显示','None'], focus:['焦点样式','Focus style'], contrast:['高对比度','High contrast'], standard:['标准','Standard'], slide:['液态玻璃滑动','Liquid glass slide'], color:['桌面文字颜色','Desktop text color'], white:['白色','White'], gray:['深灰','Dark gray'], black:['黑色','Black'], iconPosition:['设置图标位置','Settings icon position'], left:['左边','Left'], right:['右边','Right'], leftCorner:['左上角','Top left','Вверху слева','Угорі ліворуч','Жоғарғы сол жақ'], corner:['右上角','Top right'], visibility:['设置图标显示','Settings icon visibility'], always:['常驻','Always visible'], fade:['淡出','Fade out'], hidden:['隐藏','Hidden'],
 clockPosition:['时钟栏位置','Clock bar position'], center:['居中','Center'], statusbar:['放入状态栏','Status bar'], clockSize:['时钟栏大小','Clock bar size'], normal:['默认','Default'], large:['大','Large'], bold:['加大加粗','Extra large & bold'], format:['桌面时间制','Home time format'], h24:['24 小时','24-hour'], h12:['12 小时','12-hour'], lunar:['农历日期','Lunar date'], capacity:['运存与存储信息','Memory & storage info'],
 saver:['屏保设置','Screensaver settings'], saverStart:['无操作后开始','Start after inactivity'], never:['从不','Never'], min:['分钟','minutes'], flipFormat:['翻页时钟时间制','Flip clock time format'], seconds:['翻页时钟显示秒钟','Show flip clock seconds'], backSaver:['返回键开始屏保','Back key starts screensaver'], mute:['动态壁纸静音','Mute video wallpaper'], fit:['视频完整显示（关闭则填满）','Fit video (off: fill screen)'], motion:['桌面视频持续播放','Keep home video playing'], saverClock:['视频 / 照片屏保显示时钟','Show clock over photo/video saver'], quality:['在线视频画质','Online video quality'], auto:['自动','Auto'],
 effects:['性能模式','Performance mode'], smooth:['流畅优先','Smoothness'], balanced:['均衡','Balanced'], visual:['效果优先','Visual quality'], sound:['按键声音','Navigation sounds'], tv:['电视','System'], halo:['Luna TV','Luna TV'], soft:['柔和','Soft'], crystal:['清脆','Crystal'], off:['关闭','Off'], idleClean:['空闲时自动清理后台','Clean background apps when idle'], diagnostics:['诊断与反馈','Diagnostics & feedback'],
 saved:['已同步到电视','Saved on TV'], failed:['未能保存，请检查连接或家长密码','Could not save. Check your connection or parental PIN.'], loading:['正在加载…','Loading…'], retry:['加载失败，点击重试','Could not load. Try again.'], connected:['电视已连接','TV connected'], offline:['连接中断，正在重试','Disconnected; retrying'],
 authorize:['验证家长密码','Verify parental PIN'], needPin:['请先在电视端设置家长密码，再通过此处验证。密码仅用于当前网页会话，不会保存到浏览器。','Set a parental PIN on TV first. It is held only in this page session, never in browser storage.'], pinPrompt:['请输入家长密码（方向密码使用 U / D / L / R）','Enter parental PIN (direction PIN: U / D / L / R)'],
 kids:['儿童模式','Kids mode'], elders:['长辈模式','Elders mode'], weekdays:['工作日每天（分钟，0 为不限）','Weekday daily limit (minutes; 0: unlimited)'], weekends:['周末每天（分钟，0 为不限）','Weekend daily limit (minutes; 0: unlimited)'], end:['最晚观看时间（空白为不限）','Latest viewing time (empty: unlimited)'], every:['每观看多久答题（分钟，0 为关闭）','Quiz after watching (minutes; 0: off)'], reward:['每次答题最多奖励（分钟）','Maximum quiz reward (minutes)'], reminder:['休息提示间隔（分钟，0 为关闭）','Rest reminder interval (minutes; 0: off)'], allowed:['仅显示勾选的应用','Show only selected apps'], familyNote:['两个模式的应用名单分别保存。长辈模式不限制时长、不答题；退出后不会因屏保或待机自动重新进入。退出需验证家长密码。','Each mode keeps its own app list. Elders mode has no limits or quizzes. Leaving a mode requires a PIN; sleep never re-enters it.'], saveRules:['保存此模式设置','Save mode settings'], enter:['进入此模式','Enter mode'], leave:['退出当前模式','Leave current mode'], active:['正在使用','Active'], inactive:['未启用','Inactive'],
 onlineImages:['必应壁纸图库','Bing wallpaper library'], onlineVideos:['在线视频图库','Online video library'], browse:['浏览图库','Browse library'], prev:['上一页','Previous'], next:['下一页','Next'], preview:['高清预览','HD preview'], apply:['设置为壁纸','Set wallpaper'], useVideo:['设为动态壁纸','Set video wallpaper'], all:['全部','All'], noItems:['暂无内容','No items'], rotation:['自动切换','Auto rotation'], daily:['每日自动切换','Daily'], onHome:['回到桌面切换','On return home'], custom:['自定义分钟数','Custom minutes'], confirm:['应用','Apply'],
 bingNotice:['图片来自 Bing，归档由 YanGN 提供；版权归各图片权利人所有。在线设置仅使用可替换缓存，不保存到本地照片。','Images from Bing; archive by YanGN. Rights belong to their respective owners. Cache mode keeps only the current working image.'], videoNotice:['视频来自 Apple；缩略图目录参考 Aerial Views。版权归各权利人所有；在线播放需要网络。','Videos from Apple; thumbnail catalog references Aerial Views. All rights remain with their owners. Streaming requires a connection.'],
 privacy:['该页面只在局域网内工作。请勿公开二维码或包含访问口令的地址。','This page works on your local network. Do not share its QR code or token URL publicly.'], attribution:['基于 Aerial 开源项目二次开发，由 Gio(gio0515@hotmail.com) 整理和发布。','Based on the open-source Aerial project; maintained and published by Gio(gio0515@hotmail.com).'], free:['Luna TV 完全免费下载与使用。其他渠道收取的费用并非作者收取。','Luna TV is free to download and use. Third-party charges are not collected by its author.']
};
// Keep the page's five-language table convention; untranslated additions fall back to English.
Object.entries(labels).forEach(([key,pair])=>{const k='halo_'+key;KEYS.push(k);for(const l of LANGS){const value=tr(l,pair);TEXTS[l].push(value);I18N[l][k]=value;}});
const H=key=>t('halo_'+key);
function tr(language,pair){return language==='zh'?pair[0]:language==='zh-Hant'?toTraditional(pair[0]):pair[1];}

const extraLabels={
 onlineVideo:['在线视频','Online videos'],apps:['应用与图标','Apps & icons'],family:['儿童与长辈','Kids & elders'],mobile:['手机管理中心','Phone management'],deviceConnected:['已连接','Connected'],deviceOffline:['未连接','Offline'],myDesktop:['我的桌面','My desktop'],adjust:['调整','Adjust'],uploadMedia:['上传照片或视频','Upload photos or videos'],manageTv:['管理电视','Manage TV'],personalize:['桌面与时钟','Desktop & clock'],personalizeHint:['布局、时钟与天气','Layout, clock & weather'],wallpapersHint:['静态、动态与屏保','Photos, videos & screensavers'],appsHint:['排序、名称与图标','Order, names & icons'],familyHint:['为家人设置专属桌面','A personal home for your family'],moreSettings:['更多设置','More settings'],moreHint:['性能、声音、诊断与关于','Performance, sounds, diagnostics & about'],syncHint:['所有更改直接同步到电视','Changes sync directly to your TV'],shortAttribution:['基于 Aerial 二次开发','Based on Aerial'],back:['返回','Back'],static:['静态壁纸','Photo wallpaper'],live:['动态壁纸','Video wallpaper'],localPhotos:['本地照片','Local photos'],localVideos:['本地视频','Local videos'],saverChoice:['屏保选择','Screensaver'],addPhotos:['上传照片','Upload photos'],addVideo:['上传视频','Upload videos'],mediaHint:['上传后可直接设为电视壁纸，原图不会拉伸。','Upload a photo or video to personalize your TV without stretching it.'],wallpaperPreview:['当前壁纸预览','Current wallpaper preview'],desktopPreview:['电视桌面画面','TV home still'],previewHint:['回到电视首页后，点击图片可刷新桌面画面。','Return to the TV home screen and tap to refresh its still.'],refreshPreview:['刷新桌面预览','Refresh desktop preview'],gallerySource:['内容来源与版权','Sources & copyright'],verify:['验证','Verify'],up:['上','Up'],down:['下','Down'],directionLeft:['左','Left'],directionRight:['右','Right'],rulesHint:['使用说明','How it works'],weatherCity:['天气城市','Weather location'],returnHome:['返回首页','Back to overview'],languageLabel:['语言','Language'],uploadChoose:['选择上传方式','Choose what to upload'],photoHint:['图片会自动适配电视画面','Images adapt to your TV display'],videoHint:['上传后可用于动态桌面或屏保','Use videos as wallpapers or screensavers'],savedHint:['选择后自动保存到电视','Selections save automatically on TV']
};
for(const[key,pair]of Object.entries(extraLabels)){const k='halo_'+key;KEYS.push(k);for(const l of LANGS){const value=tr(l,pair);TEXTS[l].push(value);I18N[l][k]=value;}}
const updateLabels = {
 classicSlide: ['经典玻璃滑动','Classic glass slide','Классическое стекло','Класичне скло','Классикалық әйнек'],
 secondsStyle: ['秒钟样式','Seconds style','Вид секунд','Вигляд секунд','Секундтар көрінісі'],
 numericSeconds: ['数字秒钟','Numeric seconds','Цифры секунд','Цифри секунд','Секунд сандары'],
 blinkingColon: ['跳动冒号','Blinking colon','Мигающее двоеточие','Миготливе двокрапка','Жыпылықтайтын қос нүкте'],

 greetingShown: ['显示问候语', 'Show greeting', 'Приветствие', 'Привітання', 'Сәлемдесу'],
 timeShown: ['显示时间', 'Show time', 'Время', 'Час', 'Уақыт'],
 dateShown: ['显示日期', 'Show date', 'Дата', 'Дата', 'Күн'],
 weatherShown: ['显示天气', 'Show weather', 'Погода', 'Погода', 'Ауа райы'],
 updateApk: ['推送安装包更新','Send an update APK','Отправить APK','Надіслати APK','APK жіберу'],
 updateApkHelp: ['仅允许推送与电视当前版本类型一致的 Luna TV 新版安装包，其他应用的安装包会被拒绝。上传后请在电视上确认安装。','Only newer Luna TV APKs matching your TV edition are accepted. Other apps are rejected. Confirm installation on your TV after transfer.','Принимается только новый APK Luna TV той же редакции. Другие приложения отклоняются. Подтвердите установку на телевизоре.','Доступні лише нові APK Luna TV тієї самої редакції. Інші додатки відхиляються. Підтвердьте встановлення на телевізорі.','Тек Luna TV бағдарламасының дәл сол түрінің жаңа APK файлы қабылданады. Басқа қолданбалар қабылданбайды. Теледидарда растаңыз.'],
 updateApkSend: ['发送到电视','Send to TV','Отправить на телевизор','Надіслати на телевізор','Теледидарға жіберу'],
 updateApkSending: ['正在传输并校验安装包…','Sending and checking the APK…','Передача и проверка APK…','Передавання й перевірка APK…','APK жіберіліп, тексерілуде…'],
 updateApkReady: ['安装包已通过校验。请在电视的「控制中心 → 软件更新」确认安装。','APK verified. Confirm under Control Center → Software update on your TV.','APK проверен. Подтвердите на телевизоре: Пункт управления → Обновление ПО.','APK перевірено. Підтвердьте на телевізорі: Центр керування → Оновлення ПЗ.','APK тексерілді. Теледидарда Басқару орталығы → Бағдарламаны жаңарту бөлімінде растаңыз.'],
 updateApkBusy: ['电视正在接收或已有安装包待确认，请先处理当前更新。','The TV is receiving an APK or waiting for confirmation. Finish the current update first.','Телевизор уже принимает APK или ждёт подтверждения.','Телевізор уже приймає APK або очікує підтвердження.','Теледидар APK қабылдап жатыр немесе растауды күтуде.'],
 updateApkSize: ['请选择不超过 64 MB 的安装包。','Select an APK up to 64 MB.','Выберите APK размером до 64 МБ.','Виберіть APK розміром до 64 МБ.','64 МБ-тан аспайтын APK файлын таңдаңыз.'],
 updateApkSpace: ['电视可用存储空间不足。','The TV is low on storage.','На телевизоре недостаточно места.','На телевізорі недостатньо місця.','Теледидарда бос орын жеткіліксіз.'],
 updateApkWrong: ['这个文件不是可识别的 Luna TV 安装包。','This file is not a readable Luna TV APK.','Это не действительный APK Luna TV.','Це не дійсний APK Luna TV.','Бұл жарамды Luna TV APK файлы емес.'],
 updateApkSignature: ['安装包签名与 Luna TV 发布签名不一致。','The APK does not match the Luna TV release signature.','Подпись APK не совпадает с подписью релиза Luna TV.','Підпис APK не збігається з підписом випуску Luna TV.','APK қолтаңбасы Luna TV шығарылымының қолтаңбасына сәйкес емес.'],
 updateApkSignatureRead: ["电视系统未能读取安装包或当前应用的签名，已安全拒绝。请重新下载完整 APK；若仍失败，请反馈电视型号和 Android 版本。", "The TV could not read signing data. The upload was safely rejected. Download the complete APK again; if it persists, report the TV model and Android version.", "Телевизор не смог прочитать подпись. APK отклонён. Загрузите файл заново; сообщите модель и версию Android.", "Телевізор не зміг прочитати підпис. APK відхилено. Завантажте файл знову; повідомте модель і версію Android.", "Теледидар қолтаңбаны оқи алмады. APK қабылданбады. Қайта жүктеңіз; теледидар үлгісі мен Android нұсқасын хабарлаңыз."],
 updateApkInstalledSignature: ["安装包与电视已安装版本的签名不同，Android 无法覆盖更新。请先反馈电视当前版本和来源，不要直接卸载，以免丢失设置。", "The APK and installed app use different signers. Android cannot update it in place. Report the installed version and source before uninstalling, to avoid losing settings.", "Подпись APK отличается от установленной. Обновление поверх невозможно. Сообщите версию и источник; не удаляйте приложение.", "Підпис APK відрізняється від установленого. Оновлення поверх неможливе. Повідомте версію та джерело; не видаляйте додаток.", "APK пен орнатылған қолданба қолтаңбалары өзгеше. Үстінен жаңарту мүмкін емес. Нұсқа мен дереккөзді хабарлаңыз; қолданбаны жоймаңыз."],
 updateApkCurrent: ["电视当前版本", "Installed on TV", "Установлено на ТВ", "Установлено на ТВ", "Теледидардағы нұсқа"],
 updateApkVariant: ['请选择和电视当前安装类型相同的 Guard、Standard 或 Lite 安装包。','Choose the same edition installed on your TV: Guard, Standard or Lite.','Выберите ту же редакцию: Guard или Standard.','Виберіть те саме видання: Guard або Standard.','Орнатылған нұсқаны таңдаңыз: Guard немесе Standard.'],
 updateApkOlder: ['这个安装包的版本不比电视上已安装的版本新。','This APK is not newer than the installed version.','Версия APK не новее установленной.','Версія APK не новіша за встановлену.','APK нұсқасы орнатылған нұсқадан жаңа емес.'],
 updateApkUnsupported: ['这个安装包需要更高版本的 Android。','This APK requires a newer Android version.','Требуется более новая версия Android.','Потрібна новіша версія Android.','Android жүйесінің жаңа нұсқасы қажет.'],
 updateApkRestricted: ['请先在电视上退出儿童或长辈模式。','Exit Kids or Elders mode on the TV first.','Сначала выйдите из детского или упрощённого режима на телевизоре.','Спочатку вийдіть із дитячого або спрощеного режиму на телевізорі.','Алдымен теледидарда балалар немесе қарттар режимінен шығыңыз.'],
 updateApkFailed: ['传输失败，请检查连接后重试。','Transfer failed. Check the connection and try again.','Передача не удалась. Проверьте подключение.','Передавання не вдалося. Перевірте підключення.','Тасымал сәтсіз аяқталды. Байланысты тексеріңіз.']
};
const updateLanguages = ['zh','en','ru','uk','kk'];
const translationFor=(language,translations)=>language==='zh-Hant'?toTraditional(translations[0]):translations[updateLanguages.indexOf(language)]||translations[1];
const remoteLabels = {
 remote: ['遥控电视', 'Remote control', 'Пульт', 'Пульт', 'Пульт'],
 remoteHint: ['方向键、常用按键与手机发文字', 'D-pad, common keys and phone text', 'Кнопки, громкость и ввод текста с телефона', 'Кнопки, гучність і введення тексту з телефону', 'Түймелер, дыбыс және телефоннан мәтін енгізу'],
 remoteOk: ['确认', 'OK', 'ОК', 'ОК', 'ОК'],
 remoteHome: ['主页', 'Home', 'Домой', 'Додому', 'Басты бет'],
 remoteMenu: ['菜单', 'Menu', 'Меню', 'Меню', 'Мәзір'],
 remoteVolumeUp: ['音量＋', 'Volume +', 'Громкость +', 'Гучність +', 'Дыбыс +'],
 remoteVolumeDown: ['音量－', 'Volume −', 'Громкость −', 'Гучність −', 'Дыбыс −'],
 remoteMute: ['静音', 'Mute', 'Без звука', 'Без звуку', 'Дыбысты өшіру'],
 remotePower: ['关机', 'Power', 'Питание', 'Живлення', 'Қуат'],
 remoteSendText: ['发送文字', 'Send text', 'Отправить текст', 'Надіслати текст', 'Мәтін жіберу'],
 remoteTextPlaceholder: ['在电视输入框中输入要发送的文字', 'Type text to send to the TV', 'Введите текст для телевизора', 'Введіть текст для телевізора', 'Теледидарға жіберетін мәтінді жазыңыз'],
 remoteTextHint: ['先在电视上选中输入框，再用手机发送文字。', 'Select an input field on the TV first, then type on the phone.', 'Сначала выберите поле ввода на телевизоре, затем печатайте на телефоне.', 'Спочатку виберіть поле введення на телевізорі, потім друкуйте на телефоні.', 'Алдымен теледидарда енгізу өрісін таңдаңыз, содан кейін телефоннан жазыңыз.'],
 remoteGuardOff: ['桌面守护未开启：返回、菜单和关机可能不可用。', 'Home Guard is off: Back, Menu and Power may be unavailable.', 'Home Guard выключен: «Назад», «Меню» и «Питание» могут быть недоступны.', 'Home Guard вимкнено: «Назад», «Меню» і «Живлення» можуть бути недоступні.', 'Home Guard өшірулі: «Артқа», «Мәзір» және «Қуат» қолжетімсіз болуы мүмкін.'],
 remoteSecureDenied: ['未获得安全设置权限：手机发送文字不可用。', 'Secure settings are denied: phone text input is unavailable.', 'Нет доступа к защищённым настройкам: ввод текста с телефона недоступен.', 'Немає доступу до захищених налаштувань: введення тексту з телефону недоступне.', 'Қауіпсіз параметрлерге рұқсат жоқ: телефоннан мәтін енгізу қолжетімсіз.'],
 remoteGuardText: ['电视守护未开启：请在电视设置中开启 Luna TV 的桌面守护后重试。', "Home Guard is off. Turn on Luna TV's Home Guard in TV settings and try again.", 'Home Guard выключен. Включите Home Guard Luna TV в настройках телевизора и повторите.', 'Home Guard вимкнено. Увімкніть Home Guard Luna TV у налаштуваннях телевізора і повторіть.', 'Home Guard өшірулі. Теледидар параметрлерінде Luna TV Home Guard қосып, қайталаңыз.'],
 remoteSent: ['已发送到电视', 'Sent to TV', 'Отправлено на телевизор', 'Надіслано на телевізор', 'Теледидарға жіберілді'],
 remoteFailed: ['操作未生效，请检查电视连接', 'Action did not work; check the TV connection', 'Действие не сработало; проверьте подключение к ТВ', 'Дія не спрацювала; перевірте підключення до ТБ', 'Әрекет орындалмады; теледидарға қосылуды тексеріңіз'],
 remoteNotFocused: ['请先在电视上选中输入框', 'Select an input field on the TV first', 'Сначала выберите поле ввода на телевизоре', 'Спочатку виберіть поле введення на телевізорі', 'Алдымен теледидарда енгізу өрісін таңдаңыз'],
 remoteLocked: ['儿童或长辈模式已锁定遥控', 'Remote is locked by Kids or Elders mode', 'Пульт заблокирован детским или упрощённым режимом', 'Пульт заблоковано дитячим або спрощеним режимом', 'Пульт балалар немесе қарттар режимімен құлыпталған'],
 remoteSystem: ['系统遥控', 'System remote', 'Системный пульт', 'Системний пульт', 'Жүйелік пульт'],
 remoteSystemHint: ['连接后可在第三方应用内使用方向键、确认、返回、主页和菜单。首次连接请在电视上允许 ADB 调试授权。', 'Connect to use D-pad, OK, Back, Home and Menu inside other apps. Allow ADB debugging on the TV the first time.', 'Подключитесь для управления другими приложениями. При первом подключении разрешите отладку ADB на ТВ.', 'Підключіться для керування іншими застосунками. Під час першого підключення дозвольте налагодження ADB на ТБ.', 'Қосылғаннан кейін басқа қолданбаларды басқаруға болады. Алғаш қосқанда теледидарда ADB рұқсатын беріңіз.'],
 remoteConnect: ['连接系统遥控', 'Connect system remote', 'Подключить системный пульт', 'Підключити системний пульт', 'Жүйелік пультті қосу'],
 remoteDisconnect: ['断开系统遥控', 'Disconnect system remote', 'Отключить системный пульт', 'Відключити системний пульт', 'Жүйелік пультті ажырату'],
 remoteConnected: ['系统遥控已连接，可跨应用按键', 'System remote connected; cross-app keys are ready', 'Системный пульт подключён: кнопки работают в других приложениях', 'Системний пульт підключено: кнопки працюють в інших застосунках', 'Жүйелік пульт қосылды: басқа қолданбалардағы түймелер дайын'],
 remoteDisconnected: ['系统遥控未连接；桌面内仍可直接遥控', 'System remote is off; direct Home control still works', 'Системный пульт отключён; управление главным экраном доступно', 'Системний пульт відключено; керування головним екраном доступне', 'Жүйелік пульт өшірулі; басты экранды басқару әлі жұмыс істейді'],
 remoteAuthorization: ['连接未完成，请在电视上允许 ADB 调试后重试', 'Connection incomplete. Allow ADB debugging on the TV and retry', 'Подключение не завершено. Разрешите отладку ADB на ТВ и повторите', 'Підключення не завершено. Дозвольте налагодження ADB на ТБ і повторіть', 'Қосылу аяқталмады. Теледидарда ADB рұқсатын беріп, қайталаңыз']
};
for (const [key, translations] of Object.entries(remoteLabels)) {
 const entry = 'halo_' + key;
 KEYS.push(entry);
 for (const language of LANGS) {
  const text = translationFor(language, translations);
  TEXTS[language].push(text);
  I18N[language][entry] = text;
 }
}
for (const [key, translations] of Object.entries(updateLabels)) {
 const entry = 'halo_' + key;
 KEYS.push(entry);
 for (const language of LANGS) {
  const text = translationFor(language, translations);
  TEXTS[language].push(text);
  I18N[language][entry] = text;
 }
}
const recordingLabels = {
 recording: ['录屏', 'Screen recording'],
 recordingHint: ['把电视画面录下来，完成后直接下载到手机', 'Record the TV screen and download it to your phone'],
 recordingTitle: ['录屏', 'Screen recording'],
 recordingStart: ['开始录屏', 'Start recording'],
 recordingStop: ['停止并保存', 'Stop & save'],
 recordingStarting: ['正在启动…', 'Starting…'],
 recordingStopping: ['正在保存…', 'Saving…'],
 recordingConsent: ['请在电视上用遥控器确认“开始录制”', 'Confirm “Start recording” on the TV with the remote'],
 recordingLive: ['正在录屏', 'Recording'],
 recordingIdle: ['准备就绪', 'Ready'],
 recordingError: ['录屏未完成', 'Recording did not finish'],
 recordingNote: ['每次开始录屏，电视都会弹出系统授权框，需要用遥控器确认。第一版只录画面，不含声音，单次最长 30 分钟。', 'Each recording asks for Android’s screen-capture confirmation on the TV. This version records picture only, up to 30 minutes.'],
 recordingEmpty: ['还没有录像', 'No recordings yet'],
 recordingDownload: ['下载到手机', 'Download'],
 recordingPreview: ['预览', 'Preview'],
 recordingDelete: ['删除', 'Delete'],
 recordingConfirmDelete: ['删除这段录像？', 'Delete this recording?'],
 shotConfirmDelete: ['删除这张截屏？', 'Delete this screenshot?'],
 recordingDeleted: ['已删除', 'Deleted'],
 recordingDeleteFail: ['删除失败', 'Could not delete'],
 recordingFailStart: ['未能开始录屏，请检查电视连接', 'Could not start recording. Check the TV connection.'],
 recordingFailStop: ['未能停止录屏', 'Could not stop recording.'],
 recordingDone: ['录像已保存到电视，点“下载到手机”保存', 'Saved on the TV. Tap Download to save it to your phone.'],
 recordingProfile: ['画质', 'Quality'],
 recordingProfileHint: ['720p 默认最均衡；480p 60 帧更流畅；1080p 更清晰但帧率更低。', '720p is the balanced default. 480p60 is smoother; 1080p is sharper but slower.'],
 recordingSize: ['大小', 'Size'],
 recordingWhen: ['录制时间', 'Recorded'],
 recordingAudioOff: ['仅画面', 'Picture only'],
 recordingCancel: ['取消', 'Cancel'],
 recordingSaveHint: ['浏览器会保存到“下载”或“文件”；iPhone 可在文件中再存入相册。', 'Your browser saves it under Downloads or Files. On iPhone you can move it to Photos from Files.'],
 recordingViewKicker: ['LUNA TV · 开源电视桌面', 'LUNA TV · OPEN-SOURCE TV HOME'],
 recordingViewTitle1: ['你的最后一个', 'Your last'],
 recordingViewTitle2: ['电视桌面', 'TV home screen'],
 recordingViewDesc: ['把电视变成客厅里最舒服的一块屏幕。轻、快、安静，而且完全开源。', 'Make your TV the calmest screen in the room. Light, fast, quiet, and fully open source.'],
 recordingViewDownload: ['下载原片', 'Download original'],
 recordingViewFoot: ['录屏 · 仅画面 · Luna TV', 'Screen recording · Picture only · Luna TV'],
 recordingErrConsent: ['电视上取消了录屏授权', 'Screen capture was not allowed on the TV'],
 recordingErrEmpty: ['没有录到可播放的画面，请播放动态内容后重试', 'No playable frames were captured. Play moving content and try again'],
 recordingErrSpace: ['电视存储空间不足 250 MB', 'The TV has less than 250 MB free'],
 recordingErrStopped: ['录屏被系统结束', 'The system ended the recording'],
 recordingErrStart: ['电视未能启动录屏编码器', 'The TV could not start the recorder'],
 recordingErrGeneric: ['录屏未完成，请重试', 'The recording did not finish. Try again'],
 recordingViewFeature1: ['开源', 'Open source'],
 recordingViewFeature1Sub: ['全部代码公开', 'All code public'],
 recordingViewFeature2: ['无广告', 'No ads'],
 recordingViewFeature2Sub: ['只有你的桌面', 'Just your home'],
 recordingViewFeature3: ['轻量', 'Lightweight'],
 recordingViewFeature3Sub: ['为电视而优化', 'Built for TV'],
 recordingShotsTitle: ['截屏', 'Screenshots'],
 recordingShotsEmpty: ['还没有截屏。点上面的“截屏”按钮试试。', 'No screenshots yet. Tap Screenshot above.'],
 shotStart: ['截屏', 'Screenshot'],
 shotStarting: ['请稍候…', 'Please wait…'],
 shotConsent: ['等待电视确认', 'Confirm on TV'],
 shotSaving: ['截屏中…', 'Capturing…'],
 shotRequested: ['请在电视上确认截屏', 'Confirm the screenshot on your TV'],
 shotBusy: ['电视正在处理另一项截屏', 'The TV is already taking a screenshot'],
 shotNote: ['截屏也会在电视上请求一次授权，每次一张。', 'Each screenshot asks for confirmation on the TV.'],
 shotDuringRecord: ['先停止录屏，再截屏。', 'Stop recording before taking a screenshot.'],
 shotConsentHint: ['用遥控器在电视上点“立即开始”。', 'Use the remote to confirm on the TV.'],
 shotSavingHint: ['正在从电视取回这一帧画面…', 'Pulling one frame back from the TV…'],
 shotErrConsent: ['电视上取消了截屏授权', 'Screenshot permission was declined on the TV'],
 shotErrCapture: ['截屏没有完成，请重试', 'Could not capture the screen. Try again'],
 shotErrGeneric: ['截屏失败，请重试', 'Screenshot failed. Try again'],
};
for (const [key, translations] of Object.entries(recordingLabels)) {
 const entry = 'halo_' + key;
 KEYS.push(entry);
 for (const language of LANGS) {
  const text = translationFor(language, translations);
  TEXTS[language].push(text);
  I18N[language][entry] = text;
 }
}

const iconFiles={dashboard:'television',home:'squares-four',desktop:'sliders-horizontal',clock:'clock',looks:'image',family:'users',performance:'lightning',more:'gear',about:'info',upload:'cloud-arrow-up',updateApk:'arrow-clockwise',back:'caret-left',next:'caret-right',refresh:'arrow-clockwise',personalize:'clock',static:'image',live:'play',saver:'television',remote:'television',recording:'play'};
function icon(name){const i=el('img','halo-icon');i.src=base+'icons/'+(iconFiles[name]||'gear')+'.svg';i.alt='';i.width=24;i.height=24;return i;}
const pageIds=['dashboard','home','personalize','desktop','clock','looks','static','live','saver','gallery','family','performance','more','about','upload','updateApk','remote','recording'];
const page=id=>document.querySelector(`section[data-tab="${id}"]`);
for(const id of pageIds){if(!TABS.includes(id))TABS.push(id);if(!page(id)){const s=el('section');s.dataset.tab=id;s.hidden=true;$('main').append(s);}TITLES[id]='halo_'+({home:'apps',looks:'wallpapers',gallery:'browse',more:'moreSettings',upload:'uploadChoose'}[id]||id);}
$('nav').hidden=true;
const header=$('header');const title=$('#title');header.className='halo-header';header.replaceChildren();
const back=el('button','halo-back');back.type='button';back.append(icon('back'),el('span','',H('back')));back.onclick=()=>goBack();
const heading=el('div','halo-heading');heading.append(title);const subtitle=el('p','halo-subtitle',H('mobile'));heading.append(subtitle);
const status=el('span','halo-connected',H('deviceConnected'));status.setAttribute('role','status');header.append(back,heading,status);
const legacyBack=el('button');legacyBack.id='homeBack';legacyBack.hidden=true;legacyBack.onclick=()=>{arrView=null;renderArrange('back');};header.append(legacyBack);
const footer=el('footer','halo-footer');footer.append(el('div','',H('syncHint')),el('div','',H('shortAttribution')));$('main').append(footer);
const oldLooks=page('looks');const legacy=el('div');legacy.hidden=true;legacy.id='halo-legacy';$('main').append(legacy);
while(oldLooks.firstChild)legacy.append(oldLooks.firstChild);
const moreLegacy=page('more');while(moreLegacy.firstChild)legacy.append(moreLegacy.firstChild);
function card(label){const c=el('div','halo-card');if(label)c.append(el('h2','',H(label)));return c;}
function routeRow(id,label,hint,iconName){const b=el('button','halo-route');b.type='button';b.append(icon(iconName||id));const text=el('span','halo-route-text');text.append(el('b','',H(label)));if(hint)text.append(el('small','',H(hint)));b.append(text,icon('next'));b.lastChild.classList.add('halo-chevron');b.onclick=()=>show(id);return b;}
function group(...rows){const g=el('div','halo-group');g.append(...rows);return g;}
const dashboard=page('dashboard');const previewHeading=el('div','halo-section-heading');previewHeading.append(el('h2','',H('myDesktop')));const adjust=el('button','halo-adjust');adjust.append(el('span','',H('adjust')),icon('next'));adjust.onclick=()=>show('personalize');previewHeading.append(adjust);
const previewButton=el('button','halo-tv-preview');previewButton.type='button';previewButton.setAttribute('aria-label',H('refreshPreview'));const preview=el('img');preview.alt=H('myDesktop');preview.hidden=true;preview.decoding='async';previewButton.append(preview);previewButton.onclick=()=>refreshPreview(true);
const previewNote=el('p','halo-preview-note');previewNote.hidden=true;
const uploadButton=el('button','halo-upload-main');uploadButton.append(icon('upload'),el('span','',H('uploadMedia')));uploadButton.onclick=()=>show('upload');
const pushButton = el('button','halo-upload-main halo-upload-apk');
pushButton.type = 'button';
pushButton.append(icon('updateApk'), el('span','',H('updateApk')));
pushButton.onclick = () => show('updateApk');
const lite = window.haloLite === true;
if (lite) {
 const wording = {
  simpleClock: ['时钟', 'Clock', 'Часы', 'Годинник', 'Сағат'],
  live: ['本地视频屏保', 'Local video screensaver', 'Локальное видео', 'Локальне відео', 'Жергілікті бейне'],
  wallpapersHint: ['必应图片、本地照片与屏保', 'Bing, local photos and screensavers', 'Bing, фото и заставка', 'Bing, фото й заставка', 'Bing, фото және экран сақтағыш'],
  moreHint: ['声音、诊断与关于', 'Sound, diagnostics and about', 'Звук, диагностика и сведения', 'Звук, діагностика й відомості', 'Дыбыс, диагностика және ақпарат'],
  performance: ['声音与诊断', 'Sound and diagnostics', 'Звук и диагностика', 'Звук і діагностика', 'Дыбыс және диагностика'],
 };
 for (const [key, values] of Object.entries(wording)) LANGS.forEach(lang => { I18N[lang]['halo_' + key] = lang === 'zh-Hant' ? toTraditional(values[0]) : values[updateLanguages.indexOf(lang)] || values[1]; });
}
const uploadActions = el('div','halo-home-uploads');
uploadActions.append(uploadButton);
uploadActions.append(pushButton);
dashboard.append(previewHeading,previewButton,previewNote,uploadActions,el('h2','halo-section-label',H('manageTv')),group(routeRow('personalize','personalize','personalizeHint'),routeRow('looks','wallpapers','wallpapersHint'),routeRow('home','apps','appsHint'),routeRow('family','family','familyHint'),routeRow('remote','remote','remoteHint','remote'),routeRow('recording','recording','recordingHint','recording')),group(routeRow('more','moreSettings','moreHint')));
page('personalize').append(group(routeRow('desktop','desktop','plate'),routeRow('clock','clock','personalizeHint')),el('p','halo-note',H('savedHint')));
page('more').append(group(routeRow('performance','performance','moreHint'),routeRow('about','about','shortAttribution')));
const langRow=$('#lang').closest('.list');if(langRow)langRow.hidden=true;page('more').append(el('p','halo-note',H('privacy')));
// Keep weather geocoding, diagnosis, arrangement, and upload handlers from the existing engine.
const weatherSwitch=$('#swWeather');weatherSwitch.closest('label').hidden=true;
const weatherBox=weatherSwitch.closest('.list');const weatherTitle=weatherBox.previousElementSibling;weatherTitle.textContent=H('weatherCity');weatherTitle.className='halo-section-label';page('clock').append(weatherTitle,weatherBox,$('#wxHint'),$('#cityStatus'));window.haloAuthorizeWeather=()=>authorize();
const diagTitle=$('#diagBtn').closest('.list').previousElementSibling;diagTitle.textContent=H('diagnostics');diagTitle.className='halo-section-label';page('performance').append(diagTitle,$('#diagBtn').closest('.list'),$('#diag'),$('#diagActions'));
const about=card();about.append(el('p','',H('attribution')),el('p','',H('free')),el('h2','',H('gallerySource')),el('p','',H('bingNotice')));if(!lite)about.append(el('p','',H('videoNotice')));for(const url of ['https://github.com/pengchujin/aerial-tv','https://github.com/ygnstudio/bing_wallpaper_archive',...(!lite?['https://github.com/theothernt/AerialViews']:[])]){const a=el('a','',url);a.href=url;a.target='_blank';a.rel='noopener';const p=el('p');p.append(a);about.append(p);}page('about').append(about);
const settingRoots={};for(const id of ['desktop','clock','saver','live','performance']){const root=card();root.id='halo-settings-'+id;settingRoots[id]=root;page(id).prepend(root);}
const opt=(v,k)=>[v,H(k)];
const fields={desktop:[['oneRowHome','layout',[opt(true,'single'),opt(false,'double')]],['homeColumns','columns',[[4,'4'],[5,'5'],[6,'6']]],['peekNextRow','peek'],['showAllNames','names'],['plateStyle','plate',[opt(0,'frosted'),opt(1,'liquid'),opt(2,'none')]],['focusStyle','focus',[opt('high_contrast','contrast'),opt('standard','standard'),opt('liquid_slide','slide'),opt('classic_glass_slide','classicSlide')]],['clockTextColor','color',[opt(0,'white'),opt(1,'gray'),opt(2,'black')]],['settingsIconPosition','iconPosition',[opt(0,'leftCorner'),opt(1,'right'),opt(2,'corner')]],['settingsIconVisibility','visibility',[opt(0,'always'),opt(1,'fade'),opt(2,'hidden')]]],clock:[['clockPosition','clockPosition',[opt(0,'left'),opt(1,'right'),opt(2,'center'),opt(3,'statusbar')]],['clockSizeMode','clockSize',[opt(0,'normal'),opt(1,'large'),opt(2,'bold')]],['clock24Hour','format',[opt(true,'h24'),opt(false,'h12')]],['showHomeGreeting','greetingShown'],['showHomeTime','timeShown'],['showHomeDate','dateShown'],['showWeather','weatherShown'],['showLunarDate','lunar'],['showDeviceCapacity','capacity']],saver:[['screensaverMinutes','saverStart',[opt(0,'never'),...[2,5,10,20].map(n=>[n,n+' '+H('min')])]],['backStartsScreensaver','backSaver'],['flipClock24Hour','flipFormat',[opt(true,'h24'),opt(false,'h12')]],['flipClockSeconds','seconds'],['flipClockSecondsStyle','secondsStyle',[opt(0,'numericSeconds'),opt(1,'blinkingColon')]],['screensaverClock','saverClock'],['aerialQuality','quality',[opt('auto','auto'),['1080p','1080p'],['4k','4K'],['dolby_vision','4K Dolby Vision']]]],live:[['videoWallpaperMuted','mute'],['videoWallpaperFit','fit'],['wallpaperAlwaysMoves','motion']],performance:[['effects','effects',[opt('lite','smooth'),opt('auto','balanced'),opt('full','visual')]],['uiSounds','sound',[opt('tv','tv'),opt('aerial','halo'),opt('soft','soft'),opt('crystal','crystal'),opt('off','off')]],['autoCleanIdle','idleClean']]};
if (lite) {
  fields.desktop = fields.desktop.filter(([key]) => !key.startsWith('settingsIcon'));
  fields.desktop.find(([key]) => key === 'plateStyle')[2] = [opt(0,'frosted'), opt(2,'none')];
  fields.desktop.find(([key]) => key === 'focusStyle')[2] = [opt('high_contrast','contrast'), opt('standard','standard'), opt('classic_glass_slide','classicSlide')];
  fields.clock.find(([key]) => key === 'clock24Hour').splice(0, 3, 'clockHours', 'format', [opt('system','auto'), opt('24','h24'), opt('12','h12')]);
  fields.saver = fields.saver.filter(([key]) => key !== 'aerialQuality');
  fields.performance = [['uiSounds','sound',[opt('tv','tv'),opt('aerial','halo'),opt('soft','soft'),opt('off','off')]],['autoCleanIdle','idleClean']];
  fields.live = [];
}
let saving=false;
async function save(path,body){if(saving)return false;saving=true;try{let result=await api(path,body);if(result.kidsLocked&&await authorize())result=await api(path,body);if(result.saved===false||result.kidsLocked){take(result);toast(H('failed'),true);return false;}take(result);toast(H('saved'));return true;}catch(e){toast(H('failed'),true);return false;}finally{saving=false;}}
function settingRow(key,label,options){const row=el('label','halo-row');row.append(el('span','',H(label)));const input=el(options?'select':'input');input.dataset.haloKey=key;if(options){for(const [value,text]of options){const o=el('option','',text);o.value=String(value);input.append(o);}input.value=String(state.halo[key]);}else{input.type='checkbox';input.checked=state.halo[key]===true;}input.onchange=async()=>{input.disabled=true;const value=options?input.value:String(input.checked);const ok=await save('api/halo/settings',{key,value});if(!ok){if(options)input.value=String(state.halo[key]);else input.checked=!!state.halo[key];}input.disabled=false;};row.append(input);return row;}
let settingsStamp='';function renderSettings(){if(!state||!state.halo)return;apkBuild.textContent=H('updateApkCurrent')+': Luna TV '+(state.halo.version||'')+' · '+(state.halo.edition||(lite?'Lite':''));if(state.halo.distribution)apkBuild.textContent+=' · '+state.halo.distribution;if(state.halo.bridge)apkHelp.textContent=(document.documentElement.lang||'').startsWith('zh')?'过渡版可推送同类型的新版安装包或官方签名的对应独立版。独立版安装后需要重新配置默认桌面和守护，其他应用不能推送。':'The bridge accepts its matching Luna TV update or officially signed Independent edition. Configure Home and guard again in the new app. Other apps are rejected.';const stamp=JSON.stringify(state.halo)+state.screensaver;if(stamp===settingsStamp)return;settingsStamp=stamp;for(const [id,defs] of Object.entries(fields)){const root=settingRoots[id];root.querySelectorAll('.halo-row').forEach(n=>n.remove());for(const f of defs){if(id==='saver'&&((f[0].startsWith('flipClock')&&state.screensaver!=='flip_clock')||(f[0]==='aerialQuality'&&state.screensaver!=='aerial')||(f[0]==='flipClockSecondsStyle'&&!state.halo.flipClockSeconds)))continue;root.append(settingRow(...f));}}status.textContent=H('deviceConnected');status.classList.remove('offline');}
// The original family form predates Luna TV quizzes and elders' independent app list.
renderKids=()=>{};
let familyKind='kids',familyStamp='',familyDirty=false;const familyRoot=card('family');familyRoot.oninput=()=>{familyDirty=true;};page('family').append(familyRoot);
let authResolve=null;
const engineCloseSheet=closeSheet,engineOpenSheet=openSheet;
function stopSheetMedia(){document.querySelectorAll('#sheetBody video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});}
openSheet=function(build){stopSheetMedia();engineOpenSheet(build);};
closeSheet=function(){stopSheetMedia();if(authResolve){authResolve(false);authResolve=null;}engineCloseSheet();};
async function authorize(){if(!state.kids.pinSet){toast(H('needPin'),true);return false;}return new Promise(resolve=>{authResolve=resolve;openSheet(body=>{body.append(el('h2','',H('authorize')));const form=el('form','halo-pin-form');const input=el('input');input.type='password';input.autocomplete='off';input.maxLength=4;input.setAttribute('aria-label',H('authorize'));input.inputMode=state.kids.pinArrows?'text':'numeric';input.readOnly=state.kids.pinArrows;form.append(input);if(state.kids.pinArrows){const arrows=el('div','halo-actions');for(const[code,label]of [['U','up'],['D','down'],['L','directionLeft'],['R','directionRight']]){const b=el('button','halo-action secondary',H(label));b.type='button';b.onclick=()=>{if(input.value.length<4)input.value+=code;};arrows.append(b);}form.append(arrows);}const verify=el('button','halo-action',H('verify'));verify.type='submit';form.append(verify);form.onsubmit=async e=>{e.preventDefault();if(input.value.length!==4)return;verify.disabled=true;try{await kidsUnlock(input.value);if(kidsPin){authResolve=null;engineCloseSheet();resolve(true);}else input.value='';}finally{verify.disabled=false;}};body.append(form);const cancel=el('button','halo-action secondary',t('cancel'));cancel.onclick=()=>closeSheet();body.append(cancel);setTimeout(()=>{if(!input.readOnly)input.focus();},200);});});}
function numberField(root,label,value,max=1440){const row=el('label','halo-row');row.append(el('span','',H(label)));const input=el('input');input.type='number';input.min='0';input.max=String(max);input.step='1';input.value=String(value);row.append(input);root.append(row);return input;}
function renderFamily(force){if(!state)return;const k=state.kids||{};const stamp=JSON.stringify(k)+familyKind+!!kidsPin;if(!force&&(stamp===familyStamp||familyDirty))return;if(familyRoot.contains(document.activeElement)&&!force)return;familyDirty=false;familyStamp=stamp;familyRoot.replaceChildren();const help=el('details','halo-help');help.append(el('summary','',H('rulesHint')),el('p','',H('familyNote')));familyRoot.append(help);
 const tabs=el('div','halo-actions');for(const kind of ['kids','elders']){const b=el('button','halo-action'+(familyKind===kind?'':' secondary'),H(kind));b.onclick=()=>{familyKind=kind;renderFamily(true);};tabs.append(b);}familyRoot.append(tabs);
 const info=el('p','',H(k.active?'active':'inactive')+(k.active?' · '+H(k.kind):''));familyRoot.append(info);const auth=el('button','halo-action secondary',H('authorize'));auth.onclick=authorize;familyRoot.append(auth);if(!k.pinSet)familyRoot.append(el('p','halo-note',H('needPin')));
 const form=el('form');const values={};if(familyKind==='kids'){values.weekday=numberField(form,'weekdays',k.weekdayMinutes||0);values.weekend=numberField(form,'weekends',k.weekendMinutes||0);const timeRow=el('label','halo-row');timeRow.append(el('span','',H('end')));values.end=el('input');values.end.type='time';values.end.value=k.endMinute?minClock(k.endMinute).padStart(5,'0'):'';timeRow.append(values.end);form.append(timeRow);values.breakEvery=numberField(form,'every',k.breakEvery||0);values.quizRewardMax=numberField(form,'reward',k.quizRewardMax||10,120);values.quizRewardMax.min='1';}else values.elderReminderMinutes=numberField(form,'reminder',k.elderReminderMinutes||0);
 form.append(el('h2','halo-online-title',H('allowed')));const checks=el('div','halo-checks');const selected=new Set((familyKind==='kids'?k.kidsAllowed:k.eldersAllowed)||[]);for(const item of k.candidates||[]){const l=el('label');const check=el('input');check.type='checkbox';check.value=item.key;check.checked=selected.has(item.key);l.append(check,el('span','',item.label));checks.append(l);}form.append(checks);
 async function config(enter){if(!kidsPin){await authorize();if(!kidsPin)return;}if(!form.reportValidity())return;const body={editOnly:enter?'0':'1',kind:familyKind,allowed:[...checks.querySelectorAll('input:checked')].map(n=>n.value).join('\n'),enabled:enter?'1':(k.enabled?'1':'0')};for(const [key,input]of Object.entries(values)){if(key==='end'){body.end=input.value?String(Number(input.value.slice(0,2))*60+Number(input.value.slice(3))):'0';}else body[key]=input.value;}if(await save('api/kids/config',body)){if(enter)await save('api/kids/start',{});renderFamily(true);}}
 const actions=el('div','halo-actions');const submit=el('button','halo-action',H('saveRules'));submit.type='submit';form.onsubmit=e=>{e.preventDefault();config(false);};actions.append(submit);const enter=el('button','halo-action secondary',H('enter'));enter.type='button';enter.onclick=()=>config(true);actions.append(enter);if(k.active){const leave=el('button','halo-action secondary',H('leave'));leave.type='button';leave.onclick=async()=>{if(!kidsPin)await authorize();if(kidsPin)await save('api/kids/leave',{});};actions.append(leave);}form.append(actions);familyRoot.append(form);
}

function rotation(root,type){const holder=el('div','halo-inline');holder.append(el('span','',H('rotation')));const select=el('select');const key=type==='bing'?'bingMinutes':'videoMinutes';for(const [v,k]of [[0,'never'],[1440,'daily'],[-1,'onHome'],['custom','custom']]){const o=el('option','',H(k));o.value=String(v);select.append(o);}const current=state.halo[key];select.value=[0,1440,-1].includes(current)?String(current):'custom';const n=el('input');n.type='number';n.min='1';n.max='10080';n.value=String(current>0?current:60);n.style.width='90px';n.hidden=select.value!=='custom';select.onchange=()=>n.hidden=select.value!=='custom';const b=el('button','halo-action',H('confirm'));b.onclick=async()=>{if(select.value==='custom'&&!n.reportValidity())return;b.disabled=true;await save('api/halo/settings',{key,value:select.value==='custom'?n.value:select.value});b.disabled=false;};holder.append(select,n,b);root.append(holder);}
async function loadGallery(){const generation=++galleryGeneration;galleryHost.replaceChildren(el('p','',H('loading')));try{let data;if(galleryType==='bing')data=await api('api/halo/bing?page='+galleryPage+'&category='+encodeURIComponent(category));else{if(!allVideos.length)allVideos=(await api('api/halo/videos')).items;const filtered=allVideos.filter(v=>!category||v.category===category);data={items:filtered.slice(galleryPage*24,galleryPage*24+24),total:filtered.length,categories:[...new Set(allVideos.map(v=>v.category))]};}if(generation!==galleryGeneration||tab!=='gallery')return;galleryHost.replaceChildren();galleryHost.append(el('p','halo-note',H(galleryType==='bing'?'bingNotice':'videoNotice')));if(!lite)rotation(galleryHost,galleryType);const filters=el('div','halo-actions');const select=el('select');const option=el('option','',H('all'));option.value='';select.append(option);for(const c of data.categories||[]){if(!c)continue;const o=el('option','',c);o.value=c;select.append(o);}select.value=category;select.onchange=()=>{category=select.value;galleryPage=0;loadGallery();};filters.append(select);galleryHost.append(filters);const grid=el('div','halo-gallery');for(const item of data.items){const b=el('button');const image=el('img');image.loading='lazy';image.decoding='async';image.src=item.thumbnail||item.preview;image.alt='';b.append(image,el('span','',item.title||item.label));b.onclick=()=>previewOnline(item,galleryType);grid.append(b);}galleryHost.append(grid);if(!data.items.length)galleryHost.append(el('p','',H('noItems')));const actions=el('div','halo-actions');for(const [delta,key]of [[-1,'prev'],[1,'next']]){const b=el('button','halo-action secondary',H(key));b.disabled=delta<0?galleryPage===0:(galleryPage+1)*24>=data.total;b.onclick=()=>{galleryPage+=delta;loadGallery();};actions.append(b);}galleryHost.append(actions);}catch(e){if(generation!==galleryGeneration)return;const retry=el('button','halo-action secondary',H('retry'));retry.onclick=loadGallery;galleryHost.replaceChildren(retry);}}
async function previewOnline(item,type){openSheet(body=>{body.append(el('h2','',item.title||item.label));const img=el('img','halo-preview');img.src=item.thumbnail||item.preview;img.alt=item.title||item.label;body.append(img,el('p','foot',item.credit||H('videoNotice')));const actions=el('div','halo-actions');const button=(label,fn)=>{const b=el('button','halo-action',H(label));b.onclick=async()=>{b.disabled=true;await fn();b.disabled=false;};actions.append(b);};if(type==='bing'){button('preview',async()=>{try{const original=await api('api/halo/bing/original?date='+item.date);if(img.isConnected)img.src=original.url;}catch(e){toast(H('retry'),true);}});button('apply',()=>save('api/halo/bing/apply',{date:item.date}));}else {button('preview',async()=>{const existing=body.querySelector('video.halo-preview');if(existing){await existing.play().catch(()=>{});return;}const video=el('video','halo-preview');video.controls=true;video.preload='none';video.playsInline=true;video.muted=true;video.src=item.url;img.replaceWith(video);await video.play().catch(()=>{});});button('useVideo',()=>save('api/halo/video',{id:item.id}));}body.append(actions);});}

// Focused media subpages: no long mixed list and no sideways navigation.
page('looks').append(group(routeRow('static','static','localPhotos'),routeRow('live','live','localVideos'),routeRow('saver','saverChoice','saverStart')));
const languageRow=routeRow('language','languageLabel',null,'more');languageRow.querySelector('.halo-route-text').append(el('small','',NAMES[LANG]||LANG));languageRow.onclick=()=>openLanguageSheet();page('looks').append(group(languageRow));
const galleryHost=el('div');page('gallery').append(galleryHost);let galleryGeneration=0,galleryType='',galleryPage=0,category='',allVideos=[];
function onlineRow(type){const row=routeRow('gallery',type==='bing'?'onlineImages':'onlineVideos','browse',type==='bing'?'looks':'live');row.onclick=()=>{galleryType=type;galleryPage=0;category='';show('gallery');loadGallery();};return row;}
page('static').prepend(group(onlineRow('bing')));if(!lite)page('live').prepend(group(onlineRow('video')));
const localPhotoRoot=card('localPhotos');const localPhotoGrid=el('div','grid');localPhotoRoot.append(localPhotoGrid);page('static').append(localPhotoRoot);
const photoInput=el('input');photoInput.type='file';photoInput.accept='image/*';photoInput.multiple=true;photoInput.hidden=true;photoInput.onchange=e=>{sendPhotos([...e.target.files]);photoInput.value='';};$('main').append(photoInput);
function photoUpload(){const b=el('button','halo-action');b.append(icon('upload'),el('span','',H('addPhotos')));b.onclick=()=>photoInput.click();return b;}
page('static').insertBefore(photoUpload(),localPhotoRoot);
const saverTitle=$('#ss').previousElementSibling;saverTitle.hidden=true;page('saver').prepend($('#ss'));page('saver').append($('#ssFoot'));$('#ssTimeBox').hidden=true;
if(!lite){const bingButton=$('#ss [data-mode="photos"]').cloneNode(true);bingButton.dataset.mode='bing_online';bingButton.querySelector('.txt').replaceChildren(el('span','',H('onlineImages')));bingButton.onclick=async()=>{await save('api/screensaver',{mode:'bing_online'});};$('#ss').append(bingButton);for(const[mode,label]of [['aerial','onlineVideo'],['photos','localPhotos'],['videos','localVideos']]){const b=$('#ss [data-mode="'+mode+'"]');b.querySelector('.txt>span').textContent=H(label);}}else {
 $('#ss [data-mode="aerial"]').remove();
 const clockButton = $('#ss [data-mode="flip_clock"]').cloneNode(true);
 clockButton.dataset.mode = 'clock';
 clockButton.querySelector('.txt>span').textContent = (lite ? H('simpleClock') : t('ss_clock'));
 $('#ss').append(clockButton);
}document.querySelectorAll('#ss [data-mode]').forEach(b=>b.onclick=()=>save('api/screensaver',{mode:b.dataset.mode}));
page('live').append($('#videos'));
const uploadGroup=group();const choosePhotos=routeRow('static','addPhotos','photoHint','static');choosePhotos.onclick=()=>photoInput.click();const chooseVideo=routeRow('live','addVideo','videoHint','live');chooseVideo.onclick=()=>$('#videoFile').click();uploadGroup.append(choosePhotos,chooseVideo);page('upload').append(uploadGroup,el('p','halo-note',H('mediaHint')));
const apkCard = card();
apkCard.classList.add('halo-apk-card');
const apkForm = el('form');
const apkInput = el('input');
apkInput.type = 'file';
apkInput.accept = '.apk,application/vnd.android.package-archive';
apkInput.required = true;
apkInput.setAttribute('aria-label', H('updateApk'));
const apkSend = el('button','halo-action',H('updateApkSend'));
apkSend.type = 'submit';
const apkStatus = el('p','halo-note');
apkStatus.setAttribute('role','status');
apkForm.append(apkInput, apkSend);
const apkBuild = el('p','halo-note');
const apkHelp=el('p','',H('updateApkHelp'));apkCard.append(apkBuild,apkHelp,apkForm,apkStatus);
page('updateApk').append(apkCard);

const remoteCard=card();remoteCard.classList.add('remote-card');
const remoteNote=el('p','halo-note');
let remoteBusy=false;
function remoteFailText(msg){
 if(msg==='locked') return H('remoteLocked');
 if(msg==='ime_not_focused'||msg==='commit_failed'||msg==='invalid_text') return H('remoteNotFocused');
 if(msg==='secure_settings_denied') return H('remoteSecureDenied');
 if(msg==='guard_off') return H('remoteGuardText');
 if(msg==='guard_failed') return H('remoteNotFocused');
 if(msg==='authorization_required'||msg==='adb_disconnected'||msg==='adb_failed') return H('remoteAuthorization');
 return H('remoteFailed');
}
async function remoteCommand(cmd,value){
 if(remoteBusy)return false;
 remoteBusy=true;
 try{
  const res=await api('api/halo/remote/command',{cmd,value:value||''});take(res);
  if(res.saved){if(cmd==='inputText')toast(H('remoteSent'));return true;}
  toast(remoteFailText(res.remoteMessage),true);return false;
 }catch(e){toast(H('remoteFailed'),true);return false;}
 finally{remoteBusy=false;if(tab==='remote')renderRemote();}
}
const remoteIconPaths={
 up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 volumeUp:'<path d="M11 4 5 9H2v6h3l6 5Z"/><path d="M15 8q6 4 0 8m3-11q9 7 0 14"/>',
 volumeDown:'<path d="M11 4 5 9H2v6h3l6 5Z"/><path d="M16 12h5"/>',
 back:'<path d="m14 5-7 7 7 7"/>',home:'<path d="m3 11 9-8 9 8M5 10v10h14V10"/>',menu:'<path d="M5 7h14M5 12h14M5 17h14"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 13h10M6 16h12"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5Z"/><path d="m16 9 5 5m0-5-5 5"/>',power:'<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>'
};
function remoteIcon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.innerHTML=remoteIconPaths[name]||remoteIconPaths.menu;return svg;}
function remoteButton(cmd,label,glyph,action){
 const b=el('button','remote-action');b.type='button';b.append(remoteIcon(glyph),el('span','',label));b.onclick=action||(()=>remoteCommand(cmd));return b;
}
const dpad=el('div','remote-dpad');dpad.setAttribute('aria-label',H('remote'));
for(const [cmd,cls] of [['up','remote-up'],['left','remote-left'],['ok','remote-ok'],['right','remote-right'],['down','remote-down']]){
 const b=el('button','remote-key '+cls);b.type='button';if(cmd==='ok')b.textContent=H('remoteOk');else b.append(remoteIcon(cmd));b.onclick=()=>remoteCommand(cmd);dpad.append(b);
}
function openRemoteText(){
 openSheet(body=>{
  body.append(el('h2','',H('remoteSendText')),el('p','halo-note',H('remoteTextHint')));
  const form=el('form','remote-text');const input=el('textarea');input.maxLength=2000;input.rows=5;input.placeholder=H('remoteTextPlaceholder');
  const send=el('button','halo-action',H('remoteSendText'));send.type='submit';const cancel=el('button','halo-action secondary',t('cancel'));cancel.type='button';cancel.onclick=closeSheet;
  const actions=el('div','remote-text-actions');actions.append(send,cancel);form.append(input,actions);body.append(form);
  form.onsubmit=async event=>{event.preventDefault();const text=input.value.trim();if(!text)return;send.disabled=true;const ok=await remoteCommand('inputText',text);send.disabled=false;if(ok){input.value='';closeSheet();}};
  setTimeout(()=>input.focus(),250);
 });
}
const remoteActions=el('div','remote-actions');
remoteActions.append(
 remoteButton('volumeUp',H('remoteVolumeUp'),'volumeUp'),remoteButton('back',H('back'),'back'),remoteButton('home',H('remoteHome'),'home'),remoteButton('menu',H('remoteMenu'),'menu'),
 remoteButton('volumeDown',H('remoteVolumeDown'),'volumeDown'),remoteButton('',H('remoteSendText'),'keyboard',openRemoteText),remoteButton('volumeMute',H('remoteMute'),'mute'),remoteButton('power',H('remotePower'),'power')
);
const remoteSystem=el('div','remote-system');const remoteSystemText=el('p','',H('remoteSystemHint'));const remoteSystemButton=el('button','halo-action secondary');remoteSystemButton.type='button';
remoteSystemButton.onclick=()=>{const enabled=!!(state.remote&&state.remote.adbEnabled);remoteCommand(enabled?'adbDisconnect':'adbConnect',enabled?'':'5555');};
remoteSystem.append(remoteSystemText,remoteSystemButton);
remoteCard.append(remoteNote,dpad,remoteActions,remoteSystem);page('remote').append(remoteCard);
function renderRemote(){
 const r=state.remote||{};
 remoteNote.textContent=r.adbReady?H('remoteConnected'):H('remoteDisconnected');
 remoteSystemButton.textContent=H(r.adbEnabled?'remoteDisconnect':'remoteConnect');
 remoteSystemButton.disabled=remoteBusy;
}

/* Recording tab: the TV records, this page only asks and then downloads the result. */
const recordingCard=card('recordingTitle');
const recordStatus=el('div','record-live');
const recordDot=el('span','record-dot');
const recordStatusBody=el('div','record-live-text');
const recordStatusTitle=el('b');
const recordStatusSub=el('small');
recordStatusBody.append(recordStatusTitle,recordStatusSub);
recordStatus.append(recordDot,recordStatusBody);
const recordProfiles=el('div','record-profiles');
const recordAction=el('button','halo-action record-action');
recordAction.type='button';
const shotAction=el('button','halo-action record-shot');
shotAction.type='button';
const recordActionRow=el('div','record-action-row');
recordActionRow.append(recordAction,shotAction);
const shotHint=el('small','record-shot-hint');
const recordNote=el('p','halo-note',H('recordingNote'));
recordingCard.append(recordStatus,recordProfiles,recordActionRow,shotHint,recordNote);
const recordListCard=card();
const recordList=el('div','record-list');
recordListCard.append(recordList);
const shotCard=card('recordingShotsTitle');
const shotGrid=el('div','shot-grid');
const shotEmpty=el('p','record-empty',H('recordingShotsEmpty'));
shotCard.append(shotGrid,shotEmpty);
page('recording').append(recordingCard,recordListCard,shotCard,el('p','halo-note',H('recordingSaveHint')));

let recordState=null,recordProfile='balanced',recordProfilePinned=false,recordBusy=false,recordLoading=false;
let shotState={phase:'idle',items:[],error:''},shotBusy=false,shotLoading=false;
function recordErrorText(){
 const code=(recordState&&recordState.error)||'';
 if(code==='consent_denied')return H('recordingErrConsent');
 if(code==='empty_recording'||code==='recorder_stop_failed')return H('recordingErrEmpty');
 if(code==='no_space')return H('recordingErrSpace');
 if(code==='projection_stopped'||code==='service_destroyed')return H('recordingErrStopped');
 if(code==='record_start_failed'||code==='projection_unavailable'||code==='virtual_display_failed'||code==='service_start_failed')return H('recordingErrStart');
 return H('recordingErrGeneric');
}
function fmtBytes(n){
 if(!n)return '0 MB';
 if(n>=1<<30)return (n/(1<<30)).toFixed(2)+' GB';
 return (n/(1<<20)).toFixed(n<10*(1<<20)?1:0)+' MB';
}
function fmtDuration(ms){
 const total=Math.max(0,Math.floor((ms||0)/1000));
 const m=Math.floor(total/60),s=String(total%60).padStart(2,'0');
 return m+':'+s;
}
function fmtWhen(ms){
 try{return new Date(ms).toLocaleString();}catch(e){return '';}
}
function profileLabel(key){
 const all=(recordState&&recordState.profiles)||[{key:'balanced',label:'720p'},{key:'smooth',label:'480p60'},{key:'clear',label:'1080p'}];
 const p=all.find(x=>x.key===key);
 return p?p.label:key;
}
async function recordApi(path,body){
 let result=await api(path,body);
 if(result.kidsLocked&&await authorize())result=await api(path,body);
 return result;
}
async function loadRecording(){
 if(recordLoading)return;
 recordLoading=true;
 try{recordState=await api('api/halo/recording/status');if(!recordProfilePinned&&recordState.profile)recordProfile=recordState.profile;renderRecording();}
 catch(e){if(tab==='recording'){recordStatusTitle.textContent=H('recordingError');recordStatusSub.textContent=H('recordingFailStart');}}
 finally{recordLoading=false;}
}
function recordProfileButtons(){
 recordProfiles.replaceChildren();
 const phase=(recordState&&recordState.phase)||'idle';
 if(phase==='recording'||phase==='starting'||phase==='stopping'||phase==='waiting_consent')return;
 const all=(recordState&&recordState.profiles)||[{key:'balanced',label:'720p'},{key:'smooth',label:'480p60'},{key:'clear',label:'1080p'}];
 for(const p of all){
  const b=el('button','record-profile'+(p.key===recordProfile?' selected':''),p.label);
  b.type='button';b.onclick=()=>{recordProfile=p.key;recordProfilePinned=true;recordProfileButtons();};recordProfiles.append(b);
 }
 recordProfiles.append(el('small','record-profile-hint',H('recordingProfileHint')));
}
function renderRecording(){
 if(!recordState)return;
 const phase=recordState.phase||'idle';
 const live=phase==='recording',waiting=phase==='waiting_consent';
 recordDot.classList.toggle('live',live||phase==='starting');
 recordStatus.classList.toggle('is-live',live);
 recordStatusTitle.textContent=live?H('recordingLive'):waiting?H('recordingConsent'):phase==='starting'?H('recordingStarting'):phase==='stopping'?H('recordingStopping'):phase==='error'?recordErrorText():H('recordingIdle');
 if(live)recordStatusSub.textContent=profileLabel(recordState.profile)+' · '+fmtDuration(recordState.elapsedMs)+' · '+fmtBytes(recordState.size);
 else if(waiting)recordStatusSub.textContent=profileLabel(recordState.profile)+' · '+H('recordingAudioOff');
 else if(phase==='error')recordStatusSub.textContent=H('recordingAudioOff');
 else recordStatusSub.textContent=profileLabel(recordProfile)+' · '+H('recordingAudioOff');
 recordProfileButtons();
 recordAction.classList.toggle('record-stop',live);
 const shotPending=!!(shotState&&(shotState.phase==='waiting_consent'||shotState.phase==='saving'));
 recordAction.disabled=recordBusy||shotPending||phase==='starting'||phase==='stopping';
 if(live)recordAction.textContent=H('recordingStop');
 else if(waiting)recordAction.textContent=H('recordingCancel');
 else if(phase==='starting'||phase==='stopping')recordAction.textContent=H(phase==='starting'?'recordingStarting':'recordingStopping');
 else recordAction.textContent=H('recordingStart');
 recordAction.onclick=async()=>{
  if(recordBusy)return;
  recordBusy=true;recordAction.disabled=true;
  try{
   if(live){const r=await recordApi('api/halo/recording/stop',{});recordState=r;if(!r.ok)toast(H('recordingFailStop'),true);}
   else if(waiting){recordState=await recordApi('api/halo/recording/cancel',{});}
   else {const r=await recordApi('api/halo/recording/start?profile='+encodeURIComponent(recordProfile),{profile:recordProfile});recordState=r;if(r.profile)recordProfile=r.profile;recordProfilePinned=true;if(!r.ok)toast(H('recordingFailStart'),true);}
  }catch(e){toast(H('recordingFailStart'),true);}
  finally{recordBusy=false;renderRecording();}
 };
 renderRecordingFiles();
 renderShots();
}
function shotErrorText(){
 const code=(shotState&&shotState.error)||'';
 if(code==='consent_denied')return H('shotErrConsent');
 if(code==='screenshot_timeout'||code==='screenshot_start_failed'||code==='screenshot_save_failed'||code==='shot_service_failed')return H('shotErrCapture');
 return H('shotErrGeneric');
}
function renderShots(){
 if(!shotState)return;
 const phase=shotState.phase||'idle';
 const busy=phase==='waiting_consent'||phase==='saving';
 const recordingLive=!!(recordState&&(recordState.phase==='recording'||recordState.phase==='starting'||recordState.phase==='waiting_consent'||recordState.phase==='stopping'));
 shotAction.disabled=shotBusy||busy||recordingLive;
 shotAction.textContent=shotBusy?H('shotStarting'):phase==='waiting_consent'?H('shotConsent'):phase==='saving'?H('shotSaving'):H('shotStart');
 if(recordingLive)shotHint.textContent=H('shotDuringRecord');
 else if(phase==='waiting_consent')shotHint.textContent=H('shotConsentHint');
 else if(phase==='saving')shotHint.textContent=H('shotSavingHint');
 else if(phase==='error')shotHint.textContent=shotErrorText();
 else shotHint.textContent=H('shotNote');
 shotAction.onclick=async()=>{
  if(shotBusy||shotAction.disabled)return;
  shotBusy=true;renderShots();
  try{
   const r=await recordApi('api/halo/screenshot/start',{});
   shotState=r;
   if(r.ok)toast(H('shotRequested'));else toast(H('shotBusy'),true);
  }catch(e){toast(H('shotErrGeneric'),true);}
  finally{shotBusy=false;renderShots();}
 };
 const items=(shotState&&shotState.items)||[];
 shotGrid.replaceChildren();
 shotEmpty.hidden=items.length>0;
 for(const item of items){
  const btn=el('button','shot-item');
  btn.type='button';
  const thumb=el('div','shot-thumb');
  const img=el('img');img.loading='lazy';img.alt='';img.src=base+'api/halo/screenshot/file?id='+encodeURIComponent(item.id)+'&thumb=1';
  thumb.append(img);
  const info=el('div','shot-info');
  info.append(el('b','',fmtWhen(item.modified)),el('small','',fmtBytes(item.size)));
  btn.append(thumb,info);
  btn.onclick=()=>openShot(item);
  shotGrid.append(btn);
 }
}
async function loadScreenshots(){
 if(shotLoading)return;
 shotLoading=true;
 try{shotState=await api('api/halo/screenshot/status');renderShots();}
 catch(e){}
 finally{shotLoading=false;}
}
const recordingViewEl=$('#recordingView');
function closeRecordingView(){
 if(!recordingViewEl||recordingViewEl.hidden)return;
 recordingViewEl.hidden=true;
 document.body.classList.remove('recording-view-open');
 $('#rvFrame').replaceChildren();
}
function renderRecordingViewLabels(){
 if(!recordingViewEl)return;
 $('#recordingViewBack').setAttribute('aria-label',H('back'));
 $('#rvKicker').textContent=H('recordingViewKicker');
 $('#rvTitle1').textContent=H('recordingViewTitle1');
 $('#rvTitle2').textContent=H('recordingViewTitle2');
 $('#rvDesc').textContent=H('recordingViewDesc');
 $('#rvFeature1').textContent=H('recordingViewFeature1');
 $('#rvFeature1Sub').textContent=H('recordingViewFeature1Sub');
 $('#rvFeature2').textContent=H('recordingViewFeature2');
 $('#rvFeature2Sub').textContent=H('recordingViewFeature2Sub');
 $('#rvFeature3').textContent=H('recordingViewFeature3');
 $('#rvFeature3Sub').textContent=H('recordingViewFeature3Sub');
 $('#rvDownload').textContent=H('recordingViewDownload');
 $('#rvFootNote').textContent=H('recordingViewFoot');
}
function openRecording(item){
 renderRecordingViewLabels();
 recordingViewEl.dataset.id=item.id;
 $('#rvName').textContent=item.name;
 $('#rvMeta').textContent=fmtWhen(item.modified)+' · '+fmtBytes(item.size)+' · '+H('recordingAudioOff');
 const download=$('#rvDownload');
 download.href=base+'api/halo/recording/file?id='+encodeURIComponent(item.id);
 download.download=item.name;
 const video=el('video');
 video.controls=true;
 video.playsInline=true;
 video.autoplay=true;
 video.muted=true;
 video.preload='metadata';
 video.src=base+'api/halo/recording/file?id='+encodeURIComponent(item.id)+'&inline=1';
 video.setAttribute('aria-label',item.name);
 $('#rvFrame').replaceChildren(video);
 recordingViewEl.hidden=false;
 document.body.classList.add('recording-view-open');
 recordingViewEl.scrollTop=0;
}
if(recordingViewEl){
 $('#recordingViewBack').onclick=closeRecordingView;
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!recordingViewEl.hidden)closeRecordingView();
 });
}
const shotViewEl=$('#shotView');
let shotCurrent=null;
function openShot(item){
 if(!shotViewEl)return;
 shotCurrent=item;
 $('#shotBarTitle').textContent=H('recordingShotsTitle');
 const image=$('#shotImg');
 image.src=base+'api/halo/screenshot/file?id='+encodeURIComponent(item.id)+'&inline=1';
 image.alt=item.name;
 const download=$('#shotDownload');
 download.href=base+'api/halo/screenshot/file?id='+encodeURIComponent(item.id);
 download.download=item.name;
 $('#shotDownload').textContent=H('recordingDownload');
 const remove=$('#shotDelete');
 remove.textContent=H('recordingDelete');
 remove.disabled=false;
 remove.onclick=async()=>{
  if(!shotCurrent||remove.disabled)return;
  if(!confirm(H('shotConfirmDelete')))return;
  remove.disabled=true;
  try{
   const r=await recordApi('api/halo/screenshot/delete',{id:shotCurrent.id});
   shotState=r;
   if(r.removed){toast(H('recordingDeleted'));closeShotView();renderShots();}
   else toast(H('recordingDeleteFail'),true);
  }catch(e){toast(H('recordingDeleteFail'),true);}
  finally{remove.disabled=false;}
 };
 $('#shotCaption').textContent=fmtWhen(item.modified)+' · '+fmtBytes(item.size);
 shotViewEl.hidden=false;
 document.body.classList.add('shot-view-open');
}
function closeShotView(){
 if(!shotViewEl||shotViewEl.hidden)return;
 shotViewEl.hidden=true;
 document.body.classList.remove('shot-view-open');
 $('#shotImg').removeAttribute('src');
}
if(shotViewEl){
 $('#shotClose').onclick=closeShotView;
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shotViewEl.hidden)closeShotView();});
}
function renderRecordingFiles(){
 const items=(recordState&&recordState.items)||[];
 recordList.replaceChildren();
 if(!items.length){recordList.append(el('p','record-empty',H('recordingEmpty')));return;}
 for(const item of items){
  const row=el('div','record-item');
  const info=el('div','record-item-info');
  info.append(el('b','',item.name),el('small','',fmtWhen(item.modified)+' · '+fmtBytes(item.size)));
  const actions=el('div','record-item-actions');
  const preview=el('button','halo-action secondary',H('recordingPreview'));preview.type='button';preview.onclick=()=>openRecording(item);
  const download=el('a','halo-action secondary',H('recordingDownload'));download.href=base+'api/halo/recording/file?id='+encodeURIComponent(item.id);download.download=item.name;
  const remove=el('button','halo-action record-delete',H('recordingDelete'));remove.type='button';remove.onclick=async()=>{
   if(!confirm(H('recordingConfirmDelete')))return;
   remove.disabled=true;
   try{const r=await recordApi('api/halo/recording/delete',{id:item.id});recordState=r;if(r.removed)toast(H('recordingDeleted'));else toast(H('recordingDeleteFail'),true);renderRecording();}
   catch(e){toast(H('recordingDeleteFail'),true);remove.disabled=false;}
  };
  actions.append(preview,download,remove);row.append(info,actions);recordList.append(row);
 }
}
setInterval(()=>{
 if(recordBusy||document.hidden)return;
 if(tab==='recording'){
  loadRecording();
  if(!shotBusy)loadScreenshots();
 }else if(recordState&&(recordState.phase==='recording'||recordState.phase==='starting'||recordState.phase==='waiting_consent'))loadRecording();
},1200);
renderRecordingViewLabels();
recordStatusTitle.textContent=H('recordingIdle');
recordStatusSub.textContent='720p · '+H('recordingAudioOff');
recordAction.textContent=H('recordingStart');
recordAction.disabled=true;
shotAction.textContent=H('shotStart');
shotAction.disabled=true;
recordProfileButtons();
recordList.append(el('p','record-empty',H('recordingEmpty')));
renderShots();
loadScreenshots();

const apkResults = {
 ready:'updateApkReady', busy:'updateApkBusy', invalid_size:'updateApkSize',
 no_space:'updateApkSpace', wrong_app:'updateApkWrong', wrong_signature:'updateApkSignature', signature_unavailable:'updateApkSignatureRead', installed_signature_mismatch:'updateApkInstalledSignature',
 wrong_variant:'updateApkVariant', not_newer:'updateApkOlder', unsupported:'updateApkUnsupported',
 restricted:'updateApkRestricted'
};
apkForm.onsubmit = async event => {
 event.preventDefault();
 const file = apkInput.files[0];
 if (!file) return;
 if (file.size < 1 || file.size > 64 * 1024 * 1024) {
  apkStatus.textContent = H('updateApkSize');
  return;
 }
 apkInput.disabled = apkSend.disabled = true;
 apkStatus.textContent = H('updateApkSending');
 try {
  const response = await fetch(base + 'api/halo/update-apk', {
   method:'POST',
   headers:{'Content-Type':'application/vnd.android.package-archive', 'X-Halo-Update':'1'},
   body:file
  });
  if (!response.ok && noteUncertain(response)) {
   apkStatus.textContent = t('request_outcome_unknown');
   return;
  }
  const {result} = await response.json();
  apkStatus.textContent = H(apkResults[result] || 'updateApkFailed');
  if (result === 'ready') apkForm.reset();
 } catch (_) {
  apkStatus.textContent = H('updateApkFailed');
 } finally {
  apkInput.disabled = apkSend.disabled = false;
 }
};
let previewAt=0,previewUrl='',previewPending=false;
async function refreshPreview(force=false){if(previewPending||document.hidden||tab!=='dashboard'||(!force&&Date.now()-previewAt<30000))return;previewPending=true;previewButton.setAttribute('aria-busy','true');try{const response=await fetch(base+'api/halo/home-preview.jpg',{cache:'no-store'});if(!response.ok)throw Error('preview');const blob=await response.blob();const next=URL.createObjectURL(blob);if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=next;preview.src=next;preview.hidden=false;previewAt=Date.now();previewNote.hidden=response.headers.get('X-Halo-Preview')==='desktop';previewNote.textContent=H('previewHint');}catch(e){previewNote.hidden=false;previewNote.textContent=H('retry');}finally{previewPending=false;previewButton.removeAttribute('aria-busy');}}
function renderPhotos(){localPhotoGrid.replaceChildren();const photos=(state.wallpapers||[]).filter(w=>w.kind==='photo'||w.kind==='auto'||w.id==='auto');for(const wp of photos)localPhotoGrid.append(window.card(wp));if(!photos.length)localPhotoGrid.append(el('p','empty',t('empty_photos')));}
const parents={home:'dashboard',personalize:'dashboard',desktop:'personalize',clock:'personalize',looks:'dashboard',static:'looks',live:'looks',saver:'looks',family:'dashboard',more:'dashboard',performance:'more',about:'more',upload:'dashboard',updateApk:'dashboard',remote:'dashboard',recording:'dashboard'};
function goBack(){if(shotViewEl&&!shotViewEl.hidden){closeShotView();return;}if(recordingViewEl&&!recordingViewEl.hidden){closeRecordingView();return;}if(!sheet.hidden){closeSheet();return;}if(tab==='home'&&arrView!==null){arrView=null;renderArrange('back');return;}show(tab==='gallery'?(galleryType==='bing'?'static':'live'):(parents[tab]||'dashboard'));}
show=function(next,keepScroll=false,fromHistory=false){if(!pageIds.includes(next))next='dashboard';if(tab&&tab!==next)scrolls[tab]=window.scrollY;if(tab==='gallery'&&next!=='gallery'){galleryGeneration++;galleryHost.replaceChildren();}tab=next;document.querySelectorAll('section[data-tab]').forEach(s=>s.hidden=s.dataset.tab!==next);const isHome=next==='dashboard';back.hidden=isHome;subtitle.hidden=!isHome;status.hidden=!isHome;header.classList.toggle('home',isHome);title.textContent=isHome?'Luna TV':H(({home:'apps',looks:'wallpapers',more:'moreSettings',gallery:galleryType==='bing'?'onlineImages':'onlineVideos',upload:'uploadChoose',recording:'recordingTitle'}[next]||next));legacyBack.hidden=true;footer.hidden=!isHome;if(!fromHistory){const url='#'+next;if(keepScroll)history.replaceState({halo:next},'',url);else if(location.hash!==url)history.pushState({halo:next},'',url);}window.scrollTo(0,keepScroll?(scrolls[next]||0):0);stateJson='';render();if(next==='dashboard')refreshPreview();if(next==='recording')loadRecording();};
window.addEventListener('popstate',()=>{closeShotView();closeRecordingView();if(!sheet.hidden)closeSheet();show(location.hash.slice(1)||'dashboard',true,true);});
render=function(){if(!state)return;const json=JSON.stringify(state);if(json===stateJson)return;stateJson=json;if(tab==='home'){renderInputs();renderArrange(false);legacyBack.hidden=true;}if(tab==='static')renderPhotos();if(tab==='live'||tab==='saver')renderScreensaver();if(tab==='clock')renderMore();renderSettings();if(tab==='family')renderFamily(false);if(tab==='remote')renderRemote();if(tab==='recording')renderRecording();status.textContent=H('deviceConnected');status.classList.remove('offline');};
let refreshing=false;
refresh=async function(){const active=document.activeElement;if(refreshing||document.hidden||(active&&/^(INPUT|SELECT|TEXTAREA)$/.test(active.tagName)))return;refreshing=true;try{state=await api('api/state');render();status.textContent=H('deviceConnected');status.classList.remove('offline');}catch(e){status.textContent=H('deviceOffline');status.classList.add('offline');}finally{refreshing=false;}};
show(pageIds.includes(haloInitialTab)?haloInitialTab:'dashboard',true);render();
})();
