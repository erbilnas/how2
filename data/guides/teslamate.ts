import type { Guide } from "./types";

const COMPOSE = `services:
  teslamate:
    image: teslamate/teslamate:latest
    restart: always
    environment:
      - ENCRYPTION_KEY=CHANGE_ME_ENCRYPTION_KEY
      - DATABASE_USER=teslamate
      - DATABASE_PASS=CHANGE_ME_DB_PASSWORD
      - DATABASE_NAME=teslamate
      - DATABASE_HOST=database
      - MQTT_HOST=mosquitto
    ports:
      - "127.0.0.1:4000:4000"
    volumes:
      - ./import:/opt/app/import
    cap_drop:
      - all

  database:
    image: postgres:16
    restart: always
    environment:
      - POSTGRES_USER=teslamate
      - POSTGRES_PASSWORD=CHANGE_ME_DB_PASSWORD
      - POSTGRES_DB=teslamate
    volumes:
      - teslamate-db:/var/lib/postgresql/data

  grafana:
    image: teslamate/grafana:latest
    restart: always
    environment:
      - DATABASE_USER=teslamate
      - DATABASE_PASS=CHANGE_ME_DB_PASSWORD
      - DATABASE_NAME=teslamate
      - DATABASE_HOST=database
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=CHANGE_ME_GRAFANA_PASS
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - teslamate-grafana-data:/var/lib/grafana

  mosquitto:
    image: eclipse-mosquitto:2
    restart: always
    command: mosquitto -c /mosquitto-no-auth.conf
    volumes:
      - mosquitto-conf:/mosquitto/config
      - mosquitto-data:/mosquitto/data

volumes:
  teslamate-db:
  teslamate-grafana-data:
  mosquitto-conf:
  mosquitto-data:`;

const DOCKER_INSTALL = `sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
# oturumu kapatip yeniden acin, sonra:
docker --version
docker compose version`;

const START = `docker compose up -d
docker compose ps`;

const SSH_TUNNEL = `ssh -L 4000:127.0.0.1:4000 -L 3000:127.0.0.1:3000 kullanici@sunucu-adresi`;

const BACKUP = `docker compose exec -T database pg_dump -U teslamate teslamate > ./teslamate.bck`;

const RESTORE = `# TeslaMate kaydini durdurun
docker compose stop teslamate

# public semasini silip yeniden kurun, cube ve earthdistance eklentilerini ekleyin
docker compose exec -T database psql -U teslamate teslamate -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public; CREATE EXTENSION cube WITH SCHEMA public; CREATE EXTENSION earthdistance WITH SCHEMA public;"

# Yedegi geri yukleyin
docker compose exec -T database psql -U teslamate teslamate < ./teslamate.bck

# TeslaMate kaydini yeniden acin
docker compose start teslamate`;

const MQTT_LAN = `# Home Assistant baska bir makinedeyse mosquitto servisine ekleyin.
# <lan-veya-tailscale-adresi> yerine TeslaMate makinesinin LAN veya Tailscale arayuz adresini yazin.
# 1883 portunu tum ag arayuzlerinde yayinlamayin. MQTT kimlik dogrulamasini acin.
    ports:
      - "<lan-veya-tailscale-adresi>:1883:1883"`;

export const teslamateGuide: Guide = {
  slug: "teslamate",
  title: "TeslaMate Kurulum Rehberi",
  summary:
    "Tesla'nın sürüş, şarj, tüketim ve pil sağlığı verilerini kendi kontrolünde tutup görsel grafiklerle izlemek için sıfırdan kurulum rehberi.",
  description:
    "Tesla'nın sürüş, şarj, tüketim ve pil sağlığı verilerini kendi kontrolünde tutup görsel grafiklerle izlemek için sıfırdan kurulum rehberi.",
  updatedLabel: "Aralık 2026",
  defaultPathId: "vps",
  glossary: [
    {
      term: "PostgreSQL",
      definition:
        "Sürüş, şarj ve pil kayıtlarının durduğu, TeslaMate'in kullandığı veritabanı.",
    },
    {
      term: "Grafana",
      definition:
        "Bu kayıtları grafik, tablo ve panolar halinde gösteren görüntüleme uygulaması.",
    },
    {
      term: "MQTT",
      definition:
        "Cihazların kısa durum mesajlarını birbirine ilettiği hafif haberleşme dili.",
    },
    {
      term: "VPS",
      definition:
        "İnternette kiraladığın, gün boyu açık duran sanal bilgisayar.",
    },
    {
      term: "Tailscale",
      definition:
        "Evdeki veya sunucudaki panele dışarıdan güvenli bağlanmayı sağlayan özel ağ uygulaması.",
    },
    {
      term: "Docker Compose",
      definition:
        "Birden fazla uygulamayı tek bir ayar dosyasıyla birlikte çalıştırma aracı.",
    },
    {
      term: "Refresh Token",
      definition:
        "Tesla şifreni sunucuda tutmadan, TeslaMate'in hesabına yeniden bağlanmasını sağlayan uzun ömürlü anahtar.",
      aliases: ["Refresh token", "refresh token"],
    },
    {
      term: "Ters Vekil",
      definition:
        "Gelen isteği içerideki uygulamaya ileten ve çoğu zaman HTTPS şifrelemesi ekleyen ara katman.",
      aliases: ["ters vekil", "reverse proxy"],
    },
  ],
  paths: [
    {
      id: "vps",
      label: "Yol A: Bulut sunucu (VPS, ör. Hetzner Cloud)",
      monthlyUsd: 4.5,
      setupMinutesMin: 40,
      setupMinutesMax: 60,
      summary: [
        {
          label: "Aylık maliyet",
          value: "~4,5 dolar, ~232 TL. Elektrik ve ev interneti size kalmaz.",
        },
        {
          label: "Kalemler",
          value:
            "Küçük bir VPS kirası, örnek Hetzner Cloud civarı aylık ~4-5 dolar. TeslaMate yazılımı ücretsizdir.",
        },
        {
          label: "Artıları",
          value:
            "7/24 kesintisiz kayıt. Her yerden erişim. Evdeki elektrik kesintisi veya kapalı PC kaydı durdurmaz.",
        },
        {
          label: "Eksileri",
          value:
            "Her ay sunucu kirası ödersiniz. Disk dolarsa paketi yükseltmek gerekir.",
        },
        {
          label: "Kime uygun",
          value: "Kaydın hiç durmamasını isteyen ve birkaç komut çalıştırabilene.",
        },
      ],
    },
    {
      id: "home",
      label: "Yol B: Evde eski PC / Raspberry Pi",
      monthlyUsd: 0,
      setupMinutesMin: 50,
      setupMinutesMax: 80,
      summary: [
        {
          label: "Aylık maliyet",
          value: "Sunucu kirası 0 TL. Elektrik gideri çok düşüktür.",
        },
        {
          label: "Kalemler",
          value:
            "Aylık sunucu kirası yok. Eski PC, mini PC veya 64 bit Raspberry Pi yeter. Dışarıdan erişim için Tailscale ücretsiz planda başlar.",
        },
        {
          label: "Artıları",
          value:
            "En ucuz yol. Veri evinizde kalır. Disk eklemek kolaydır.",
        },
        {
          label: "Eksileri",
          value:
            "Cihaz 7/24 açık kalmalı. Elektrik veya internet kesilirse o süre kayda yazılmaz. Dışarıdan bakmak için Tailscale gerekir.",
        },
        {
          label: "Kime uygun",
          value:
            "Evde boşta bir bilgisayarı olana ve cihazı sürekli açık bırakabilene.",
        },
      ],
    },
  ],
  sections: [
    {
      id: "genel",
      title: "Genel bakış",
      blocks: [
        {
          type: "prose",
          text: "Bu rehber, Tesla'nın sürüş, şarj, tüketim ve pil sağlığı verilerini kendi sunucunda tutman için. Kurulum bitince tarayıcıdan veya telefondan grafiklere bakarsın. Ücretli bulut takipçisine her ay abone olman gerekmez.",
        },
        {
          type: "flow",
          caption:
            "Bir kutuya tıkla. MQTT ve Home Assistant isteğe bağlıdır; ilk kurulumda şart değildir.",
          nodes: [
            {
              id: "tesla",
              title: "Tesla Hesabı",
              explanation:
                "Aracın verisi Tesla hesabından gelir. Şifreni sunucuya yazmazsın; kısa ömürlü anahtarlarla bağlanırsın.",
            },
            {
              id: "teslamate",
              title: "TeslaMate",
              explanation:
                "TeslaMate aracı düzenli sorar, sürüş ve şarjı kaydeder. Kayıt durmasın diye cihazın sürekli açık olması gerekir.",
            },
            {
              id: "postgres",
              title: "PostgreSQL",
              explanation:
                "Tüm geçmiş bu veritabanında durur. Yedek almazsan disk bozulunca grafikler de gider.",
            },
            {
              id: "grafana",
              title: "Grafana",
              explanation:
                "Hazır panolar sürüş, şarj, verimlilik ve pil sağlığını grafik olarak gösterir.",
            },
            {
              id: "browser",
              title: "Tarayıcı / Mobil",
              explanation:
                "Grafiklere bilgisayar tarayıcısından veya telefondan bakarsın. Önce güvenli erişimi kurman gerekir.",
            },
            {
              id: "mqtt",
              title: "MQTT / Home Assistant",
              explanation:
                "İstersen şarj durumu ve konum Home Assistant'a akar. İlk gün şart değildir.",
              badge: "İsteğe bağlı",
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
        "Yukarıdan yolu seçince özet ve kurulum notları değişir. Adımların çoğu iki yolda da aynıdır.",
      blocks: [
        { type: "pathSummary" },
        {
          type: "table",
          columns: ["", "Yol A: Bulut sunucu (VPS)", "Yol B: Evde eski PC / Raspberry Pi"],
          rows: [
            [
              "Aylık maliyet",
              "~4-5 dolar, ~232 TL civarı sunucu kirası",
              "Sunucu kirası 0 TL, elektrik çok düşük",
            ],
            [
              "Donanım",
              "Gerekmez, kiralık VPS yeter",
              "Eski PC, mini PC veya 64 bit Raspberry Pi",
            ],
            [
              "Kayıt",
              "7/24 kesintisiz, her yerden erişim",
              "Cihaz açık ve internet varken kayıt sürer",
            ],
            [
              "Kurulum",
              "Ubuntu + Docker Compose bir kez çalıştırılır",
              "Aynı Docker adımları, ev ağında",
            ],
            [
              "Dışarıdan bakmak",
              "Tailscale veya HTTPS ters vekil",
              "Tailscale önerilir, modemde port açılmaz",
            ],
            [
              "Kime uygun",
              "Kaydın hiç durmamasını isteyene",
              "Evde boşta cihazı olana",
            ],
          ],
        },
      ],
    },
    {
      id: "maliyet",
      title: "Maliyet ve ücretli takipçilerle kıyas",
      caption:
        "Aralık 2026 civarı kamuya açık liste fiyatları. Kur ve paketler değişebilir; satın almadan önce sağlayıcının sayfasına bakın.",
      blocks: [
        {
          type: "prose",
          text: "TeslaMate yazılımı ücretsizdir. Ödediğin şey ya küçük bir VPS kirasıdır ya da evdeki cihazın elektriğidir. TeslaFi ve Tessie ise aracı kendi bulutlarında tutar; kurulum daha kısadır ama veri sizin sunucunuzda durmaz.",
        },
        {
          type: "table",
          columns: ["", "TeslaMate", "TeslaFi", "Tessie"],
          rows: [
            [
              "Aylık ücret",
              "Yazılım 0. Yol A ~4-5 dolar VPS, Yol B 0 TL kira",
              "~7,99 dolar / ay",
              "Basic ~6,99 dolar / ay, Pro ~12,99 dolar / ay",
            ],
            [
              "Veri nerede durur",
              "Sizin PostgreSQL veritabanınızda",
              "TeslaFi bulutunda",
              "Tessie bulutunda",
            ],
            [
              "Grafikler",
              "Grafana panoları, kendi sunucunuzda",
              "Hazır web ve uygulama ekranları",
              "Hazır mobil ve web uygulama",
            ],
            [
              "Kurulum",
              "Docker ile bir kez kurulur",
              "Hesap açıp aracı bağlamak yeter",
              "Hesap açıp aracı bağlamak yeter",
            ],
            [
              "Uzaktan komut",
              "Kayıt ve grafik odaklıdır",
              "Komut ve uyarılar pakete dahildir",
              "Uygulama içinden kontrol ve otomasyon",
            ],
            [
              "Kime uygun",
              "Veriyi kendi kontrolünde tutmak isteyene",
              "Kurulumla uğraşmak istemeyene",
              "Telefon uygulaması ve uzaktan kontrol isteyene",
            ],
          ],
        },
        {
          type: "table",
          columns: ["Kalem", "Yol A: VPS", "Yol B: Ev cihazı"],
          rows: [
            [
              "Sunucu kirası",
              "Aylık ~4-5 dolar (örnek: Hetzner Cloud küçük paket)",
              "0 TL",
            ],
            [
              "Yazılım",
              "TeslaMate, PostgreSQL, Grafana ücretsiz",
              "Aynı, ücretsiz",
            ],
            [
              "Elektrik",
              "Kiraya dahildir",
              "Düşük; cihaz 7/24 açık kalır",
            ],
            [
              "Dışarıdan erişim",
              "Tailscale ücretsiz planda başlar",
              "Tailscale ücretsiz planda başlar",
            ],
            [
              "Yıllık kabaca",
              "~48-60 dolar sunucu",
              "Kira yok, yalnızca elektrik",
            ],
            [
              "Ücretli takipçiye göre",
              "TeslaFi ~96 dolar / yıl yerine kendi kaydın",
              "Aylık abonelik yok",
            ],
          ],
        },
        {
          type: "prose",
          text: "Hesap için 25 Aralık 2026 TCMB dolar satış kuru 51,55 TL alınırsa 4,5 dolar yaklaşık 232 TL eder. TeslaFi 7,99 dolar yaklaşık 412 TL, Tessie Basic 6,99 dolar yaklaşık 360 TL olur. TeslaMate Yol A bu yüzden çoğu ay daha ucuza gelir; asıl fark verinin sizin diskte durmasıdır.",
        },
      ],
    },
    {
      id: "kurulum",
      title: "Adım adım kurulum",
      caption:
        "Adım 0'dan Adım 7'ye sırayla git. Kutular tarayıcında saklanır. Adım 7 isteğe bağlıdır.",
      blocks: [
        {
          type: "prose",
          text: "İlk gün her şeyi birden açmaya çalışma. Önce servisleri ayağa kaldır, Tesla hesabını bağla, Grafana'da bir panoyu gör. Yedek ve Home Assistant sonra gelir.",
        },
      ],
    },
    {
      id: "adim-0",
      title: "Adım 0: Ön hazırlık ve yol seçimi",
      stepNumber: 0,
      icon: "list",
      estimatedMinutes: 10,
      tip: "Cihazın 7/24 açık kalacağından emin ol. TeslaMate kapalıyken o süre kayda yazılmaz.",
      why: "Yol ve donanım net değilse sonraki Docker adımları yarım kalır. Önce nereye kuracağını seçmek zaman kazandırır.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "tm-s0-1",
              text: "Yukarıdan Yol A (VPS) veya Yol B (ev cihazı) seçin.",
            },
            {
              id: "tm-s0-2",
              text: "Tesla hesabınızın açık olduğunu ve aracın bu hesapta göründüğünü kontrol edin.",
            },
            {
              id: "tm-s0-3",
              text: "En az 2 GB bellekli, sürekli açık kalacak bir makine hazırlayın. Raspberry Pi kullanacaksanız 64 bit sistem gerekir.",
            },
            {
              id: "tm-s0-4",
              text: "Makinede Docker ve Docker Compose kurulu olsun. Yoksa bir sonraki adımda kurulum komutları var.",
              pathIds: ["home"],
            },
            {
              id: "tm-s0-5",
              text: "VPS panelinden Ubuntu kurulu küçük bir sunucu oluşturun ve SSH ile bağlanabildiğinizi görün.",
              pathIds: ["vps"],
            },
          ],
        },
        {
          type: "prose",
          pathIds: ["vps"],
          text: "Yol A: Hetzner Cloud gibi bir sağlayıcıda küçük bir Ubuntu sunucu yeter. TeslaMate için 2 GB bellek önerilir. Sunucu oluşunca kendi bilgisayarınızdan bağlanın.",
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Yol B: Evdeki eski PC, mini PC veya Raspberry Pi 3 ve yenisi (64 bit) yeter. Cihazı mümkünse kabloyla ağa bağlayın. Ekran şart değil; kurulumdan sonra başka bir bilgisayardan yönetebilirsiniz.",
        },
        {
          type: "code",
          filename: "docker-kurulum.sh",
          language: "bash",
          code: DOCKER_INSTALL,
        },
      ],
    },
    {
      id: "adim-1",
      title: "Adım 1: docker-compose.yml hazırlama",
      stepNumber: 1,
      icon: "settings",
      estimatedMinutes: 12,
      tip: "CHANGE_ME ile başlayan üç değeri kendi uzun rastgele metinlerinizle değiştirin. Aynı veritabanı şifresini üç yerde birebir yazın.",
      why: "Örnek şifreler olduğu gibi kalırsa paneller herkese açık bir kapı gibi durur. Dosyayı şimdi düzeltmek sonradan veri taşımaktan kolaydır.",
      blocks: [
        {
          type: "prose",
          text: "Boş bir klasör açın, örneğin teslamate. Aşağıdaki dosyayı kopyalayıp docker-compose.yml adıyla kaydedin. ENCRYPTION_KEY Tesla anahtarlarını şifreler. DATABASE_PASS ve POSTGRES_PASSWORD aynı olmalıdır. Grafana ilk şifresi CHANGE_ME_GRAFANA_PASS yerindeki değerdir. TeslaMate ve Grafana portları yalnızca 127.0.0.1 üzerinde dinler; Docker bu portları tüm ağ arayüzlerinde yayınlamaz.",
        },
        {
          type: "code",
          filename: "docker-compose.yml",
          language: "yaml",
          code: COMPOSE,
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s1-1",
              text: "teslamate klasörünü oluşturup docker-compose.yml dosyasını kaydedin.",
            },
            {
              id: "tm-s1-2",
              text: "CHANGE_ME_ENCRYPTION_KEY değerini uzun rastgele bir metinle değiştirin.",
            },
            {
              id: "tm-s1-3",
              text: "CHANGE_ME_DB_PASSWORD değerini üç yerde aynı olacak şekilde değiştirin.",
            },
            {
              id: "tm-s1-4",
              text: "CHANGE_ME_GRAFANA_PASS değerini kendi Grafana şifrenizle değiştirin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-2",
      title: "Adım 2: Servisleri ayağa kaldırma",
      stepNumber: 2,
      icon: "download",
      estimatedMinutes: 8,
      tip: "İlk açılışta imajlar iner, birkaç dakika sürebilir. docker compose ps çıktısında servisler running görünmeli. Paneli açmadan önce güvenli erişimi kurun.",
      why: "Konteynerler ayakta değilse TeslaMate ve Grafana sayfaları hiç açılmaz. Portlar yalnızca 127.0.0.1 üzerinde durduğu için arayüzü açmadan önce tünel, Tailscale veya ters vekil gerekir.",
      blocks: [
        {
          type: "prose",
          text: "docker-compose.yml dosyasının olduğu klasörde aşağıdaki komutu çalıştırın. -d, servislerin arka planda kalmasını sağlar.",
        },
        {
          type: "code",
          filename: "servisleri-baslat.sh",
          language: "bash",
          code: START,
        },
        {
          type: "callout",
          kind: "tip",
          text: "Uyarı: Docker, yayınlanan portları iptables üzerinden doğrudan açar ve UFW gibi ana makine güvenlik duvarlarını varsayılan olarak atlar. Bu yüzden compose dosyası 4000 ve 3000 portlarını yalnızca 127.0.0.1 adresine bağlar. TeslaMate kendi giriş koruması olmadan çalışır; paneli kamu VPS IP'si üzerinden düz HTTP ile açmayın.",
        },
        {
          type: "prose",
          pathIds: ["vps"],
          text: "Yol A: VPS üzerinde paneli açmadan önce güvenli erişimi kurun. En sade yol, kendi bilgisayarınızda SSH tüneli açmaktır. Tünel açıkken tarayıcıda http://127.0.0.1:4000 TeslaMate, http://127.0.0.1:3000 Grafana olur. Alternatif olarak Tailscale kurup Tailscale Serve ile yerel portları yalnızca kendi Tailscale ağınıza açabilir veya kimlik doğrulamalı HTTPS ters vekil kullanabilirsiniz. Tesla tokenlarını ancak bu güvenli adresten girdikten sonra yapıştırın.",
        },
        {
          type: "code",
          filename: "ssh-tuneli.sh",
          language: "bash",
          pathIds: ["vps"],
          code: SSH_TUNNEL,
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Yol B: Cihazın başındaysanız tarayıcıda http://127.0.0.1:4000 açılır. Başka bir ev cihazından bakmak için SSH tüneli veya Tailscale kullanın. Portlar yalnızca loopback üzerinde olduğu için LAN adresi üzerinden 4000 açılmaz. Tesla tokenlarını kamu IP veya düz HTTP üzerinden girmeyin.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s2-1",
              text: "docker compose up -d komutunu çalıştırın.",
            },
            {
              id: "tm-s2-2",
              text: "docker compose ps ile teslamate, database, grafana ve mosquitto servislerinin çalıştığını görün.",
            },
            {
              id: "tm-s2-3",
              text: "Güvenli erişimi kurduktan sonra tarayıcıda http://127.0.0.1:4000 adresinin açıldığını kontrol edin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-3",
      title: "Adım 3: Tesla hesabını bağlama",
      stepNumber: 3,
      icon: "search",
      estimatedMinutes: 10,
      tip: "Refresh Token'ı sohbete, e-postaya veya ekran görüntüsüne yapıştırma. Bu anahtar araç konumunu görmeye yeter.",
      why: "Tesla şifresini sunucuda tutmak hem risklidir hem de Tesla giriş ekranı sık değişir. Token ile bağlanınca şifre yalnızca Tesla'nın kendi sayfasında kalır.",
      blocks: [
        {
          type: "prose",
          text: "TeslaMate ilk anahtarı kendi üretmez. Tesla Auth (masaüstü) veya Auth app for Tesla (iOS) ile Tesla'nın kendi giriş penceresinde oturum açın. Uygulama size bir Access Token ve bir Refresh Token gösterir. Tokenları yalnızca güvenli erişim kurulduktan sonra, http://127.0.0.1:4000 veya kimlik doğrulamalı HTTPS adresinde yapıştırın. Kamu VPS IP'si üzerinden düz HTTP kullanmayın. Şifreniz sunucuya yazılmaz.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s3-1",
              text: "Tesla Auth veya Auth app for Tesla uygulamasını kendi cihazınıza kurun.",
            },
            {
              id: "tm-s3-2",
              text: "Tesla'nın kendi giriş ekranında oturum açın. Gerekirse doğrulama kodunu girin.",
            },
            {
              id: "tm-s3-3",
              text: "Access Token ve Refresh Token değerlerini kopyalayın, kimseyle paylaşmayın.",
            },
            {
              id: "tm-s3-4",
              text: "Güvenli erişim açıkken http://127.0.0.1:4000 sayfasında iki anahtarı yapıştırıp girişi tamamlayın. Aracın listede göründüğünü kontrol edin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-4",
      title: "Adım 4: Grafana'ya ilk giriş ve şifre değiştirme",
      stepNumber: 4,
      icon: "library",
      estimatedMinutes: 8,
      tip: "İlk girişten sonra Grafana şifresini hemen değiştir. Panolar boşsa kısa bir sürüş veya şarj kaydı oluşmasını bekle.",
      why: "Kayıtlar veritabanında dursa da grafikleri Grafana çizer. Şifre değişmezse panoları gören herkes ayarlara da girebilir.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "tm-s4-1",
              text: "Güvenli erişim açıkken http://127.0.0.1:3000 adresini açın. Kullanıcı adı admin, şifre compose dosyasına yazdığınız Grafana şifresidir.",
            },
            {
              id: "tm-s4-2",
              text: "Grafana yeni şifre isterse kendi güçlü şifrenizi kaydedin.",
            },
            {
              id: "tm-s4-3",
              text: "Dashboards listesinden sürüş, şarj, verimlilik ve pil sağlığı panolarını açın.",
            },
            {
              id: "tm-s4-4",
              text: "TeslaMate ayarlarında Web App ve Dashboards adreslerini kaydedin ki iki panel birbirine bağlansın.",
            },
          ],
        },
        {
          type: "prose",
          text: "İlk saatlerde bazı grafikler boş olabilir. Araç uyurken TeslaMate onu uyandırmaz; kısa bir sürüş veya şarj sonrası panolar dolmaya başlar.",
        },
      ],
    },
    {
      id: "adim-5",
      title: "Adım 5: Güvenli uzaktan erişim",
      stepNumber: 5,
      icon: "play",
      estimatedMinutes: 10,
      tip: "4000 ve 3000 portlarını şifresiz internete açma. TeslaMate'in kendi giriş koruması yoktur; Grafana da tek başına yeterli kilit değildir.",
      why: "Paneller konum ve sürüş geçmişi tutar. Açık port, bu geçmişi internetteki herkese gösterebilir. Docker UFW gibi güvenlik duvarlarını atladığı için loopback bağını bozmayın.",
      blocks: [
        {
          type: "callout",
          kind: "tip",
          text: "Uyarı: Docker, yayınlanan portları iptables ile doğrudan açar ve UFW gibi ana makine güvenlik duvarlarını varsayılan olarak atlar. 4000 ve 3000 portlarını tüm ağ arayüzlerine açmayın. Dışarıdan bakmak için SSH tüneli, Tailscale veya HTTPS ve giriş korumalı bir ters vekil kullanın.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s5-1",
              text: "Sunucuya Tailscale kurun, bakacağınız telefon ve bilgisayara da ekleyin. Tailscale Serve ile yerel 4000 ve 3000 portlarını yalnızca kendi ağınıza açın veya Tailscale üzerinden SSH tüneli kullanın.",
            },
            {
              id: "tm-s5-2",
              text: "Tailscale veya SSH tüneli açıkken panelleri http://127.0.0.1:4000 ve http://127.0.0.1:3000 üzerinden deneyin. Modemde port açmayın.",
            },
            {
              id: "tm-s5-3",
              text: "İsterseniz Caddy veya benzeri bir ters vekil ile HTTPS ve ek giriş koruması kurun. Ters vekil yerel 127.0.0.1 portlarına bağlansın.",
            },
            {
              id: "tm-s5-4",
              text: "4000 ve 3000 portlarının yalnızca 127.0.0.1 üzerinde dinlediğini ve herkese açık olmadığını kontrol edin.",
            },
          ],
        },
        {
          type: "prose",
          pathIds: ["home"],
          text: "Yol B: Cihaz başında http://127.0.0.1:4000 yeter. Evdeki başka bir cihazdan veya dışarıdan bakmak için SSH tüneli ya da Tailscale kullanın. Modemde port yönlendirmeyin.",
        },
        {
          type: "prose",
          pathIds: ["vps"],
          text: "Yol A: Portlar 127.0.0.1 üzerinde kalsa da compose dosyasını tüm ağ arayüzlerine yayınlayacak şekilde değiştirmeyin. SSH tüneli, Tailscale veya kimlik doğrulamalı HTTPS ters vekil olmadan paneli açmayın.",
        },
      ],
    },
    {
      id: "adim-6",
      title: "Adım 6: Otomatik veritabanı yedeği",
      stepNumber: 6,
      icon: "folder",
      estimatedMinutes: 8,
      tip: "Yedek dosyasını aynı diskte bırakma. Başka bir bilgisayara veya harici diske kopyala.",
      why: "Sürüş ve şarj geçmişi PostgreSQL içindedir. Disk giderse Grafana panoları da boş kalır. Tesla eski kayıtları geri vermez.",
      blocks: [
        {
          type: "prose",
          text: "Yedek için compose klasöründe şu komutu çalıştırın. -T, zamanlanmış görevde de çalışması için gereklidir.",
        },
        {
          type: "code",
          filename: "yedek.sh",
          language: "bash",
          code: BACKUP,
        },
        {
          type: "prose",
          text: "Geri yüklemeden önce TeslaMate kaydını durdurun. Dolu bir veritabanına doğrudan yedek basmak tablo zaten var ve yinelenen anahtar hataları çıkarır. Önce public şemasını silip yeniden oluşturun, cube ve earthdistance eklentilerini kurun, sonra yedeği yükleyin ve TeslaMate kaydını yeniden açın. Elinizdeki yedeğin doğru dosya olduğundan emin olun.",
        },
        {
          type: "code",
          filename: "geri-yukle.sh",
          language: "bash",
          code: RESTORE,
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s6-1",
              text: "pg_dump komutuyla teslamate.bck yedeğini alın.",
            },
            {
              id: "tm-s6-2",
              text: "Yedek dosyasını sunucu dışına kopyalayın.",
            },
            {
              id: "tm-s6-3",
              text: "crontab veya benzeri bir zamanlayıcıya günlük yedek ekleyin.",
            },
            {
              id: "tm-s6-4",
              text: "Geri yükleme komutlarını bir yere not edin; denemek için ayrı bir test kopyası kullanın.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-7",
      title: "Adım 7: Home Assistant ile MQTT bağlantısı (isteğe bağlı)",
      stepNumber: 7,
      icon: "check",
      estimatedMinutes: 10,
      tip: "MQTT portunu internete açma. Home Assistant ile TeslaMate aynı ev ağında veya aynı Tailscale ağında konuşsun.",
      why: "MQTT bağlanınca şarj durumu, konum ve iklimlendirme Home Assistant otomasyonlarına girdi olur. İlk kayıt için şart değildir.",
      blocks: [
        {
          type: "prose",
          text: "Compose dosyasında Mosquitto zaten vardır. TeslaMate ham teslamate/cars/... MQTT konularını yayınlar. TeslaMate ayarlarında Home Assistant keşfi diye bir anahtar yoktur. Home Assistant aynı makinede Docker içindeyse aracı adı mosquitto yeter. Home Assistant başka bir makinedeyse, örneğin Raspberry Pi üzerindeki HAOS, mosquitto 1883 portunu LAN veya Tailscale arayüzünde yayınlamalıdır. Portu tüm ağ arayüzlerinde açmayın ve MQTT kimlik doğrulamasını yapılandırın. Home Assistant tarafında TeslaMate resmi Home Assistant belgelerine göre MQTT sensör tanımlarını YAML yapılandırmasına ekleyin veya bir topluluk köprüsü ya da eklentisi kullanın. Bu adım isteğe bağlıdır.",
        },
        {
          type: "code",
          filename: "mosquitto-lan.yml",
          language: "yaml",
          code: MQTT_LAN,
        },
        {
          type: "checklist",
          items: [
            {
              id: "tm-s7-1",
              text: "Home Assistant'ta MQTT entegrasyonunu ekleyin. Aynı makinede mosquitto, başka makinede LAN veya Tailscale arayüzündeki 1883 adresini ve MQTT kimlik bilgilerini girin.",
            },
            {
              id: "tm-s7-2",
              text: "TeslaMate resmi belgelerine göre Home Assistant YAML yapılandırmasına MQTT sensör tanımlarını ekleyin veya bir topluluk köprüsü kullanın.",
            },
            {
              id: "tm-s7-3",
              text: "Şarj durumu, konum veya iklimlendirme için bir sensörün Home Assistant'ta göründüğünü kontrol edin.",
            },
            {
              id: "tm-s7-4",
              text: "İsterseniz eve gelince iklimlendirmeyi açmak gibi basit bir otomasyon deneyin.",
            },
          ],
        },
      ],
    },
  ],
};
