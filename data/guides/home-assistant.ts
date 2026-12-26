import type { Guide } from "./types";

const COMPOSE = `services:
  homeassistant:
    container_name: homeassistant
    image: ghcr.io/home-assistant/home-assistant:stable
    volumes:
      - ./config:/config
      - /etc/localtime:/etc/localtime:ro
    restart: unless-stopped
    stop_grace_period: 60s
    privileged: true
    network_mode: host
    environment:
      TZ: Europe/Istanbul`;

const DOCKER_INSTALL = `sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
# oturumu kapatip yeniden acin, sonra:
docker --version
docker compose version`;

const START = `docker compose up -d
docker compose ps`;

export const homeAssistantGuide: Guide = {
  slug: "home-assistant",
  title: "Home Assistant Kurulum Rehberi",
  summary:
    "Evindeki ışıkları, prizleri, sensörleri ve iklimlendirmeyi tek uygulamada toplayıp buluta bağımlı kalmadan otomatikleştirmek için sıfırdan kurulum rehberi.",
  description:
    "Evindeki ışıkları, prizleri, sensörleri ve iklimlendirmeyi tek uygulamada toplayıp buluta bağımlı kalmadan otomatikleştirmek için sıfırdan kurulum rehberi.",
  updatedLabel: "Aralık 2026",
  defaultPathId: "haos",
  glossary: [
    {
      term: "HAOS",
      definition:
        "Home Assistant'ı tek başına çalıştırmak için hazırlanmış, güncellemesi kolay işletim sistemi.",
      aliases: ["Home Assistant OS", "Home Assistant Operating System"],
    },
    {
      term: "Zigbee",
      definition:
        "Ampul ve sensörlerin kendi düşük güç ağıyla konuştuğu, Wi-Fi kullanmayan ev protokolü.",
    },
    {
      term: "Matter",
      definition:
        "Farklı marka cihazların aynı ev uygulamasında anlaşmasını hedefleyen ortak standart.",
      aliases: ["Matter/Thread", "Thread"],
    },
    {
      term: "MQTT",
      definition:
        "Cihazların kısa durum mesajlarını birbirine ilettiği hafif haberleşme dili.",
    },
    {
      term: "Otomasyon",
      definition:
        "Bir koşul olunca Home Assistant'ın kendi kendine yaptığı iş, örneğin gün batımında ışığı açmak.",
      aliases: ["otomasyon", "Otomasyonlar"],
    },
    {
      term: "Add-on",
      definition:
        "HAOS içindeki mağazadan tek tıkla kurulan ek uygulama, örneğin yedek veya MQTT aracısı.",
      aliases: ["Add-on mağazası", "eklenti"],
    },
    {
      term: "HACS",
      definition:
        "Topluluk yapımı Home Assistant eklentilerini mağaza gibi kurmayı sağlayan araç.",
    },
    {
      term: "Tailscale",
      definition:
        "Evdeki Home Assistant'a dışarıdan güvenli bağlanmayı sağlayan özel ağ uygulaması.",
    },
  ],
  paths: [
    {
      id: "haos",
      label: "Yol A: Home Assistant OS (Raspberry Pi / Mini PC, önerilen)",
      monthlyUsd: 0,
      setupMinutesMin: 35,
      setupMinutesMax: 55,
      summary: [
        {
          label: "Aylık maliyet",
          value: "Yazılım 0 TL. Cihaz elektriği çok düşüktür. Nabu Casa isteğe bağlıdır.",
        },
        {
          label: "Kalemler",
          value:
            "Raspberry Pi veya mini PC bir kez alınır. HAOS, Add-on mağazası ve yedekleme hazır gelir.",
        },
        {
          label: "Artıları",
          value:
            "En sorunsuz yol. Tek tıkla güncelleme, dahili Add-on mağazası ve otomatik yedekleme vardır.",
        },
        {
          label: "Eksileri",
          value:
            "Cihaz yalnızca Home Assistant için ayrılır. Üzerinde başka masaüstü işi çalıştırmak zordur.",
        },
        {
          label: "Kime uygun",
          value: "İlk kez kuran ve en az uğraşla başlamak isteyene. Önerilen yol budur.",
        },
      ],
    },
    {
      id: "docker",
      label: "Yol B: Docker (Evde hazır Linux PC)",
      monthlyUsd: 0,
      setupMinutesMin: 45,
      setupMinutesMax: 70,
      summary: [
        {
          label: "Aylık maliyet",
          value: "Mevcut Linux PC kullanılıyorsa ek kira 0 TL. Elektrik zaten vardır.",
        },
        {
          label: "Kalemler",
          value:
            "Hazır Linux bilgisayar + Docker Compose. Add-on mağazası gelmez; ek işleri kendiniz kurarsınız.",
        },
        {
          label: "Artıları",
          value:
            "Aynı makinede başka servisler durabilir. Mevcut diski ve ağı kullanırsınız.",
        },
        {
          label: "Eksileri",
          value:
            "Kurulum ve güncelleme size kalır. Zigbee çubuğu için USB paylaşımı gerekir. HAOS kadar hazır değildir.",
        },
        {
          label: "Kime uygun",
          value: "Evde zaten Linux çalışan bir bilgisayarı olana.",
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
          text: "Bu rehber, evdeki ışık, priz, sensör ve iklimlendirmeyi tek uygulamada toplaman için. Cihazlar mümkün olduğunca ev ağında konuşur. İnternet kesilse bile temel kontrolün sende kalması hedeflenir.",
        },
        {
          type: "flow",
          caption:
            "Bir kutuya tıkla. Zigbee için ayrı bir koordinatör gerekir; yalnızca Wi-Fi cihazlarla da başlayabilirsin.",
          nodes: [
            {
              id: "devices",
              title: "Akıllı Cihazlar",
              explanation:
                "Ampul, priz ve sensörler Wi-Fi, Zigbee veya Matter ile konuşur. İlk gün birkaç cihaz yeter.",
              badge: "Wi-Fi / Zigbee / Matter",
            },
            {
              id: "network",
              title: "Yerel Ağ & Koordinatör",
              explanation:
                "Cihazlar ev modemine veya Zigbee koordinatörüne bağlanır. İnternet olmasa da yerel kontrol sürebilir.",
            },
            {
              id: "hass",
              title: "Home Assistant",
              explanation:
                "Home Assistant cihazları tek listede toplar. Durumu görür, komut gönderir ve kayıt tutar.",
            },
            {
              id: "automations",
              title: "Otomasyonlar",
              explanation:
                "Gün batımı veya eve geliş gibi bir koşul olunca ışık kendiliğinden açılır. Kod yazman gerekmez.",
            },
            {
              id: "phone",
              title: "Telefon & Kontrol Paneli",
              explanation:
                "Telefondaki uygulama ve sade bir kontrol paneli ile evin durumunu görür, tek dokunuşla yönetirsin.",
            },
            {
              id: "remote",
              title: "Uzaktan Erişim",
              explanation:
                "Dışarıdayken Tailscale veya Nabu Casa ile bağlanırsın. Paneli şifresiz internete açmazsın.",
              badge: "Tailscale / Nabu Casa",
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
        "Yukarıdan yolu seçince özet ve kurulum notları değişir. İlk açılıştan sonrası iki yolda da benzerdir.",
      blocks: [
        { type: "pathSummary" },
        {
          type: "table",
          columns: ["", "Home Assistant OS", "Docker"],
          rows: [
            [
              "Add-on mağazası",
              "Var, tek tıkla kurulur",
              "Yok, ek servisleri kendiniz kurarsınız",
            ],
            [
              "Kurulum kolaylığı",
              "Raspberry Pi Imager veya HAOS imajı ile yazılır",
              "docker-compose.yml ve birkaç komut gerekir",
            ],
            [
              "Bakım",
              "Güncelleme ve yedek arayüzden yürür",
              "İmajı ve yedeği siz yönetirsiniz",
            ],
            [
              "Esneklik",
              "Cihaz Home Assistant'a ayrılır",
              "Aynı Linux PC'de başka servisler durabilir",
            ],
            [
              "Önerilen donanım",
              "Raspberry Pi 4/5 veya mini PC",
              "Hazır Linux PC, mümkünse kablolu ağ",
            ],
            [
              "Kime uygun",
              "İlk kurulumu en sade yoldan isteyene",
              "Zaten Docker kullanan eve",
            ],
          ],
        },
        {
          type: "table",
          columns: ["", "Wi-Fi", "Zigbee", "Matter / Thread"],
          rows: [
            [
              "Ne zaman mantıklı",
              "Tek tük priz veya ampul, hızlı başlangıç",
              "Çok sayıda sensör ve ampul, kararlı ev ağı",
              "Yeni cihaz alırken ortak standart isteyen eve",
            ],
            [
              "Ek donanım",
              "Çoğu zaman gerekmez",
              "USB Zigbee koordinatörü gerekir",
              "Matter destekli cihaz; Thread için sınır yönlendirici",
            ],
            [
              "Ağ yükü",
              "Modemi kalabalıklaştırabilir",
              "Kendi düşük güç ağı, Wi-Fi'yi yormaz",
              "Yerel ağda çalışır, markalar arası ortak dil",
            ],
            [
              "İnternet kesilince",
              "Buluta bağlı ucuz cihazlar susabilir",
              "Yerel koordinatörle kontrol sürebilir",
              "Yerel kurulumda kontrol sürebilir",
            ],
            [
              "Başlangıç önerisi",
              "İlk deneme için 1-2 cihaz",
              "Ev büyüdükçe asıl omurga",
              "Yeni alırken kutuda Matter yazıyorsa tercih edin",
            ],
          ],
        },
      ],
    },
    {
      id: "kurulum",
      title: "Adım adım kurulum",
      caption:
        "Adım 0'dan Adım 7'ye sırayla git. Kutular tarayıcında saklanır. Adım 7'deki HACS ve TeslaMate bağlantısı isteğe bağlıdır.",
      blocks: [
        {
          type: "prose",
          text: "İlk gün bütün evi bağlamaya çalışma. Önce Home Assistant'ı aç, bir cihaz ekle, bir otomasyon dene. Yedek ve uzaktan erişim sonra gelir.",
        },
      ],
    },
    {
      id: "adim-0",
      title: "Adım 0: Donanım ve kurulum yolu seçimi",
      stepNumber: 0,
      icon: "list",
      estimatedMinutes: 8,
      tip: "Mümkünse cihazı kabloyla ağa bağla. Wi-Fi kurulumda işe yarar ama 7/24 kayıt için kablo daha sakindir.",
      why: "Yanlış yol seçilirse ya Add-on mağazası gelmez ya da mevcut bilgisayar gereksiz yere silinir. Önce donanımı netleştirmek sonraki adımları kısaltır.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "ha-s0-1",
              text: "Yukarıdan Yol A (HAOS) veya Yol B (Docker) seçin.",
            },
            {
              id: "ha-s0-2",
              text: "Yol A için Raspberry Pi 4/5 (en az 2 GB) veya boş bir mini PC ayırın. microSD yerine mümkünse SSD tercih edin.",
              pathIds: ["haos"],
            },
            {
              id: "ha-s0-3",
              text: "Yol B için sürekli açık kalacak bir Linux bilgisayar ayırın. Üzerinde Docker çalışabilmeli.",
              pathIds: ["docker"],
            },
            {
              id: "ha-s0-4",
              text: "İlk deneme için bir akıllı priz, ampul veya sensör seçin. Zigbee kullanacaksanız USB koordinatörü de hazırlayın.",
            },
          ],
        },
        {
          type: "prose",
          pathIds: ["haos"],
          text: "Yol A önerilir. HAOS, Add-on mağazası, tek tıkla güncelleme ve yedeklemeyi hazır getirir. Mini PC veya Raspberry Pi yalnızca bu işe ayrılır.",
        },
        {
          type: "prose",
          pathIds: ["docker"],
          text: "Yol B, evde zaten Linux çalışan bir PC varsa mantıklıdır. Home Assistant diğer servislerle yan yana durur. Add-on mağazası bu yolda yoktur.",
        },
      ],
    },
    {
      id: "adim-1",
      title: "Adım 1: Kurulum",
      stepNumber: 1,
      icon: "settings",
      estimatedMinutes: 20,
      tip: "Yol A'da kartı yazmadan önce doğru diski seç. Yanlış disk seçilirse o diskteki dosyalar silinir.",
      why: "Home Assistant ayakta değilse cihaz ekleme ve otomasyon ekranları hiç açılmaz. Bu adım bütün kurulumun temelidir.",
      blocks: [
        {
          type: "prose",
          pathIds: ["haos"],
          text: "Yol A: Bilgisayarınıza Raspberry Pi Imager kurun. Cihaz listesinden Raspberry Pi modelinizi seçin. İşletim sistemi olarak Other specific-purpose OS, sonra Home Assistant and home automation, sonra kendi modelinize uygun Home Assistant OS satırını seçin. Kartı yazın, cihaza takın, güç ve ağ kablosunu bağlayın. İlk açılış 20 dakikayı bulabilir. Tarayıcıda homeassistant.local:8123 adresini deneyin.",
        },
        {
          type: "prose",
          pathIds: ["docker"],
          text: "Yol B: Linux PC'de Docker yoksa önce aşağıdaki kurulum komutlarını çalıştırın. Sonra boş bir klasörde docker-compose.yml dosyasını kaydedin. network_mode: host, cihaz keşfinin ev ağını görmesi için gereklidir.",
        },
        {
          type: "code",
          pathIds: ["docker"],
          filename: "docker-kurulum.sh",
          language: "bash",
          code: DOCKER_INSTALL,
        },
        {
          type: "code",
          pathIds: ["docker"],
          filename: "docker-compose.yml",
          language: "yaml",
          code: COMPOSE,
        },
        {
          type: "code",
          pathIds: ["docker"],
          filename: "servisleri-baslat.sh",
          language: "bash",
          code: START,
        },
        {
          type: "checklist",
          items: [
            {
              id: "ha-s1-1",
              text: "Raspberry Pi Imager ile HAOS imajını doğru karta veya diske yazın.",
              pathIds: ["haos"],
            },
            {
              id: "ha-s1-2",
              text: "Cihazı ağa bağlayıp ilk açılışın bitmesini bekleyin.",
              pathIds: ["haos"],
            },
            {
              id: "ha-s1-3",
              text: "Tarayıcıda homeassistant.local:8123 veya http://<sunucu-ip>:8123 adresinin açıldığını görün.",
              pathIds: ["haos"],
            },
            {
              id: "ha-s1-4",
              text: "Docker ve Docker Compose kurulu olsun, kullanıcı docker grubuna eklensin.",
              pathIds: ["docker"],
            },
            {
              id: "ha-s1-5",
              text: "docker-compose.yml kaydedilsin ve docker compose up -d çalıştırılsın.",
              pathIds: ["docker"],
            },
            {
              id: "ha-s1-6",
              text: "Tarayıcıda http://<sunucu-ip>:8123 adresinin açıldığını görün.",
              pathIds: ["docker"],
            },
          ],
        },
      ],
    },
    {
      id: "adim-2",
      title: "Adım 2: İlk açılış, hesap ve ev konumu",
      stepNumber: 2,
      icon: "search",
      estimatedMinutes: 8,
      tip: "Ev konumunu yaklaşık seçmen yeterli. Gün doğumu ve gün batımı otomasyonları bu noktaya bakarak saat hesaplar.",
      why: "Hesap ve konum yoksa hem panele giremezsin hem de güneş saatine bağlı otomasyonlar yanlış zamanda çalışır.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "ha-s2-1",
              text: "Karşılama ekranında kendi kullanıcı hesabınızı oluşturun. Bu hesap yönetici olur.",
            },
            {
              id: "ha-s2-2",
              text: "Ev adını yazın ve konum olarak evinizin bulunduğu yeri seçin.",
            },
            {
              id: "ha-s2-3",
              text: "Saat diliminin Europe/Istanbul olduğunu kontrol edin.",
            },
            {
              id: "ha-s2-4",
              text: "İlk tarama bittikten sonra ana ekranın açıldığını görün.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-3",
      title: "Adım 3: İlk cihazları ekleme",
      stepNumber: 3,
      icon: "download",
      estimatedMinutes: 12,
      tip: "Önce tek bir cihaz ekle ve aç-kapa dene. Hepsi birden gelmezse sorun o cihazda mı ağda mı, ayırmak kolaylaşır.",
      why: "Cihaz listesi boşsa otomasyonun çalıştıracağı bir şey olmaz. İlk başarılı ekleme sonraki cihazlar için şablon olur.",
      blocks: [
        {
          type: "prose",
          text: "Home Assistant birçok Wi-Fi cihazı kendiliğinden bulur. Ayarlar, Cihazlar ve hizmetler altında keşfedilenleri onaylayın. Zigbee için USB koordinatörü takıp Zigbee Home Automation veya ZHA benzeri entegrasyonu ekleyin, sonra cihazı eşleştirme kipine alın. Matter cihazlarda kutudaki eşleştirme kodunu kullanın.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "ha-s3-1",
              text: "Otomatik keşif listesine bakın ve tanıdığınız bir cihazı ekleyin.",
            },
            {
              id: "ha-s3-2",
              text: "Eklenen cihazı panelden açıp kapatın veya sensör değerinin değiştiğini görün.",
            },
            {
              id: "ha-s3-3",
              text: "Zigbee kullanıyorsanız koordinatörü takın, entegrasyonu ekleyin ve bir cihazı eşleştirin.",
            },
            {
              id: "ha-s3-4",
              text: "Matter cihazınız varsa uygulamadan eşleştirme koduyla ekleyin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-4",
      title: "Adım 4: İlk pratik otomasyonu yazma",
      stepNumber: 4,
      icon: "play",
      estimatedMinutes: 10,
      tip: "İlk otomasyonu kodsuz kur. Tetikleyici olarak gün batımı veya eve geliş, eylem olarak ışığı aç yeter.",
      why: "Otomasyon, Home Assistant'ı uzaktan kumanda olmaktan çıkarıp evi kendi kendine yöneten hale getirir.",
      blocks: [
        {
          type: "prose",
          text: "Ayarlar, Otomasyonlar ve sahneler, Otomasyon oluştur yolunu izleyin. Tetikleyici olarak Güneş, Gün batımı seçin. Eylem olarak ışığı açın. Kaydedin. İsterseniz ikinci bir otomasyonda telefonunuz eve gelince aynı ışığı açın. Bunların hiçbiri için YAML yazmanız gerekmez.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "ha-s4-1",
              text: "Yeni bir otomasyon oluşturun, tetikleyici olarak gün batımını seçin.",
            },
            {
              id: "ha-s4-2",
              text: "Eylem olarak bir ışığı veya prizi açın ve otomasyonu kaydedin.",
            },
            {
              id: "ha-s4-3",
              text: "Otomasyonu elle çalıştırıp cihazın tepki verdiğini görün.",
            },
            {
              id: "ha-s4-4",
              text: "İsterseniz eve gelince ışığı açan ikinci bir otomasyon ekleyin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-5",
      title: "Adım 5: Kontrol panelini sadeleştirme ve mobil uygulama",
      stepNumber: 5,
      icon: "library",
      estimatedMinutes: 8,
      tip: "İlk panele yalnızca sık kullandığın 4-5 kontrolü koy. Kalabalık panel, kurulumu bitmiş gibi hissettirmez.",
      why: "Sade bir panel ve telefon uygulaması, evdeki herkesin sistemi kullanabilmesini sağlar.",
      blocks: [
        {
          type: "checklist",
          items: [
            {
              id: "ha-s5-1",
              text: "Kontrol panelini düzenleyin, kullanmadığınız kartları kaldırın.",
            },
            {
              id: "ha-s5-2",
              text: "Sık kullandığınız ışık, priz ve bir sensörü ilk ekrana alın.",
            },
            {
              id: "ha-s5-3",
              text: "Telefona Home Assistant uygulamasını kurun ve aynı hesapla giriş yapın.",
            },
            {
              id: "ha-s5-4",
              text: "Uygulamadan bir cihazı açıp kapatarak ev ağında kontrolün çalıştığını görün.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-6",
      title: "Adım 6: Dışarıdan güvenli erişim",
      stepNumber: 6,
      icon: "folder",
      estimatedMinutes: 10,
      tip: "8123 portunu modemden internete açma. Dışarıdan bağlanmak için Tailscale veya Nabu Casa kullan.",
      why: "Açık panel, evdeki kilit, kamera ve konum bilgisine dışarıdan yol verir. Güvenli tünel bu kapıyı kapatır.",
      blocks: [
        {
          type: "prose",
          text: "İki sade yol vardır. Tailscale ücretsiz özel ağ kurar; hem Home Assistant cihazına hem telefona kurulur. Nabu Casa (Home Assistant Cloud) ücretli ve daha kolaydır: Aralık 2026 liste fiyatı aylık 6,50 dolar, yıllık 65 dolar civarındadır ve uzaktan erişimin yanında bulut yedek de sunar. İkisinden birini seçmeniz yeter.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "ha-s6-1",
              text: "Tailscale veya Nabu Casa arasından birini seçin.",
            },
            {
              id: "ha-s6-2",
              text: "Seçtiğiniz yöntemi Home Assistant cihazına ve telefonunuza kurun.",
            },
            {
              id: "ha-s6-3",
              text: "Telefonu mobil veriye alıp panele dışarıdan girebildiğinizi deneyin.",
            },
            {
              id: "ha-s6-4",
              text: "Modemde 8123 portunun internete açık olmadığını kontrol edin.",
            },
          ],
        },
      ],
    },
    {
      id: "adim-7",
      title: "Adım 7: Otomatik yedekleme ve isteğe bağlı eklentiler",
      stepNumber: 7,
      icon: "check",
      estimatedMinutes: 10,
      tip: "Yedek dosyasını yalnızca cihazın kendi diskinde bırakma. Ara sıra başka bir yere kopyala.",
      why: "Kart veya disk bozulursa otomasyonlar ve cihaz adları gider. Düzenli yedek, kurulumu baştan yapmayı önler.",
      blocks: [
        {
          type: "prose",
          pathIds: ["haos"],
          text: "Yol A: Ayarlar, Sistem, Yedeklemeler bölümünden otomatik yedeği açın. İsterseniz yedeği Nabu Casa veya başka bir dış konuma da gönderin. Add-on mağazasından ihtiyaç oldukça ek uygulama kurabilirsiniz.",
        },
        {
          type: "prose",
          pathIds: ["docker"],
          text: "Yol B: config klasörünü düzenli kopyalayın. Bu klasör cihazlar, otomasyonlar ve geçmişi tutar. Add-on mağazası olmadığı için MQTT gibi ek işleri ayrı konteyner olarak kurarsınız.",
        },
        {
          type: "prose",
          text: "HACS isteğe bağlıdır; topluluk eklentilerini kurmayı kolaylaştırır. TeslaMate kullanıyorsanız MQTT ile şarj durumu ve konumu Home Assistant'a alabilirsiniz. İkisi de ilk gün şart değildir.",
        },
        {
          type: "checklist",
          items: [
            {
              id: "ha-s7-1",
              text: "Otomatik yedeklemeyi açın veya config klasörü için düzenli kopya planı yapın.",
            },
            {
              id: "ha-s7-2",
              text: "Bir yedek alın ve dosyanın oluştuğunu görün.",
            },
            {
              id: "ha-s7-3",
              text: "İsterseniz HACS kurulumunu sonraya bırakın; ilk gün zorunlu değildir.",
            },
            {
              id: "ha-s7-4",
              text: "TeslaMate kullanıyorsanız MQTT ile bir araç sensörünün geldiğini kontrol edin.",
            },
          ],
        },
      ],
    },
  ],
};
