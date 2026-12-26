import type { Guide } from "./types";

const COMPOSE = `# Klasörler (bir kez):
# mkdir -p /home/<kullanici>/data/usenet/incomplete
# mkdir -p /home/<kullanici>/data/usenet/complete/movies
# mkdir -p /home/<kullanici>/data/usenet/complete/tv
# mkdir -p /home/<kullanici>/data/media/movies
# mkdir -p /home/<kullanici>/data/media/tv

services:
  jellyfin:
    image: jellyfin/jellyfin:latest
    container_name: jellyfin
    restart: unless-stopped
    environment:
      - TZ=Europe/Istanbul
    ports:
      - "8096:8096"
    volumes:
      - ./config/jellyfin:/config
      - ./cache/jellyfin:/cache
      - /home/<kullanici>/data:/data

  nzbget:
    image: lscr.io/linuxserver/nzbget:latest
    container_name: nzbget
    restart: unless-stopped
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=Europe/Istanbul
    ports:
      - "6789:6789"
    volumes:
      - ./config/nzbget:/config
      - /home/<kullanici>/data:/data

  prowlarr:
    image: lscr.io/linuxserver/prowlarr:latest
    container_name: prowlarr
    restart: unless-stopped
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=Europe/Istanbul
    ports:
      - "9696:9696"
    volumes:
      - ./config/prowlarr:/config
      - /home/<kullanici>/data:/data

  radarr:
    image: lscr.io/linuxserver/radarr:latest
    container_name: radarr
    restart: unless-stopped
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=Europe/Istanbul
    ports:
      - "7878:7878"
    volumes:
      - ./config/radarr:/config
      - /home/<kullanici>/data:/data

  sonarr:
    image: lscr.io/linuxserver/sonarr:latest
    container_name: sonarr
    restart: unless-stopped
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=Europe/Istanbul
    ports:
      - "8989:8989"
    volumes:
      - ./config/sonarr:/config
      - /home/<kullanici>/data:/data

  jellyseerr:
    image: fallenbagel/jellyseerr:latest
    container_name: jellyseerr
    restart: unless-stopped
    environment:
      - TZ=Europe/Istanbul
    ports:
      - "5055:5055"
    volumes:
      - ./config/jellyseerr:/config
      - /home/<kullanici>/data:/data`;

const DOCKER_INSTALL = `sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
id -u   # çıkan sayı 1000 değilse compose dosyasındaki PUID değerini onunla değiştirin`;

const NZB_PATHS = `MainDir:      /data/usenet
DestDir:      /data/usenet/complete
InterDir:     /data/usenet/incomplete

Kategori Movies:  DestDir alt klasörü movies
Kategori Series:  DestDir alt klasörü tv`;

export const jellyfinNzbGuide: Guide = {
  slug: "jellyfin-nzb",
  title: "Jellyfin + NZB Kurulum Rehberi",
  summary:
    "Film ve dizilerini tek yerde toplayıp tüm cihazlarından reklamsız izlemek için sıfırdan kurulum rehberi.",
  description:
    "Film ve dizilerini tek yerde toplayıp tüm cihazlarından reklamsız izlemek için sıfırdan kurulum rehberi.",
  updatedLabel: "Aralık 2026",
  defaultPathId: "seedbox",
  glossary: [
    {
      term: "Seedbox",
      definition:
        "Kiraladığın, uygulamaları hazır gelen ve gün boyu açık duran uzak bilgisayar.",
    },
    {
      term: "Usenet",
      definition:
        "Dosyaların küçük parçalar halinde durduğu eski bir paylaşım ağı.",
    },
    {
      term: "NZB",
      definition:
        "O parçaların nerede olduğunu yazan küçük liste dosyası.",
    },
    {
      term: "Indexer",
      definition:
        "Aradığın filmin veya dizinin indirme listesini bulduğun arama sitesi.",
      aliases: ["NZBGeek"],
    },
    {
      term: "Hardlink",
      definition:
        "Aynı dosyayı kopyalamadan ikinci bir klasörde de gösterme yöntemi.",
      aliases: ["Hardlinks", "hardlink"],
    },
    {
      term: "Docker Compose",
      definition:
        "Birden fazla uygulamayı tek bir ayar dosyasıyla birlikte çalıştırma aracı.",
    },
    {
      term: "NZBGet",
      definition:
        "Listeyi alıp parçaları indiren ve tek dosya haline getiren uygulama.",
    },
    {
      term: "Prowlarr",
      definition:
        "Arama sitesini bir kez ekleyip diğer uygulamalara dağıtan yönetici.",
    },
    {
      term: "Radarr",
      definition:
        "Filmleri takip eden, bulan ve kütüphaneye koyan otomasyon uygulaması.",
    },
    {
      term: "Sonarr",
      definition:
        "Dizileri takip eden, bulan ve kütüphaneye koyan otomasyon uygulaması.",
    },
    {
      term: "Ombi",
      definition:
        "İstediğin filmi veya diziyi tek yerden söylemeni sağlayan istek ekranı.",
      aliases: ["Jellyseerr"],
    },
    {
      term: "Jellyfin",
      definition:
        "Kütüphaneyi tutan ve filmleri oynatıcılara sunan medya uygulaması.",
    },
    {
      term: "Infuse",
      definition:
        "Apple cihazlarda kütüphaneyi açıp izlediğin oynatıcı uygulama.",
    },
    {
      term: "Bazarr",
      definition:
        "İnen dosyanın yanına Türkçe altyazı indirmeye yarayan isteğe bağlı uygulama.",
    },
    {
      term: "Tailscale",
      definition:
        "Evdeki bilgisayara dışarıdan güvenli bağlanmayı sağlayan özel ağ uygulaması.",
    },
    {
      term: "Trakt",
      definition:
        "İzlediğin film ve dizileri hesapta tutan ücretsiz izleme günlüğü.",
    },
    {
      term: "Scrobble",
      definition:
        "Bir filmi veya bölümü bitirince bunu otomatik olarak izleme günlüğüne yazma işlemi.",
    },
  ],
  paths: [
    {
      id: "seedbox",
      label: "Yol A: Hazır seedbox",
      monthlyUsd: 10.81,
      setupMinutesMin: 30,
      setupMinutesMax: 45,
      summary: [
        {
          label: "Aylık maliyet",
          value: "~10,8 dolar, ~557 TL. Infuse Pro ile ~582 TL",
        },
        {
          label: "Kalemler",
          value:
            "Seedbox 1 TB / 3 TB trafik, yıllık pakette aylık ~7,22 dolar (örnek: hostingby.design) + Usenet sağlayıcısı, yıllık pakette aylık ~3,59 dolar (örnek: ViperNews) + NZBGeek ömür boyu üyelik",
        },
        {
          label: "Artıları",
          value:
            "Donanım almazsınız. Elektrik, ses ve modem ayarı yok. Sunucu tarafı 10 Gbps, 7/24 açık, uygulamalar hazır gelir.",
        },
        {
          label: "Eksileri",
          value:
            "Her ay sunucu kirası ödersiniz. Diski büyütmek için paketi yükseltmek gerekir.",
        },
        {
          label: "Kime uygun",
          value: "Kurulumla hiç uğraşmak istemeyene.",
        },
      ],
    },
    {
      id: "home",
      label: "Yol B: Evde eski PC",
      monthlyUsd: 3.59,
      setupMinutesMin: 60,
      setupMinutesMax: 90,
      summary: [
        {
          label: "Aylık maliyet",
          value: "~3,6 dolar, ~185 TL. Infuse Pro ile ~210 TL",
        },
        {
          label: "Kalemler",
          value:
            "Sunucu kirası 0 TL. Sadece Usenet sağlayıcısı (~3,59 dolar) + NZBGeek. Elektrik ayrıca.",
        },
        {
          label: "Artıları",
          value:
            "En ucuz yol. Evde boşta duran eski PC, laptop ya da Intel N100 mini PC yeter. Disk eklemek kolay. Ev ağında 4K anında oynar.",
        },
        {
          label: "Eksileri",
          value:
            "PC 7/24 açık kalır. İndirme hızı ev internetine bağlı. Dışarıdan izlemek için Tailscale ya da Cloudflare Tunnel gerekir. İlk kurulumda Docker Compose çalıştırılır.",
        },
        {
          label: "Kime uygun",
          value:
            "Evde boşta bir bilgisayarı olana ve birkaç komut çalıştırmayı göze alana.",
        },
      ],
    },
  ],
  calculator: {
    defaultUsdTry: 51.55,
    infuseMonthlyTry: 25,
    usdTrySource: "TCMB 25 Aralık 2026 dolar satış kuru: 51,55 TL",
    streamingTiers: [
      { id: "cheap", label: "4 platform (en ucuz)", monthlyTry: 809.69 },
      { id: "adfree", label: "4 platform (reklamsız)", monthlyTry: 1129.59 },
      { id: "uhd", label: "4 platform (4K reklamsız)", monthlyTry: 1459.59 },
    ],
    platforms: [
      {
        name: "Netflix",
        cheapest: "259,99 TL (Temel 720p)",
        adFree: "259,99 TL",
        uhd: "499,99 TL (Premium 4K)",
      },
      {
        name: "Disney+",
        cheapest: "249,90 TL (Reklamlı)",
        adFree: "449,90 TL",
        uhd: "449,90 TL (Reklamsız 4K)",
      },
      {
        name: "HBO Max",
        cheapest: "199,90 TL (Reklamlı Temel)",
        adFree: "259,90 TL (Standart)",
        uhd: "349,90 TL (Özel 4K)",
      },
      {
        name: "Amazon Prime",
        cheapest: "99,90 TL (Reklamlı)",
        adFree: "159,80 TL (Reklamsız ek)",
        uhd: "159,80 TL (Reklamsız 4K)",
      },
      {
        name: "Toplam (aylık)",
        cheapest: "809,69 TL",
        adFree: "1.129,59 TL",
        uhd: "1.459,59 TL",
      },
    ],
  },
  sections: [
    {
      id: "genel",
      title: "Genel bakış",
      blocks: [
        {
          type: "prose",
          text: "Bu rehber, film ve dizilerini tek yerde toplayıp reklamsız izlemen için. İstediğini seçersin, gerisini kurduğun uygulamalar halleder, sen sadece oynatıcıyı açıp izlersin.",
        },
        {
          type: "flow",
          caption:
            "Bir kutuya tıkla. Altyazı için Bazarr isteğe bağlıdır; Infuse içinden de altyazı seçebilirsin.",
          nodes: [
            {
              id: "ombi",
              title: "Ombi",
              explanation:
                "İstediğin filmi veya diziyi buradan söylersin. İstek, arkadaki uygulamalara kendiliğinden gider.",
            },
            {
              id: "arr",
              title: "Radarr / Sonarr",
              explanation:
                "Radarr filmleri, Sonarr dizileri takip eder. Uygun sürümü arar ve indirmeyi başlatır.",
            },
            {
              id: "search",
              title: "Prowlarr & NZBGeek",
              explanation:
                "Prowlarr, NZBGeek gibi arama sitelerini tek yerden bağlar. Böylece içerik listesi bulunur.",
            },
            {
              id: "nzbget",
              title: "NZBGet",
              explanation:
                "Bulunan listeyi alır, dosyayı indirir ve izlenebilir hale getirir.",
            },
            {
              id: "library",
              title: "Kütüphane",
              explanation:
                "İnen dosya adı düzeltilir ve kütüphane klasörüne konur. İstersen Bazarr yanına altyazı ekler.",
              badge: "Bazarr isteğe bağlı",
            },
            {
              id: "jellyfin",
              title: "Jellyfin",
              explanation:
                "Kütüphaneyi afişleri ve bilgileriyle gösterir. Oynatıcılar buradan bağlanır.",
            },
            {
              id: "infuse",
              title: "Infuse",
              explanation:
                "Apple cihazda Infuse, diğer cihazlarda Jellyfin uygulaması ile izlersin.",
            },
          ],
        },
        {
          type: "prose",
          text: "Kutulara tıklayarak her parçanın ne işe yaradığını görebilirsin. Teknik bir ad geçince üstüne gelmen yeterli; kısa bir açıklama çıkar.",
        },
      ],
    },
    {
      id: "yollar",
      title: "İki kurulum yolu",
      caption:
        "Yukarıdan yolu seçince özet, kurulum notları ve hesaplayıcı değişir.",
      blocks: [
        { type: "pathSummary" },
        {
          type: "table",
          columns: ["", "Yol A: Hazır seedbox", "Yol B: Evde eski PC"],
          rows: [
            [
              "Aylık maliyet",
              "~10,8 dolar, ~557 TL (Infuse Pro ile ~582 TL)",
              "~3,6 dolar, ~185 TL (Infuse Pro ile ~210 TL)",
            ],
            [
              "Donanım",
              "Gerekmez",
              "Evde boşta duran PC, laptop ya da Intel N100 mini PC",
            ],
            [
              "Sunucu kirası",
              "Var, örnek yıllık pakette aylık ~7,22 dolar",
              "Yok",
            ],
            [
              "Kurulum",
              "Uygulamalar panelden hazır gelir",
              "Ubuntu Server + Docker Compose bir kez çalıştırılır",
            ],
            [
              "Elektrik, ses, modem",
              "Dert değil",
              "PC 7/24 açık kalır, elektrik ve ses size kalır",
            ],
            ["Hız", "Sunucu tarafı 10 Gbps", "İndirme ev internetinin hızına bağlı"],
            ["Evde 4K izleme", "İnternet hızınıza bağlı", "Aynı ağda anında oynar"],
            [
              "Dışarıdan izleme",
              "Hazır",
              "Tailscale ya da Cloudflare Tunnel gerekir",
            ],
            ["Disk büyütmek", "Paketi yükseltmek gerekir", "Disk eklemek kolay"],
          ],
        },
      ],
    },
    {
      id: "maliyet",
      title: "Maliyet ve Türkiye abonelik kıyası",
      caption:
        "Aralık 2026 güncel Türkiye fiyatları ve 25 Aralık 2026 TCMB dolar satış kuru (51,55 TL).",
      blocks: [
        { type: "calculator" },
        {
          type: "prose",
          text: "Seedbox yolunda aylık tutar sunucu kirası (~7,22 dolar) ile Usenet sağlayıcısının (~3,59 dolar) toplamıdır: yaklaşık 10,8 dolar, yani ~557 TL. Infuse Pro eklenince ~582 TL olur. Evdeki eski PC'de sunucu kirası olmadığı için aylık masraf yalnızca Usenet sağlayıcısıdır: ~185 TL, Infuse Pro ile ~210 TL. NZBGeek ömür boyu üyelik olduğu için aylık kaleme girmez.",
        },
        {
          type: "table",
          columns: ["Platform", "En ucuz paket", "Reklamsız giriş", "4K reklamsız"],
          rows: [
            [
              "Netflix",
              "259,99 TL (Temel 720p)",
              "259,99 TL",
              "499,99 TL (Premium 4K)",
            ],
            [
              "Disney+",
              "249,90 TL (Reklamlı)",
              "449,90 TL",
              "449,90 TL (Reklamsız 4K)",
            ],
            [
              "HBO Max",
              "199,90 TL (Reklamlı Temel)",
              "259,90 TL (Standart)",
              "349,90 TL (Özel 4K)",
            ],
            [
              "Amazon Prime",
              "99,90 TL (Reklamlı)",
              "159,80 TL (Reklamsız ek)",
              "159,80 TL (Reklamsız 4K)",
            ],
            ["Toplam (aylık)", "809,69 TL", "1.129,59 TL", "1.459,59 TL"],
          ],
        },
      ],
    },
    {
      id: "alternatifler",
      title: "Alternatiflerle kıyaslama",
      blocks: [
        {
          type: "prose",
          text: "Stremio + TorBox / Real-Debrid daha hızlı başlar. Jellyfin + NZB + Infuse ise dosyayı sizin sunucunuzda hazır tutar. İkisinin artı ve eksi tarafları şöyle:",
        },
        {
          type: "table",
          columns: ["", "Jellyfin + NZB + Infuse", "Stremio + TorBox / Real-Debrid"],
          rows: [
            [
              "Artılar",
              "Dosya sunucuda hazır durur: gerçek Netflix akıcılığı, ileri-geri sararken takılma yok. Kaynak seçme derdi yok, evdeki herkes oynatıcıyı açıp direkt izler. Altyazı bir kez seçilip dosyanın yanında durur; Infuse altyazıyı doğrudan yönetir, Bazarr kurulursa Türkçe .srt otomatik eşleşir. Tek IP sınırı veya üçüncü parti eklenti çökme riski yok.",
              "Kurulum çok kolay, disk veya sunucu yönetimi gerekmez. Aylık 3-5 dolara başlar (TorBox Pro 10 dolar, Usenet dahil ve çoklu IP serbest). Popüler yeni içerikler neredeyse anında açılır.",
            ],
            [
              "Eksiler",
              "İlk kurulum tekniktir. Yeni içerik için 2-3 dk indirme beklenir.",
              "Her seferinde kaynak seçilir, eklenti veya altyazı senkronu şaşabilir. Real-Debrid tek IP sınırı koyar ve 2026 telif filtrelerinden etkilenebilir.",
            ],
          ],
        },
      ],
    },
    {
      id: "kurulum",
      title: "Adım adım kurulum",
      caption:
        "Adım 0'dan Adım 9'a sırayla git. Kutular tarayıcında saklanır. Adım 2'den sonrası iki yolda da aynıdır; klasör adları biraz farklı olabilir. Adım 9 isteğe bağlıdır.",
      blocks: [
        {
          type: "prose",
          text: "İlk gün her şeyi birden bağlamaya çalışma. Önce izleme uygulamasını kurup elle bir film koy, açıldığını gör. Sonraki adımlarda indirme ve istek parçalarını tek tek ekle.",
        },
      ],
    },
    {
      id: "adim-0",
      title: "Adım 0: Ön hazırlık ve hesaplar",
      stepNumber: 0,
      icon: "list",
      estimatedMinutes: 10,
      tip: "Hesap bilgilerini bir yere not et. Sonraki adımlarda aynı adres ve anahtarlar tekrar sorulacak.",
      why: "İndirme ve arama hesapları olmadan diğer uygulamalar boş kalır. Önce bunları hazırlamak sonraki adımları kısaltır.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s0-1",
              text: "Bir Usenet sağlayıcısında hesap açın (örnek: ViperNews). Size sunucu adresi, kullanıcı adı ve şifre verecek.",
            },
            {
              id: "s0-2",
              text: "NZBGeek'te üyelik alın ve profilinizdeki API anahtarını bir yere not edin.",
            },
            {
              id: "s0-3",
              text: "Yol A için seedbox kiralayın ya da Yol B için evdeki eski bilgisayarı hazırlayın.",
            },
            {
              id: "s0-4",
              text: "İzleyeceğiniz cihazları düşünün: Apple cihazlarda Infuse, diğerlerinde Jellyfin uygulaması.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-1",
      title: "Adım 1: Uygulamaların kurulması",
      stepNumber: 1,
      icon: "settings",
      estimatedMinutes: 15,
      tip: "Önce Jellyfin'i açıp elle bir film koy. Oynatıcıdan açıldığını görünce diğer uygulamalara geç.",
      why: "Uygulamalar ayakta değilse sonraki ayar ekranları hiç açılmaz. Bu adım bütün zincirin temelidir.",
      blocks: [
        {
          type: "prose",
          pathIds: ["seedbox"],
          text: "Yol A: Seedbox panelinde (örneğin Swizzin) kurulu uygulamalara bakın. Şunların olması gerekiyor: NZBGet, Prowlarr, Radarr, Sonarr, Ombi (ya da Jellyseerr) ve Jellyfin. Eksik olan varsa panelin uygulama listesinden kurun; panelde yoksa sağlayıcının dokümanına bakın ya da destek bileti açın. Bazarr şart değil.",
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Yol B: Eski bilgisayara Ubuntu Server (ya da Debian) kurun. Ekran ve klavye şart değil, kurulumdan sonra başka bir bilgisayardan bağlanabilirsiniz. Sonra Docker'ı kurun. usermod komutundan sonra oturumu kapatıp yeniden açın.",
        },
        {
          type: "code",
          pathIds: ["home"],
          filename: "docker-kurulum.sh",
          language: "bash",
          code: DOCKER_INSTALL,
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Ardından aşağıdaki dosyayı docker-compose.yml adıyla kaydedin ve aynı klasörde şu komutu çalıştırın: docker compose up -d. Bütün uygulamalar aynı /data klasörünü gördüğü için indirme bitince dosya kopyalanmaz, kütüphaneye bağlanır (hardlink). Bu hem hızlıdır hem yer kaplamaz.",
        },
        {
          type: "code",
          pathIds: ["home"],
          filename: "docker-compose.yml",
          language: "yaml",
          code: COMPOSE,
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Uygulamaları tarayıcıdan açmak için adres çubuğuna http://<sunucu-ip>:<port> yazın. Portlar: Jellyfin 8096, NZBGet 6789, Prowlarr 9696, Radarr 7878, Sonarr 8989, Jellyseerr 5055. Bunlar uygulamaların kendi varsayılan portlarıdır.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "s1-a-nzbget",
              text: "NZBGet kurulu ve açılıyor",
              pathIds: ["seedbox"],
            },
            {
              id: "s1-a-prowlarr",
              text: "Prowlarr kurulu ve açılıyor",
              pathIds: ["seedbox"],
            },
            {
              id: "s1-a-arr",
              text: "Radarr ve Sonarr kurulu ve açılıyor",
              pathIds: ["seedbox"],
            },
            {
              id: "s1-a-request",
              text: "Ombi veya Jellyseerr kurulu ve açılıyor",
              pathIds: ["seedbox"],
            },
            {
              id: "s1-a-jellyfin",
              text: "Jellyfin kurulu ve açılıyor",
              pathIds: ["seedbox"],
            },
            {
              id: "s1-b-os",
              text: "Eski bilgisayara Ubuntu Server ya da Debian kuruldu",
              pathIds: ["home"],
            },
            {
              id: "s1-b-docker",
              text: "Docker ve Docker Compose kuruldu, kullanıcı docker grubuna eklendi",
              pathIds: ["home"],
            },
            {
              id: "s1-b-compose",
              text: "docker-compose.yml kaydedildi ve docker compose up -d çalıştırıldı",
              pathIds: ["home"],
            },
            {
              id: "s1-b-open",
              text: "Jellyfin, NZBGet, Prowlarr, Radarr, Sonarr ve Jellyseerr tarayıcıdan açılıyor",
              pathIds: ["home"],
            },
          ],
        },
      ],
    },
    {
      id: "adim-2",
      title: "Adım 2: NZBGet ayarları",
      stepNumber: 2,
      icon: "download",
      estimatedMinutes: 8,
      tip: "Klasör adları seedbox'ta farklı olabilir. Önemli olan tüm uygulamaların aynı diski görmesi.",
      why: "NZBGet doğru klasörlere yazmazsa film iner ama kütüphaneye geçemez.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s2-1",
              text: "Settings > News-Servers: sağlayıcının verdiği sunucu adını girin (news.<saglayici>.com gibi), port 563, şifreleme (SSL/TLS) açık, bağlantı sayısı 8. Kullanıcı adı ve şifreyi sağlayıcıdan alın.",
            },
            {
              id: "s2-2",
              text: "Bağlantıyı test edin. Başarılı değilse kullanıcı adı, şifre ve portu tekrar kontrol edin.",
            },
            {
              id: "s2-3",
              text: "Settings > Paths: MainDir, tamamlananlar (DestDir) ve ara klasör (InterDir) aşağıdaki gibi olsun.",
            },
            {
              id: "s2-4",
              text: "Settings > Categories: Movies ve Series adında iki kategori açın.",
            },
            {
              id: "s2-5",
              text: "Unpack ayarlarında DirectUnpack ve UnpackCleanupDisk açık olsun; iş bitince .par2 ve .sfv gibi yardımcı dosyalar silinsin.",
            },
          ],
        },
        {
          type: "code",
          filename: "nzbget-paths.txt",
          code: NZB_PATHS,
        },
        {
          type: "prose",
          text: "Seedbox'ta klasör adları farklı olabilir, örneğin /home/<kullanici>/media. Önemli olan NZBGet, Radarr, Sonarr ve Jellyfin'in aynı diskteki klasörleri görmesi.",
        },
      ],
    },
    {
      id: "adim-3",
      title: "Adım 3: Prowlarr ile indexer bağlama",
      stepNumber: 3,
      icon: "search",
      estimatedMinutes: 6,
      tip: "Indexer'ı yalnızca Prowlarr'a ekle. Radarr ve Sonarr onu kendisi alır.",
      why: "Arama sitesi bağlı değilse sistem hangi dosyayı indireceğini bilemez.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s3-1",
              text: "Prowlarr'da Indexers > Add Indexer: NZBGeek'i seçin ve API anahtarını girin. Test edip kaydedin.",
            },
            {
              id: "s3-2",
              text: "Indexer'ın sync profili Standard olsun.",
            },
            {
              id: "s3-3",
              text: "Settings > Apps: Radarr'ı ekleyin. Radarr'ın adresini ve API anahtarını (Radarr'da Settings > General) girin, sync türü Full Sync olsun.",
            },
            {
              id: "s3-4",
              text: "Aynı şekilde Sonarr'ı ekleyin, Full Sync.",
            },
            {
              id: "s3-5",
              text: "Radarr ve Sonarr'da Settings > Indexers altında NZBGeek'in göründüğünü kontrol edin.",
            },
          ],
        },
        {
          type: "prose",
          text: "Böylece indexer'ı tek yerden yönetirsiniz. İleride ikinci bir indexer eklerseniz Prowlarr onu iki uygulamaya da kendisi gönderir.",
        },
      ],
    },
    {
      id: "adim-4",
      title: "Adım 4: Radarr (filmler) ve Sonarr (diziler)",
      stepNumber: 4,
      icon: "film",
      estimatedMinutes: 12,
      tip: "Aynı ayarları önce Radarr'da, sonra Sonarr'da tekrarla. İkisi ayrı uygulamadır.",
      why: "Bu iki uygulama isteği alır, indirir, dosya adını düzeltir ve kütüphaneye koyar.",
      blocks: [
        {
          type: "prose",
          text: "Aşağıdakileri önce Radarr'da, sonra aynı şekilde Sonarr'da yapın.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "s4-1",
              text: "Media Management: Root folder olarak filmler için /data/media/movies (seedbox'ta /media/Movies gibi), diziler için /data/media/tv (seedbox'ta /media/TV Shows gibi) ekleyin.",
            },
            {
              id: "s4-2",
              text: "Hardlinks (Use Hardlinks instead of Copy) açık olsun.",
            },
            {
              id: "s4-3",
              text: "Klasör adı biçimi filmlerde {Movie Title} ({Release Year}), dizilerde sezon klasörü Season {season}.",
            },
            {
              id: "s4-4",
              text: "Profiles: 1080p için SDTV ile Bluray-1080p arası kaliteleri, 4K istiyorsanız 4K kaliteleri seçin.",
            },
            {
              id: "s4-5",
              text: "Delay Profiles: Usenet öncelikli olsun.",
            },
            {
              id: "s4-6",
              text: "Download Clients: NZBGet ekleyin. Adres ve port, NZBGet kullanıcı adı ve şifresi (ikisi de mutlaka dolu), kategori Radarr'da Movies, Sonarr'da Series. Remove Completed ve Remove Failed açık.",
            },
            {
              id: "s4-7",
              text: "Test düğmesine basın. Yeşil tik gelmezse kullanıcı adı ve şifreyi kontrol edin.",
            },
            {
              id: "s4-8",
              text: "Indexers sekmesinde Prowlarr'dan gelen NZBGeek görünsün.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-5",
      title: "Adım 5: Jellyfin kütüphaneleri ve altyazı",
      stepNumber: 5,
      icon: "library",
      estimatedMinutes: 8,
      tip: "Kütüphane klasörü olarak Radarr ve Sonarr'ın kaydettiği klasörleri seç.",
      why: "Jellyfin dosyayı görmezse oynatıcıda afiş ve oynat tuşu çıkmaz.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s5-1",
              text: "Jellyfin'i ilk kez açıp yönetici hesabını oluşturun.",
            },
            {
              id: "s5-2",
              text: "Filmler kütüphanesi ekleyin, klasör olarak Radarr'ın root folder'ını seçin.",
            },
            {
              id: "s5-3",
              text: "Diziler kütüphanesi ekleyin, klasör olarak Sonarr'ın root folder'ını seçin.",
            },
            {
              id: "s5-4",
              text: "Kütüphane dilini ve tercih edilen altyazı dilini Türkçe yapın.",
            },
          ],
        },
        {
          type: "prose",
          text: "Altyazı için iki yol var. Infuse kullanıyorsanız uygulama içinden OpenSubtitles ile altyazı arayıp seçebilirsiniz. Altyazının dosyanın yanında .srt olarak otomatik inmesini istiyorsanız Bazarr kurup Radarr ve Sonarr'a bağlayabilirsiniz. Bazarr isteğe bağlıdır.",
        },
      ],
    },
    {
      id: "adim-6",
      title: "Adım 6: Ombi (veya Jellyseerr) ile tek tıkla istek",
      stepNumber: 6,
      icon: "book",
      estimatedMinutes: 6,
      tip: "Kendi isteklerin için otomatik onayı aç. Böylece her seferinde onay beklemezsin.",
      why: "İstek ekranı olmazsa her filmi Radarr veya Sonarr içinden tek tek eklemen gerekir.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s6-1",
              text: "İstek uygulamasında medya sunucusu olarak Jellyfin'i seçin ve Jellyfin hesabıyla giriş yapın.",
            },
            {
              id: "s6-2",
              text: "Radarr'ı adres, port ve API anahtarıyla bağlayın; root folder ve kalite profilini seçin.",
            },
            {
              id: "s6-3",
              text: "Sonarr'ı aynı şekilde bağlayın.",
            },
            {
              id: "s6-4",
              text: "Kendi istekleriniz için otomatik onayı açın. Böylece istek bekletilmeden Radarr ya da Sonarr'a düşer.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-7",
      title: "Adım 7: İzleme cihazı ve disk yönetimi",
      stepNumber: 7,
      icon: "play",
      estimatedMinutes: 5,
      tip: "Apple cihazda Infuse, diğerlerinde Jellyfin uygulaması yeter. İkisini birden kurmak şart değil.",
      why: "Kurulumun amacı izlemek. Oynatıcı bağlanmadan önceki adımlar yarım kalır.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "s7-1",
              text: "Apple cihazlarda Infuse'u açın, Jellyfin sunucusunu ekleyin ve giriş yapın. Infuse Pro isteğe bağlı, aylık 25 TL.",
            },
            {
              id: "s7-2",
              text: "Android, akıllı TV ve bilgisayarda Jellyfin uygulamasını ya da tarayıcıyı kullanın.",
            },
            {
              id: "s7-3",
              text: "1 TB disk için izledikçe silme düzeni kurun. İzlenen film ve biten dizileri silince yer sıkıntısı olmaz.",
            },
          ],
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Yol B: Ev dışından izlemek için sunucuya Tailscale kurup izleyeceğiniz cihazlara da ekleyin. Alternatif olarak Cloudflare Tunnel kullanılabilir. Modemde port açmaya gerek kalmaz.",
        },
        {
          type: "prose",
          pathIds: ["seedbox"],
          text: "Yol A: Seedbox internette olduğu için dışarıdan izlemek için ek bir ayar gerekmez. Jellyfin adresini oynatıcıya girmeniz yeter.",
        },
      ],
    },
    {
      id: "adim-8",
      title: "Adım 8: İlk uçtan uca test ve sık sorunlar",
      stepNumber: 8,
      icon: "check",
      estimatedMinutes: 8,
      tip: "Önce bir film, sonra bir dizi iste. İkisi de oynuyorsa kurulum tamamdır.",
      why: "Uçtan uca test, zincirdeki kopuk halkayı tek tek aramak yerine bir bakışta gösterir.",
      blocks: [
        {
          type: "checklist",
          items: [
            { id: "s8-1", text: "İstek uygulamasından 1 film isteyin." },
            { id: "s8-2", text: "1 dizi isteyin." },
            {
              id: "s8-3",
              text: "NZBGet'te indirmenin başladığını ve bittiğini görün.",
            },
            {
              id: "s8-4",
              text: "Radarr ve Sonarr'da dosyanın kütüphane klasörüne taşındığını görün.",
            },
            {
              id: "s8-5",
              text: "Jellyfin'de ve oynatıcıda ikisinin de göründüğünü ve oynadığını kontrol edin.",
            },
          ],
        },
        {
          type: "table",
          columns: ["Sorun", "Ne yapılır"],
          rows: [
            [
              "502 Bad Gateway",
              "Uygulama kapalı ya da panel arkasındaki servise ulaşamıyor olabilir. Uygulamayı panelden yeniden başlatın ve biraz bekleyin. Docker'da docker compose ps ile çalışıp çalışmadığına bakın.",
            ],
            [
              "Radarr veya Sonarr NZBGet'e bağlanamıyor",
              "İndirme istemcisi ayarında kullanıcı adı ya da şifre boş kalmış olabilir. NZBGet'teki bilgileri aynen girip tekrar test edin.",
            ],
            [
              "Dosya kopyalanıyor, yer iki kat gidiyor ya da izin hatası var",
              "Uygulamalar aynı /data klasörünü görmüyor olabilir. Compose dosyasında hepsinin aynı klasörü bağladığını ve PUID/PGID değerlerinin aynı olduğunu kontrol edin.",
            ],
            [
              "Altyazı görüntüden ileri ya da geri gidiyor",
              "Oynatıcıda altyazı gecikmesini ayarlayın. Bazarr kullanıyorsanız altyazının dosyanın sürümüyle eşleştiğine bakın, gerekirse başka bir altyazı seçin.",
            ],
            [
              "İçerik bulunamıyor",
              "Prowlarr'da NZBGeek testini çalıştırın. Kalite profili çok dar seçildiyse genişletin.",
            ],
          ],
        },
      ],
    },
    {
      id: "adim-9",
      title: "Adım 9: Trakt ile otomatik izleme günlüğü (isteğe bağlı)",
      stepNumber: 9,
      icon: "clock",
      estimatedMinutes: 5,
      tip: "Infuse kullanıyorsan Trakt bağlantısını yalnızca tek tarafta (ya Jellyfin eklentisinde ya da Infuse içinde) açık bırak; ikisi birden açıksa aynı bölüm Trakt'a iki kez işlenebilir. Ayrıca aynı eklenti kataloğundan benzer şekilde Simkl veya anime için AniList gibi başka takip servisleri de eklenebilir.",
      why: "Disk alanı açmak için izlediğin film ve dizileri sonradan silsen bile neyi ne zaman izlediğin Trakt geçmişinde kalıcı olarak durur; yeni sezon takibi ve izleme istatistiklerin kendiliğinden güncel kalır.",
      blocks: [
        {
          type: "prose",
          text: "Jellyfin'de bir film veya dizi bölümünü bitirdiğinde otomatik olarak Trakt hesabına izlendi olarak işlenir. Buna scrobble denir. Böylece izleme günlüğünü elle tutman gerekmez. Bu adım isteğe bağlıdır ve Yol A ile Yol B'de aynıdır. Ekstra bir Docker uygulaması gerekmez; Jellyfin'in kendi eklenti kataloğu yeter.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "s9-1",
              text: "Ücretsiz bir Trakt hesabı açın. Hesabınız varsa giriş yapın.",
            },
            {
              id: "s9-2",
              text: "Jellyfin Yönetim Paneli (Dashboard) içinde Plugins, sonra Catalog bölümüne gidin. Trakt eklentisini kurun ve Jellyfin'i yeniden başlatın.",
            },
            {
              id: "s9-3",
              text: "Plugins, sonra My Plugins, sonra Trakt ayarlarına girin. Kendi Jellyfin kullanıcınızı seçip Authorize Device düğmesine basın. Ekranda çıkan kodu trakt.tv/activate adresinde onaylayın.",
            },
            {
              id: "s9-4",
              text: "Kullanıcı ayarlarında izleme geçmişi senkronizasyonunu açın: otomatik scrobble ve zamanlanmış eşitleme. Kaydedin. Kısa bir bölüm veya film işaretleyip Trakt geçmişine düştüğünü doğrulayın.",
            },
          ],
        },
      ],
    },
  ],
};
