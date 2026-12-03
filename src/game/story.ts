import { TOTAL_CHAPTERS, clampChapter, type BiomeId, type ChapterId, type Language } from "./rules";

export interface ActCopy {
  code: string;
  name: string;
  subtitle: string;
  rangeLabel: string;
}

export interface ChapterStory {
  name: string;
  subtitle: string;
  floorTag: string;
  speaker: string;
  briefing: string;
  miniBossName: string;
  finalBossName: string;
  radioWave1: string;
  radioWave10: string;
}

export const ACTS_COPY: Record<Language, Record<BiomeId, ActCopy>> = {
  en: {
    1: {
      code: "I",
      name: "SECTOR 07: THE BREACH",
      subtitle: "OUTER QUARANTINE PERIMETER",
      rangeLabel: "01–10",
    },
    2: {
      code: "II",
      name: "CRIMSON MINES",
      subtitle: "GEOTHERMAL EXTRACTION DEPTHS",
      rangeLabel: "11–20",
    },
    3: {
      code: "III",
      name: "CRYO LABS",
      subtitle: "SUB-ZERO MEMORY VAULTS",
      rangeLabel: "21–30",
    },
    4: {
      code: "IV",
      name: "TOXIC SWAMP",
      subtitle: "BIO-MUTATION RESERVOIR",
      rangeLabel: "31–40",
    },
    5: {
      code: "V",
      name: "THE HIVE CORE",
      subtitle: "OMEGA ALIEN NEXUS",
      rangeLabel: "41–50",
    },
  },
  tr: {
    1: {
      code: "I",
      name: "SEKTÖR 07: İHLAL HATTI",
      subtitle: "DIŞ KARANTİNA ÇEMBERİ",
      rangeLabel: "01–10",
    },
    2: {
      code: "II",
      name: "KIZIL MADENLER",
      subtitle: "JEOTERMAL KAZI DERİNLİKLERİ",
      rangeLabel: "11–20",
    },
    3: {
      code: "III",
      name: "KRİYO LABORATUVARI",
      subtitle: "SIFIR ALTI HAFIZA MAHZENLERİ",
      rangeLabel: "21–30",
    },
    4: {
      code: "IV",
      name: "ZEHİRLİ BATAKLIK",
      subtitle: "BİYO-MUTASYON HAVZASI",
      rangeLabel: "31–40",
    },
    5: {
      code: "V",
      name: "KOVAN ÇEKİRDEĞİ",
      subtitle: "OMEGA UZAYLI MERKEZİ",
      rangeLabel: "41–50",
    },
  },
};

type StoryBilingual = Record<Language, ChapterStory>;

const STORY_DATA: Record<number, StoryBilingual> = {
  // ================= ACT I: SECTOR 07 (01–10) =================
  1: {
    en: {
      name: "Outer Gate Zero",
      subtitle: "PERIMETER CONTAINMENT",
      floorTag: "SECTOR 07 // GATE 01",
      speaker: "COMMANDER VEX",
      briefing:
        "Outer quarantine shields collapsed three minutes ago. Hold Gate Zero and purge the first breach wave before the grid fails.",
      miniBossName: "BREACH STALKER",
      finalBossName: "GATECRASHER ALPHA",
      radioWave1: "VEX: Perimeter sensors are red. Purge every swarm at Gate Zero, Knight!",
      radioWave10: "VEX: Heavy siege frame inbound! Bring down Gatecrasher Alpha!",
    },
    tr: {
      name: "Sıfır Dış Kapısı",
      subtitle: "DIŞ KARANTİNA HATTI",
      floorTag: "SEKTÖR 07 // KAPI 01",
      speaker: "KOMUTAN VEX",
      briefing:
        "Dış karantina kalkanları üç dakika önce çöktü. Ana şebeke çökmeden Sıfır Kapısı'nı savun ve ilk dalgayı püskürt.",
      miniBossName: "İHLAL TAKİPÇİSİ",
      finalBossName: "KAPI KIRICI ALFA",
      radioWave1: "VEX: Çevre sensörleri kıpkırmızı. Sıfır Kapısı'nı temizle, Şövalye!",
      radioWave10: "VEX: Ağır kuşatma ünitesi yaklaşıyor! Kapı Kırıcı Alfa'yı yok et!",
    },
  },
  2: {
    en: {
      name: "Broken Checkpoint",
      subtitle: "TRANSIT CORRIDOR B",
      floorTag: "SECTOR 07 // CHECKPOINT 02",
      speaker: "COMMANDER VEX",
      briefing:
        "The corridor turrets went dark right after the distress beacon tripped. Sweep the transit lane and recover the relay feed.",
      miniBossName: "RIOT ENFORCER",
      finalBossName: "BARRICADE MECH",
      radioWave1: "VEX: Automated turrets are dead. You're the only gun left in Corridor B.",
      radioWave10: "VEX: Rogue defense mech blocking the checkpoint! Scrap it!",
    },
    tr: {
      name: "Yıkık Kontrol Noktası",
      subtitle: "GEÇİŞ KORİDORU B",
      floorTag: "SEKTÖR 07 // NOKTA 02",
      speaker: "KOMUTAN VEX",
      briefing:
        "Acil durum sinyali çalar çalmaz koridor taretleri sustu. Geçiş hattını temizle ve röle bağlantısını geri al.",
      miniBossName: "BASKIN MUHAFIZI",
      finalBossName: "BARİKAT MEKASI",
      radioWave1: "VEX: Otomatik taretler devre dışı. Koridor B'deki tek güç sensin.",
      radioWave10: "VEX: Kontrolden çıkmış savunma mekası yolu kapattı! Parçala!",
    },
  },
  3: {
    en: {
      name: "Silent Hangar",
      subtitle: "EVACUATION BAY 03",
      floorTag: "SECTOR 07 // HANGAR 03",
      speaker: "ENGINEER KAI",
      briefing:
        "Evacuation shuttles never launched—something welded the bay doors shut from inside. Clear the tarmac before the swarm nests.",
      miniBossName: "CARGO CRUSHER",
      finalBossName: "HANGAR SENTINEL",
      radioWave1: "KAI: The dropships are frozen on deck. Keep them off the fuel lines!",
      radioWave10: "KAI: Hangar Sentinel locked onto your chassis—watch its charge!",
    },
    tr: {
      name: "Sessiz Hangar",
      subtitle: "TAHLİYE PİSTİ 03",
      floorTag: "SEKTÖR 07 // HANGAR 03",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Tahliye mekikleri hiç kalkmadı; içeriden bir şey hangar kapılarını mühürlemiş. Sürü yuva yapmadan pisti temizle.",
      miniBossName: "KARGO EZİCİSİ",
      finalBossName: "HANGAR NÖBETÇİSİ",
      radioWave1: "KAI: İndirme gemileri güvertede kaldı. Yakıt hatlarından uzak tut!",
      radioWave10: "KAI: Hangar Nöbetçisi zırhına kilitlendi—saldırısına dikkat et!",
    },
  },
  4: {
    en: {
      name: "Relay Tower",
      subtitle: "SIGNAL ARRAY 04",
      floorTag: "SECTOR 07 // RELAY 04",
      speaker: "COMMANDER VEX",
      briefing:
        "Long-range orbital uplinks are jamming our tactical map. Fight to the base of Relay Tower and silence the parasite drones.",
      miniBossName: "SIGNAL LEECH",
      finalBossName: "OVERLOAD DRONE",
      radioWave1: "VEX: Static is flooding the channel. Push through those recon drones!",
      radioWave10: "VEX: High-output Overload Drone spotted above the spire! Shoot it down!",
    },
    tr: {
      name: "Röle Kulesi",
      subtitle: "SİNYAL ANTENİ 04",
      floorTag: "SEKTÖR 07 // RÖLE 04",
      speaker: "KOMUTAN VEX",
      briefing:
        "Uzun menzilli yörünge hatları parazit altında. Röle Kulesi tabanına ilerle ve parazit dronları sustur.",
      miniBossName: "SİNYAL SÜLÜĞÜ",
      finalBossName: "AŞIRI YÜK DRONU",
      radioWave1: "VEX: Kanal parazit dolu. Keşif dronlarının arasından yar ve geç!",
      radioWave10: "VEX: Kule tepesinde yüksek enerjili Aşırı Yük Dronu belirdi! Düşür onu!",
    },
  },
  5: {
    en: {
      name: "Blackout Deck",
      subtitle: "SUB-STATION 05",
      floorTag: "SECTOR 07 // DECK 05",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Auxiliary generators are draining into an unknown shaft beneath the deck. Hold position while my telemetry traces the draw.",
      miniBossName: "SURGE HOUND",
      finalBossName: "VOLT REAVER",
      radioWave1: "ARIA: Ambient power is dropping fast. Stay inside the emergency beacons.",
      radioWave10: "ARIA: Warning—Volt Reaver siphoning grid core! Neutralize it!",
    },
    tr: {
      name: "Karartma Güvertesi",
      subtitle: "TRAFO İSTASYONU 05",
      floorTag: "SEKTÖR 07 // GÜVERTE 05",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Yedek jeneratörlerin gücü güvertenin altındaki bilinmeyen bir kuyuya çekiliyor. Telemetri taramam bitene kadar hattı tut.",
      miniBossName: "AKIM TAZISI",
      finalBossName: "VOLT YAĞMACISI",
      radioWave1: "ARIA: Güç seviyesi hızla düşüyor. Acil durum işaretçilerinden ayrılma.",
      radioWave10: "ARIA: Uyarı—Volt Yağmacısı çekirdeği emiyor! Hemen etkisiz hale getir!",
    },
  },
  6: {
    en: {
      name: "Ammo Depot",
      subtitle: "ORDNANCE VAULT 06",
      floorTag: "SECTOR 07 // DEPOT 06",
      speaker: "ENGINEER KAI",
      briefing:
        "The swarm cracked the ordnance locks and weaponized our scrap loaders. Watch your step around live plasma crates.",
      miniBossName: "BLAST LOADER",
      finalBossName: "SIEGE ARTILLERY",
      radioWave1: "KAI: Volatile creepers are feeding on raw plasma cells—keep your distance!",
      radioWave10: "KAI: Siege Artillery unit active in the vault! Flank its armor!",
    },
    tr: {
      name: "Mühimmat Deposu",
      subtitle: "CEPHANE MAHZENİ 06",
      floorTag: "SEKTÖR 07 // DEPO 06",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Sürü cephanelik kilitlerini kırdı ve yükleyici robotları silaha çevirdi. Plazma kasalarının etrafında tetikte ol.",
      miniBossName: "PATLAYICI YÜKLEYİCİ",
      finalBossName: "KUŞATMA TOPÇUSU",
      radioWave1: "KAI: Patlayıcı sürüngenler plazma pillerini yiyor—mesafeni koru!",
      radioWave10: "KAI: Mahzende Kuşatma Topçusu devreye girdi! Yanından dolaş!",
    },
  },
  7: {
    en: {
      name: "Security Core",
      subtitle: "BULKHEAD CONTROL 07",
      floorTag: "SECTOR 07 // CORE 07",
      speaker: "COMMANDER VEX",
      briefing:
        "Automated bulkheads are sealing behind you, trapping patrols inside. Break through Security Core and override the lockdown.",
      miniBossName: "WARDEN MK-II",
      finalBossName: "LOCKDOWN TITAN",
      radioWave1: "VEX: Blast doors are slamming shut across Sector 07. Don't get boxed in!",
      radioWave10: "VEX: Lockdown Titan guarding the override console—tear it apart!",
    },
    tr: {
      name: "Güvenlik Çekirdeği",
      subtitle: "BÖLME KONTROLÜ 07",
      floorTag: "SEKTÖR 07 // ÇEKİRDEK 07",
      speaker: "KOMUTAN VEX",
      briefing:
        "Otomatik bölmeler arkandan kapanarak devriyeleri içeride hapsediyor. Güvenlik Çekirdeği'ni yar ve kilidi aç.",
      miniBossName: "MUHAFIZ MK-II",
      finalBossName: "KİLİT TİTANI",
      radioWave1: "VEX: Sektör 07'de zırhlı kapılar kapanıyor. Köşeye sıkışma!",
      radioWave10: "VEX: Kilit Titanı kontrol konsolunu koruyor—parçala onu!",
    },
  },
  8: {
    en: {
      name: "Radar Bunker",
      subtitle: "DEEP SCANNER 08",
      floorTag: "SECTOR 07 // RADAR 08",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Deep-ground radar just pinged massive tunnels directly below Sector 07. This wasn't an orbital landing—they came from below.",
      miniBossName: "ECHO TRACKER",
      finalBossName: "RADAR HORROR",
      radioWave1: "ARIA: Seismic echoes confirm vast caverns beneath the bunker floor.",
      radioWave10: "ARIA: Unknown apex bio-cyber form emerging from the scanner pit!",
    },
    tr: {
      name: "Radar Sığınağı",
      subtitle: "DERİN TARAYICI 08",
      floorTag: "SEKTÖR 07 // RADAR 08",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Yeraltı radarı Sektör 07'nin tam altında dev tüneller tespit etti. Yörüngeden inmediler—yerin altından geldiler.",
      miniBossName: "YANKI İZLEYİCİ",
      finalBossName: "RADAR KABUSU",
      radioWave1: "ARIA: Sismik yankılar sığınağın altında dev mağaralar olduğunu doğruluyor.",
      radioWave10: "ARIA: Tarayıcı çukurundan biyo-siber bir canavar yükseliyor!",
    },
  },
  9: {
    en: {
      name: "Armory Bridge",
      subtitle: "BLASTWAY OVERPASS 09",
      floorTag: "SECTOR 07 // BRIDGE 09",
      speaker: "COMMANDER VEX",
      briefing:
        "The elevator down to the Crimson Mines lies across Armory Bridge. Expect heavy resistance—something huge is guarding the descent.",
      miniBossName: "IRON VANGUARD",
      finalBossName: "BRIDGE DREADNOUGHT",
      radioWave1: "VEX: One bridge left before the mine shaft. Keep your plasma hot!",
      radioWave10: "VEX: Bridge Dreadnought blocking the elevator ramp! Punch through!",
    },
    tr: {
      name: "Cephanelik Köprüsü",
      subtitle: "GEÇİT ÜSTÜ 09",
      floorTag: "SEKTÖR 07 // KÖPRÜ 09",
      speaker: "KOMUTAN VEX",
      briefing:
        "Kızıl Madenler'e inen asansör Cephanelik Köprüsü'nün diğer ucunda. Ağır direniş bekle—inişi devasa bir makine koruyor.",
      miniBossName: "DEMİR ÖNCÜ",
      finalBossName: "KÖPRÜ ZIRHLISI",
      radioWave1: "VEX: Maden kuyusundan önceki son köprü. Plazmanı soğutma!",
      radioWave10: "VEX: Köprü Zırhlısı asansör rampasını kesti! Yolunu aç!",
    },
  },
  10: {
    en: {
      name: "Sector 07: Cyber Breach",
      subtitle: "CONTAINMENT NEXUS · ACT I FINALE",
      floorTag: "SECTOR 07 // NEXUS 10",
      speaker: "COMMANDER VEX",
      briefing:
        "The Cyber-Behemoth MK-I is tearing the surface elevator apart. Destroy this Act I war-machine to open the descent into Crimson Mines.",
      miniBossName: "BREACH WARDEN",
      finalBossName: "CYBER-BEHEMOTH MK-I",
      radioWave1: "VEX: Final surface defense line! Survive ten waves and take the lift!",
      radioWave10:
        "VEX: Cyber-Behemoth MK-I locked on! Watch its sweeping laser below half health!",
    },
    tr: {
      name: "Sektör 07: Siber İhlal",
      subtitle: "KARANTİNA MERKEZİ · AKT I FİNALİ",
      floorTag: "SEKTÖR 07 // MERKEZ 10",
      speaker: "KOMUTAN VEX",
      briefing:
        "Siber Dev MK-I yüzey asansörünü parçalıyor. Kızıl Madenler'e inişi açmak için Akt I'in bu savaş makinesini yok et.",
      miniBossName: "İHLAL MUHAFIZI",
      finalBossName: "SİBER DEV MK-I",
      radioWave1: "VEX: Yüzeydeki son savunma hattı! On dalgayı atlat ve asansörü ele geçir!",
      radioWave10:
        "VEX: Siber Dev MK-I kilitlendi! Canı yarıya inince süpürücü lazerine dikkat et!",
    },
  },

  // ================= ACT II: CRIMSON MINES (11–20) =================
  11: {
    en: {
      name: "Descent Elevator",
      subtitle: "GEOTHERMAL SHAFT 11",
      floorTag: "CRIMSON MINES // SHAFT 11",
      speaker: "ENGINEER KAI",
      briefing:
        "Ambient heat just spiked past 90 degrees as the lift hit Level 11. Magma crawlers are clinging to the shaft cables.",
      miniBossName: "SHAFT BORER",
      finalBossName: "CABLE SCORCHER",
      radioWave1: "KAI: Welcome to Crimson Mines. Watch out—fire swarms move faster in the heat!",
      radioWave10: "KAI: Cable Scorcher climbing the lift frame! Knock it into the pit!",
    },
    tr: {
      name: "İniş Asansörü",
      subtitle: "JEOTERMAL KUYU 11",
      floorTag: "KIZIL MADENLER // KUYU 11",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Asansör 11. kata ulaştığında ortam ısısı 90 dereceyi geçti. Magma sürüngenleri kuyu halatlarına tırmanıyor.",
      miniBossName: "KUYU DELİCİSİ",
      finalBossName: "HALAT KAVURUCU",
      radioWave1: "KAI: Kızıl Madenler'e hoş geldin. Dikkat—ateş sürüleri sıcakta çok hızlıdır!",
      radioWave10: "KAI: Halat Kavurucu asansör iskeletine tırmanıyor! Çukura gönder onu!",
    },
  },
  12: {
    en: {
      name: "Basalt Tunnel",
      subtitle: "EXCAVATION LINE 12",
      floorTag: "CRIMSON MINES // TUNNEL 12",
      speaker: "COMMANDER VEX",
      briefing:
        "Miners vanished mid-shift—their drills are still running unattended. Follow the rails deeper and clear the ambushers.",
      miniBossName: "MAGMA STALKER",
      finalBossName: "DRILL MAULER",
      radioWave1: "VEX: Rail lines are blocked with slag. Stay nimble around those fireballs!",
      radioWave10: "VEX: Heavy mining Drill Mauler charging down the tracks!",
    },
    tr: {
      name: "Bazalt Tüneli",
      subtitle: "KAZI HATTI 12",
      floorTag: "KIZIL MADENLER // TÜNEL 12",
      speaker: "KOMUTAN VEX",
      briefing:
        "Madenciler vardiya ortasında kaybolmuş; matkapları hâlâ başıboş çalışıyor. Rayları takip et ve pusuyu dağıt.",
      miniBossName: "MAGMA TAKİPÇİSİ",
      finalBossName: "MATKAP PARÇALAYICI",
      radioWave1: "VEX: Raylar cürufla dolmuş. Ateş toplarının arasında çevik kal!",
      radioWave10: "VEX: Ağır maden Matkap Parçalayıcısı raylardan üzerine geliyor!",
    },
  },
  13: {
    en: {
      name: "Lava Forge",
      subtitle: "SMELTER BAY 13",
      floorTag: "CRIMSON MINES // FORGE 13",
      speaker: "ENGINEER KAI",
      briefing:
        "Something reprogrammed the automated smelters to cast alien chitin-steel alloys. Shut down the foundry before another wave hatches.",
      miniBossName: "SLAG GOLEM",
      finalBossName: "FORGE OVERSEER",
      radioWave1: "KAI: The furnaces are pouring armor plating onto the swarm!",
      radioWave10: "KAI: Forge Overseer stepped out of the molten vat! Melt its core!",
    },
    tr: {
      name: "Lav Ocağı",
      subtitle: "ERGİTME BÖLMESİ 13",
      floorTag: "KIZIL MADENLER // OCAK 13",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Bir güç otomatik eritme ocaklarını uzaylı kitin-çelik alaşımı dökmeye programlamış. Yeni bir sürü çıkmadan ocağı sustur.",
      miniBossName: "CÜRUF GOLEMİ",
      finalBossName: "OCAK GÖZETMENİ",
      radioWave1: "KAI: Fırınlar sürülerin üstüne zırh plakaları döküyor!",
      radioWave10: "KAI: Ocak Gözetmeni erimiş kazandan çıktı! Çekirdeğini erit!",
    },
  },
  14: {
    en: {
      name: "Obsidian Bridge",
      subtitle: "THERMAL SPAN 14",
      floorTag: "CRIMSON MINES // SPAN 14",
      speaker: "COMMANDER VEX",
      briefing:
        "A narrow basalt arch spans an open magma lake. Use your phase dash carefully—there is nowhere to retreat here.",
      miniBossName: "EMBER KNIGHT",
      finalBossName: "OBSIDIAN WARDEN",
      radioWave1: "VEX: Crosswinds are superheated over the lake. Keep moving!",
      radioWave10: "VEX: Obsidian Warden holds the far gate! Break its armor!",
    },
    tr: {
      name: "Obsidyen Köprü",
      subtitle: "TERMAL GEÇİT 14",
      floorTag: "KIZIL MADENLER // GEÇİT 14",
      speaker: "KOMUTAN VEX",
      briefing:
        "Dar bir bazalt kemer açık bir magma gölünün üzerinden geçiyor. Faz atılımını dikkatli kullan—geri çekilecek yer yok.",
      miniBossName: "KÖZ ŞÖVALYESİ",
      finalBossName: "OBSİDYEN MUHAFIZ",
      radioWave1: "VEX: Gölün üzerindeki rüzgâr yakıcı seviyede. Durmadan hareket et!",
      radioWave10: "VEX: Obsidyen Muhafız karşı kapıyı tutuyor! Zırhını kır!",
    },
  },
  15: {
    en: {
      name: "Ash Cavern",
      subtitle: "VENTILATION DRIFT 15",
      floorTag: "CRIMSON MINES // CAVERN 15",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Thermal imaging shows hundreds of heat signatures burrowing through ash drifts—they're tunneling toward the planet's mantle.",
      miniBossName: "ASH VIPER",
      finalBossName: "CINDER HYDRA",
      radioWave1: "ARIA: Particulate ash is choking optical sensors. Rely on radar!",
      radioWave10: "ARIA: Cinder Hydra erupting from the ash bank! Focus fire!",
    },
    tr: {
      name: "Kül Mağarası",
      subtitle: "HAVALANDIRMA TÜNELİ 15",
      floorTag: "KIZIL MADENLER // MAĞARA 15",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Termal tarama kül yığınlarını kazan yüzlerce ısı izi gösteriyor—gezegenin mantosuna doğru tünel açıyorlar.",
      miniBossName: "KÜL ENGİREĞİ",
      finalBossName: "KOR HİDRASI",
      radioWave1: "ARIA: Kül bulutu optik sensörleri boğuyor. Radarına güven!",
      radioWave10: "ARIA: Kor Hidrası kül tepesinden fırladı! Ateşi yoğunlaştır!",
    },
  },
  16: {
    en: {
      name: "Fuel Conduit",
      subtitle: "PLASMA PIPELINE 16",
      floorTag: "CRIMSON MINES // PIPE 16",
      speaker: "ENGINEER KAI",
      briefing:
        "They're tapping directly into the colony's geothermal plasma lines. Cut off the siphon valves before Sector 07 loses power.",
      miniBossName: "PIPE BURNER",
      finalBossName: "REACTOR LEECH",
      radioWave1: "KAI: Pressure gauges are spiking! Watch for volatile creepers near the valves!",
      radioWave10: "KAI: Reactor Leech latched onto the main pipeline! Blast it off!",
    },
    tr: {
      name: "Yakıt Hattı",
      subtitle: "PLAZMA BORU HATTI 16",
      floorTag: "KIZIL MADENLER // HAT 16",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Koloninin jeotermal plazma hatlarına doğrudan sızıyorlar. Sektör 07 gücü kaybetmeden önce emme vanalarını kes.",
      miniBossName: "BORU YAKICISI",
      finalBossName: "REAKTÖR SÜLÜĞÜ",
      radioWave1: "KAI: Basınç göstergeleri fırladı! Vanaların yanındaki patlayıcılara dikkat!",
      radioWave10: "KAI: Reaktör Sülüğü ana boru hattına yapıştı! Kopar onu!",
    },
  },
  17: {
    en: {
      name: "Core Siphon",
      subtitle: "MAGMA EXTRACTOR 17",
      floorTag: "CRIMSON MINES // SIPHON 17",
      speaker: "COMMANDER VEX",
      briefing:
        "Now we see why they dug here: the alien Hive isn't mining ore—it's harvesting planetary heat to hatch deeper nests.",
      miniBossName: "PYRO AEGIS",
      finalBossName: "THERMAL JUGGERNAUT",
      radioWave1: "VEX: Shielded brutes incoming! Dash behind Aegis units to bypass their guard!",
      radioWave10: "VEX: Thermal Juggernaut emerging from the extractor core!",
    },
    tr: {
      name: "Çekirdek Emici",
      subtitle: "MAGMA ÇIKARICI 17",
      floorTag: "KIZIL MADENLER // EMİCİ 17",
      speaker: "KOMUTAN VEX",
      briefing:
        "Neden buraya kazdıklarını artık anlıyoruz: Kovan cevher çıkarmıyor—derin yuvaları ısıtmak için gezegenin çekirdeğini emiyor.",
      miniBossName: "ALEV KALKANLI",
      finalBossName: "TERMAL EZİCİ",
      radioWave1: "VEX: Kalkanlı devler geliyor! Aegis birimlerinin arkasına atılarak vur!",
      radioWave10: "VEX: Termal Ezici çekirdek emicisinden çıkıyor!",
    },
  },
  18: {
    en: {
      name: "Magma Chamber",
      subtitle: "CALDERA RING 18",
      floorTag: "CRIMSON MINES // CALDERA 18",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Fissures across the caldera floor pulse in sync with a subterranean heartbeat. Something colossal is waking beneath the stone.",
      miniBossName: "CALDERA BEAST",
      finalBossName: "MOLTEN BEHEMOTH",
      radioWave1: "ARIA: Floor fractures are widening. Dodge red impact telegraphs!",
      radioWave10: "ARIA: Molten Behemoth rising from the caldera vent!",
    },
    tr: {
      name: "Magma Odası",
      subtitle: "KALDERA HALKASI 18",
      floorTag: "KIZIL MADENLER // KALDERA 18",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Kaldera zeminindeki çatlaklar yeraltı kalp atışıyla senkronize titreşiyor. Taşların altında devasa bir şey uyanıyor.",
      miniBossName: "KALDERA CANAVARI",
      finalBossName: "ERİMİŞ DEV",
      radioWave1: "ARIA: Zemin çatlakları genişliyor. Kırmızı tehlike alanlarından kaç!",
      radioWave10: "ARIA: Erimiş Dev kaldera bacasından yükseliyor!",
    },
  },
  19: {
    en: {
      name: "Furnace Gate",
      subtitle: "DEEP SEAL 19",
      floorTag: "CRIMSON MINES // GATE 19",
      speaker: "COMMANDER VEX",
      briefing:
        "Just past Furnace Gate lies the central shaft to the Cryo Vaults. Break through the vanguard guarding the blast seal.",
      miniBossName: "CINDER GUARD",
      finalBossName: "FURNACE WARLORD",
      radioWave1: "VEX: Enemy density at maximum! Keep your orbitals spinning!",
      radioWave10: "VEX: Furnace Warlord stands before the final thermal seal—destroy it!",
    },
    tr: {
      name: "Fırın Kapısı",
      subtitle: "DERİN MÜHÜR 19",
      floorTag: "KIZIL MADENLER // KAPI 19",
      speaker: "KOMUTAN VEX",
      briefing:
        "Fırın Kapısı'nın hemen ötesinde Kriyo Mahzenleri'ne inen ana şaft var. Mühür kapısını tutan öncüleri dağıt.",
      miniBossName: "KÖZ MUHAFIZI",
      finalBossName: "FIRIN SAVAŞ LORDU",
      radioWave1: "VEX: Düşman yoğunluğu zirvede! Yörünge kalkanlarını aktif tut!",
      radioWave10: "VEX: Fırın Savaş Lordu son termal mührün önünde duruyor—yok et!",
    },
  },
  20: {
    en: {
      name: "Crimson Mines: Inferno",
      subtitle: "CORE FURNACE · ACT II FINALE",
      floorTag: "CRIMSON MINES // CORE 20",
      speaker: "COMMANDER VEX",
      briefing:
        "The Inferno Colossus commands the entire thermal siphon. Extinguish it across ten brutal waves and breach into the Cryo Labs below.",
      miniBossName: "MAGMA FORGE TITAN",
      finalBossName: "INFERNO COLOSSUS",
      radioWave1: "VEX: Act II climax! The furnace core is critical—hold nothing back!",
      radioWave10: "VEX: Inferno Colossus awakened! Beware its sweeping thermal beam!",
    },
    tr: {
      name: "Kızıl Madenler: Cehennem",
      subtitle: "ÇEKİRDEK FIRINI · AKT II FİNALİ",
      floorTag: "KIZIL MADENLER // ÇEKİRDEK 20",
      speaker: "KOMUTAN VEX",
      briefing:
        "Cehennem Devi tüm termal emiciyi yönetiyor. On acımasız dalga boyunca onu söndür ve aşağıdaki Kriyo Laboratuvarı'na in.",
      miniBossName: "MAGMA OCAĞI TİTANI",
      finalBossName: "CEHENNEM DEVİ",
      radioWave1: "VEX: Akt II finali! Fırın çekirdeği kritik seviyede—tüm gücünle saldır!",
      radioWave10: "VEX: Cehennem Devi uyandı! Süpürücü termal ışınından sakın!",
    },
  },

  // ================= ACT III: CRYO LABS (21–30) =================
  21: {
    en: {
      name: "Cryo Airlock",
      subtitle: "SUB-ZERO THRESHOLD 21",
      floorTag: "CRYO LAB // AIRLOCK 21",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Temperature plummeted to -140°C past the thermal bulkhead. Watch for frost orbs—they freeze servomotors on impact.",
      miniBossName: "FROST SENTRY",
      finalBossName: "RIME BREAKER",
      radioWave1: "ARIA: Ice projectiles slow your movement speed. Keep dodging!",
      radioWave10: "ARIA: Rime Breaker sealing the airlock! Shatter its shell!",
    },
    tr: {
      name: "Kriyo Hava Kilidi",
      subtitle: "SIFIR ALTI EŞİĞİ 21",
      floorTag: "KRİYO LAB // KİLİT 21",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Termal kapının ardında sıcaklık -140°C'ye düştü. Buz kürelerine dikkat et—çarptığında hareket motorlarını yavaşlatırlar.",
      miniBossName: "AYAZ NÖBETÇİSİ",
      finalBossName: "KIRAĞI KIRICI",
      radioWave1: "ARIA: Buz mermileri hızını düşürür. Sürekli kaçın!",
      radioWave10: "ARIA: Kırağı Kırıcı hava kilidini mühürlüyor! Kabuğunu parçala!",
    },
  },
  22: {
    en: {
      name: "Stasis Ward",
      subtitle: "SPECIMEN BAY 22",
      floorTag: "CRYO LAB // STASIS 22",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Rows of shattered cryo-pods line the ward. The colony wasn't merely mining down here—they were studying ancient Void specimens.",
      miniBossName: "STASIS STALKER",
      finalBossName: "CRYO WARDEN",
      radioWave1: "ARIA: Stasis pods failed months before the breach. Stalkers are hunting!",
      radioWave10: "ARIA: Cryo Warden patrolling the specimen aisle—take it down!",
    },
    tr: {
      name: "Staz Koğuşu",
      subtitle: "ÖRNEK BÖLMESİ 22",
      floorTag: "KRİYO LAB // STAZ 22",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Koridor boyunca kırılmış kriyo-kapsüller sıralı. Koloni burada sadece maden kazmıyordu—kadim Hiçlik örneklerini inceliyordu.",
      miniBossName: "STAZ TAKİPÇİSİ",
      finalBossName: "KRİYO MUHAFIZI",
      radioWave1: "ARIA: Staz kapsülleri ihlalden aylar önce açılmış. Takipçiler avlanıyor!",
      radioWave10: "ARIA: Kriyo Muhafızı koridorda devriye geziyor—onu indir!",
    },
  },
  23: {
    en: {
      name: "Frozen Archive",
      subtitle: "MEMORY MATRIX 23",
      floorTag: "CRYO LAB // ARCHIVE 23",
      speaker: "VOID KNIGHT",
      briefing:
        "My armor ID matches an encrypted file on these cryo-servers. Keep the drones off the terminal while ARIA decrypts Project Knight.",
      miniBossName: "DATA PHANTOM",
      finalBossName: "ARCHIVE KEEPER",
      radioWave1: "KNIGHT: Project Knight logs are intact inside these glass racks.",
      radioWave10: "ARIA: Security protocol triggered—Archive Keeper approaching!",
    },
    tr: {
      name: "Donmuş Arşiv",
      subtitle: "HAFIZA MATRİSİ 23",
      floorTag: "KRİYO LAB // ARŞİV 23",
      speaker: "HİÇLİK ŞÖVALYESİ",
      briefing:
        "Zırh kimliğim bu kriyo-sunuculardaki şifreli bir dosyayla eşleşiyor. ARIA 'Şövalye Projesi'ni çözerken dronları uzak tut.",
      miniBossName: "VERİ HAYALETİ",
      finalBossName: "ARŞİV BEKÇİSİ",
      radioWave1: "ŞÖVALYE: Şövalye Projesi kayıtları bu cam rafların içinde sağlam duruyor.",
      radioWave10: "ARIA: Güvenlik protokolü tetiklendi—Arşiv Bekçisi yaklaşıyor!",
    },
  },
  24: {
    en: {
      name: "Coolant Pipes",
      subtitle: "NITROGEN CONDUIT 24",
      floorTag: "CRYO LAB // PIPES 24",
      speaker: "ENGINEER KAI",
      briefing:
        "Ruptured liquid nitrogen mains are blanketing the walkways in blinding mist. Watch for stalker laser sights through the fog.",
      miniBossName: "FROST AEGIS",
      finalBossName: "CRYO REGULATOR",
      radioWave1: "KAI: Visibility is low in the mist—stay alert for Stalker charge lines!",
      radioWave10: "KAI: Cryo Regulator unit blocking the coolant junction!",
    },
    tr: {
      name: "Soğutucu Borular",
      subtitle: "AZOT HATTI 24",
      floorTag: "KRİYO LAB // BORU 24",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Patlayan sıvı azot boruları yürüyüş yollarını kör edici bir sisle kaplıyor. Sisin içindeki takipçi lazerlerine dikkat et.",
      miniBossName: "BUZ KALKANLI",
      finalBossName: "KRİYO DÜZENLEYİCİ",
      radioWave1: "KAI: Siste görüş düşük—Takipçilerin nişan çizgilerine dikkat et!",
      radioWave10: "KAI: Kriyo Düzenleyici soğutucu kavşağını kapattı!",
    },
  },
  25: {
    en: {
      name: "Laser Gallery",
      subtitle: "OPTICAL DEFENSE 25",
      floorTag: "CRYO LAB // OPTICS 25",
      speaker: "COMMANDER VEX",
      briefing:
        "Refraction mirrors and cryo-drones turn this hall into a firing range. Keep moving laterally to break drone target locks.",
      miniBossName: "PRISM DRONE",
      finalBossName: "GLACIAL ARTILLERY",
      radioWave1: "VEX: Crossfire corridor! Use Orbital Shields or Dash through volleys!",
      radioWave10: "VEX: Glacial Artillery unit online at the far end of the gallery!",
    },
    tr: {
      name: "Lazer Galerisi",
      subtitle: "OPTİK SAVUNMA 25",
      floorTag: "KRİYO LAB // OPTİK 25",
      speaker: "KOMUTAN VEX",
      briefing:
        "Kırılma aynaları ve kriyo-dronlar bu salonu atış poligonuna çevirdi. Dronların hedef kilidini kırmak için çapraz hareket et.",
      miniBossName: "PRİZMA DRONU",
      finalBossName: "BUZUL TOPÇUSU",
      radioWave1: "VEX: Çapraz ateş koridoru! Yaylım ateşinden Faz Atılımı ile sıyrıl!",
      radioWave10: "VEX: Galerinin ucunda Buzul Topçusu devreye girdi!",
    },
  },
  26: {
    en: {
      name: "Clone Vats",
      subtitle: "CHASSIS FOUNDRY 26",
      floorTag: "CRYO LAB // VATS 26",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Decrypted logs reveal the truth: six Knight chassis classes were forged here from Void tech—you are the sole surviving unit.",
      miniBossName: "FAILED PROTOTYPE",
      finalBossName: "SHADOW KNIGHT",
      radioWave1: "ARIA: The vats held your sister units. Purge the corrupted husks.",
      radioWave10: "ARIA: Corrupted Shadow Knight chassis awakened—defeat your mirror!",
    },
    tr: {
      name: "Klon Tankları",
      subtitle: "ZIRH DÖKÜMHANESİ 26",
      floorTag: "KRİYO LAB // TANK 26",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Çözülen kayıtlar gerçeği ortaya çıkardı: Altı Şövalye sınıfı burada Hiçlik teknolojisiyle üretildi—hayatta kalan tek birim sensin.",
      miniBossName: "BOZUK PROTOTİP",
      finalBossName: "GÖLGE ŞÖVALYE",
      radioWave1: "ARIA: Tanklarda diğer birimler yatıyordu. Bozulmuş kabukları temizle.",
      radioWave10: "ARIA: Bozulmuş Gölge Şövalye zırhı uyandı—kendi yansımanı yen!",
    },
  },
  27: {
    en: {
      name: "Crystal Vault",
      subtitle: "RESONANCE CHAMBER 27",
      floorTag: "CRYO LAB // CRYSTAL 27",
      speaker: "VOID KNIGHT",
      briefing:
        "Raw frost crystals amplify plasma resonance across the vault. Every burst echoes louder—cut down the glacial guard.",
      miniBossName: "SHARD BRUTE",
      finalBossName: "PRISM COLOSSUS",
      radioWave1: "KNIGHT: My visor telemetry is stabilizing. I remember Sector 07 now.",
      radioWave10: "VEX: Massive crystalline construct blocking the exit! Shatter it!",
    },
    tr: {
      name: "Kristal Mahzeni",
      subtitle: "REZONANS ODASI 27",
      floorTag: "KRİYO LAB // KRİSTAL 27",
      speaker: "HİÇLİK ŞÖVALYESİ",
      briefing:
        "Ham buz kristalleri odadaki plazma rezonansını güçlendiriyor. Her atış daha sert yankılanıyor—buzul muhafızları yar.",
      miniBossName: "KRİSTAL DEVİ",
      finalBossName: "PRİZMA KOLOSUS",
      radioWave1: "ŞÖVALYE: Vizör telemetrim dengeleniyor. Artık Sektör 07'yi hatırlıyorum.",
      radioWave10: "VEX: Çıkışı devasa bir kristal yapı kapattı! Parçala onu!",
    },
  },
  28: {
    en: {
      name: "Sub-Zero Server",
      subtitle: "AI MAINFRAME 28",
      floorTag: "CRYO LAB // SERVER 28",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "My core mainframe is trapped beneath ice-locked firebreaks. Defend the server racks so I can map the Toxic Swamp below.",
      miniBossName: "ICEFIRE PHANTOM",
      finalBossName: "SUB-ZERO DAEMON",
      radioWave1: "ARIA: Upload at 40%. Do not let the drones breach the cooling core!",
      radioWave10: "ARIA: Mainframe defense compromised—Sub-Zero Daemon inbound!",
    },
    tr: {
      name: "Sıfır Altı Sunucu",
      subtitle: "YAPAY ZEKA MERKEZİ 28",
      floorTag: "KRİYO LAB // SUNUCU 28",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Ana çekirdeğim buz kilitli güvenlik duvarlarının altında sıkıştı. Aşağıdaki Zehirli Bataklığı haritalamam için sunucuları koru.",
      miniBossName: "BUZ ATEŞİ HAYALETİ",
      finalBossName: "SIFIR ALTI İBLİSİ",
      radioWave1:
        "ARIA: Veri aktarımı %40'ta. Dronların soğutma çekirdeğine ulaşmasına izin verme!",
      radioWave10: "ARIA: Ana sistem tehlikede—Sıfır Altı İblisi saldırıyor!",
    },
  },
  29: {
    en: {
      name: "Glacial Reactor",
      subtitle: "ZERO-POINT CORE 29",
      floorTag: "CRYO LAB // REACTOR 29",
      speaker: "COMMANDER VEX",
      briefing:
        "The zero-point cryo-reactor is cracking under siege pressure. Hold the ring against elite frost units before the final vault opens.",
      miniBossName: "GLACIAL SENTINEL",
      finalBossName: "PERMAFROST TITAN",
      radioWave1: "VEX: Almost out of the freezer, Knight. One last guard before the boss!",
      radioWave10: "VEX: Permafrost Titan blocking the hatch! Crack its ice armor!",
    },
    tr: {
      name: "Buzul Reaktörü",
      subtitle: "SIFIR NOKTASI ÇEKİRDEĞİ 29",
      floorTag: "KRİYO LAB // REAKTÖR 29",
      speaker: "KOMUTAN VEX",
      briefing:
        "Sıfır noktası kriyo-reaktörü kuşatma basıncıyla çatlıyor. Son mahzen açılmadan önce elit buz birliklerine karşı halkayı savun.",
      miniBossName: "BUZUL NÖBETÇİSİ",
      finalBossName: "SONSUZ AYAZ TİTANI",
      radioWave1: "VEX: Buzluktan çıkmak üzeresin, Şövalye. Ana patrondan önceki son engel!",
      radioWave10: "VEX: Sonsuz Ayaz Titanı kapağı tutuyor! Buz zırhını kır!",
    },
  },
  30: {
    en: {
      name: "Cryo Labs: Absolute Zero",
      subtitle: "VAULT ZERO · ACT III FINALE",
      floorTag: "CRYO LAB // VAULT 30",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "The Absolute Zero Mech guards the biological seal beneath the research facility. Shatter it across ten waves to descend into Toxic Swamp.",
      miniBossName: "GLACIAL SENTINEL",
      finalBossName: "ABSOLUTE ZERO MECH",
      radioWave1: "ARIA: Bio-seal telemetry unlocked. Survive ten waves to break the frost!",
      radioWave10: "ARIA: Absolute Zero Mech active! Evade its sweeping cryo-laser!",
    },
    tr: {
      name: "Kriyo Lab: Mutlak Sıfır",
      subtitle: "MAHZEN SIFIR · AKT III FİNALİ",
      floorTag: "KRİYO LAB // MAHZEN 30",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Mutlak Sıfır Mekası araştırma tesisinin altındaki biyolojik mührü koruyor. Zehirli Bataklığa inmek için onu on dalgada parçala.",
      miniBossName: "BUZUL NÖBETÇİSİ",
      finalBossName: "MUTLAK SIFIR MEKASI",
      radioWave1: "ARIA: Biyo-mühür verisi açıldı. Ayazı kırmak için on dalgayı atlat!",
      radioWave10: "ARIA: Mutlak Sıfır Mekası aktif! Süpürücü kriyo-lazerinden kaç!",
    },
  },

  // ================= ACT IV: TOXIC SWAMP (31–40) =================
  31: {
    en: {
      name: "Ruptured Bio-Vats",
      subtitle: "HAZARD ENTRY 31",
      floorTag: "TOXIC SWAMP // BIO-31",
      speaker: "ENGINEER KAI",
      briefing:
        "Corrosive bile flooded the lower containment bay. Acidic enemies leave lethal pools upon death—never stand still after a kill.",
      miniBossName: "ACID STALKER",
      finalBossName: "SLUDGE GOLEM",
      radioWave1: "KAI: Acid puddles eat right through boots! Keep moving through the swamp!",
      radioWave10: "KAI: Sludge Golem rising out of the ruptured vats!",
    },
    tr: {
      name: "Patlak Biyo-Tanklar",
      subtitle: "TEHLİKE GİRİŞİ 31",
      floorTag: "ZEHİRLİ BATAKLIK // BİYO-31",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Aşındırıcı asit alt karantina bölmesini bastı. Asitli düşmanlar ölünce ölümcül göletler bırakır—asla aynı yerde durma.",
      miniBossName: "ASİT TAKİPÇİSİ",
      finalBossName: "BALÇIK GOLEMİ",
      radioWave1: "KAI: Asit birikintileri zırhı eritiyor! Bataklıkta sürekli hareket et!",
      radioWave10: "KAI: Patlak tankların içinden Balçık Golemi yükseliyor!",
    },
  },
  32: {
    en: {
      name: "Acid Marsh",
      subtitle: "SPORE BASIN 32",
      floorTag: "TOXIC SWAMP // MARSH 32",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Bioluminescent fungi are fusing alien spores with discarded colony scrap. Purge the marsh before the blight reaches the water table.",
      miniBossName: "SPORE CARRIER",
      finalBossName: "MARSH BEHEMOTH",
      radioWave1: "ARIA: Airborne toxin levels rising. Your suit filters are at 60%.",
      radioWave10: "ARIA: Marsh Behemoth surfacing—watch for acid splashes!",
    },
    tr: {
      name: "Asit Sazlığı",
      subtitle: "SPOR HAVZASI 32",
      floorTag: "ZEHİRLİ BATAKLIK // SAZLIK 32",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Biyolüminesan mantarlar uzaylı sporlarını koloni hurdalarıyla birleştiriyor. Zehir yeraltı sularına ulaşmadan sazlığı temizle.",
      miniBossName: "SPOR TAŞIYICI",
      finalBossName: "SAZLIK DEVİ",
      radioWave1: "ARIA: Havadaki toksin seviyesi artıyor. Zırh filtrelerin %60'ta.",
      radioWave10: "ARIA: Sazlık Devi yüzeye çıkıyor—asit sıçramalarına dikkat!",
    },
  },
  33: {
    en: {
      name: "Mutant Drainage",
      subtitle: "EFFLUENT CANAL 33",
      floorTag: "TOXIC SWAMP // DRAIN 33",
      speaker: "COMMANDER VEX",
      briefing:
        "Floodgates burst across the effluent canals, sweeping mutated swarms straight toward your position. Hold the high catwalk.",
      miniBossName: "DRAIN HORROR",
      finalBossName: "TOXIC LEVIATHAN",
      radioWave1: "VEX: Mutants are pouring out of every storm grate! Hold the line!",
      radioWave10: "VEX: Toxic Leviathan slithering up the main canal! Burn it!",
    },
    tr: {
      name: "Mutant Drenajı",
      subtitle: "ATIK KANALI 33",
      floorTag: "ZEHİRLİ BATAKLIK // KANAL 33",
      speaker: "KOMUTAN VEX",
      briefing:
        "Atık kanallarındaki kapaklar patladı ve mutasyona uğramış sürüleri doğrudan üzerine sürüklüyor. Yüksek platformu tut.",
      miniBossName: "KANAL KABUSU",
      finalBossName: "ZEHİRLİ LEVİATHAN",
      radioWave1: "VEX: Mutantlar her mazgaldan fışkırıyor! Hattı bırakma!",
      radioWave10: "VEX: Zehirli Leviathan ana kanaldan tırmanıyor! Yak onu!",
    },
  },
  34: {
    en: {
      name: "Plague Greenhouse",
      subtitle: "BOTANICAL DOME 34",
      floorTag: "TOXIC SWAMP // DOME 34",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "What began as a colony hydroponics dome is now an incubator for bio-mechanical flora. Burn through the overgrowth.",
      miniBossName: "THORN JUGGERNAUT",
      finalBossName: "BLIGHT QUEEN",
      radioWave1: "ARIA: Organic tendrils are jamming turret mounts across the dome.",
      radioWave10: "ARIA: Blight Queen shedding toxic spores—cut it down fast!",
    },
    tr: {
      name: "Veba Serası",
      subtitle: "BOTANİK KUBBE 34",
      floorTag: "ZEHİRLİ BATAKLIK // KUBBE 34",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Koloninin tarım kubbesi olarak kurulan alan artık biyo-mekanik bitkilerin kuluçka merkezi. Sarmaşıkların arasından yol aç.",
      miniBossName: "DİKEN EZİCİ",
      finalBossName: "VEBA KRALİÇESİ",
      radioWave1: "ARIA: Organik sarmaşıklar kubbedeki tüm silah yuvalarını tıkamış.",
      radioWave10: "ARIA: Veba Kraliçesi zehirli spor saçıyor—hemen sustur!",
    },
  },
  35: {
    en: {
      name: "Corroded Pipes",
      subtitle: "SUB-SLUDGE PUMP 35",
      floorTag: "TOXIC SWAMP // PUMP 35",
      speaker: "ENGINEER KAI",
      briefing:
        "Bio-acid chewed straight through titanium conduits, turning the pumping room into a maze of leaking hazards. Watch your footing.",
      miniBossName: "RUST AEGIS",
      finalBossName: "CORROSION TITAN",
      radioWave1: "KAI: Acid creepers and shielded brutes working together—stay mobile!",
      radioWave10: "KAI: Corrosion Titan blocking the sump controls! Smash its shield!",
    },
    tr: {
      name: "Paslı Borular",
      subtitle: "BALÇIK POMPASI 35",
      floorTag: "ZEHİRLİ BATAKLIK // POMPA 35",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Biyo-asit titanyum boruları eritip pompa odasını sızdıran bir tuzak labirentine çevirdi. Adımlarına dikkat et.",
      miniBossName: "PAS KALKANLI",
      finalBossName: "AŞINMA TİTANI",
      radioWave1: "KAI: Asit sürüngenleri ve kalkanlı devler birlikte saldırıyor—durma!",
      radioWave10: "KAI: Aşınma Titanı pompa kontrollerini tutuyor! Kalkanını kır!",
    },
  },
  36: {
    en: {
      name: "Mutation Lab",
      subtitle: "GENE SPLICE BAY 36",
      floorTag: "TOXIC SWAMP // GENE 36",
      speaker: "VOID KNIGHT",
      briefing:
        "Live steel fused with alien flesh inside these splicing rigs. The Hive isn't just adapting—it's copying our own Knight armor.",
      miniBossName: "CHIMERA STALKER",
      finalBossName: "BIO-MECH ABERRATION",
      radioWave1: "KNIGHT: They grafted titanium plates onto living swarm hosts.",
      radioWave10: "KNIGHT: Bio-Mech Aberration loose in the lab—time to dissect it!",
    },
    tr: {
      name: "Mutasyon Laboratuvarı",
      subtitle: "GEN BİRLEŞİM ODASI 36",
      floorTag: "ZEHİRLİ BATAKLIK // GEN 36",
      speaker: "HİÇLİK ŞÖVALYESİ",
      briefing:
        "Bu düzeneklerin içinde canlı çelik uzaylı etiyle birleştirilmiş. Kovan sadece uyum sağlamıyor—bizim Şövalye zırhımızı kopyalıyor.",
      miniBossName: "KİMYA TAKİPÇİSİ",
      finalBossName: "BİYO-MEK ANOMALİSİ",
      radioWave1: "ŞÖVALYE: Canlı sürü konaklarına titanyum zırh plakaları kaynatmışlar.",
      radioWave10: "ŞÖVALYE: Biyo-Mek Anomalisi serbest kaldı—parçalama vakti!",
    },
  },
  37: {
    en: {
      name: "Living Swamp",
      subtitle: "MYCELIUM DEPTHS 37",
      floorTag: "TOXIC SWAMP // MYCELIUM 37",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "The cavern floor itself is pulsing like a nervous system, warning every creature ahead of your arrival. Cut through the ambush.",
      miniBossName: "SWAMP REAPER",
      finalBossName: "MYCELIUM WARDEN",
      radioWave1: "ARIA: The terrain is signaling enemy packs toward your coordinates.",
      radioWave10: "ARIA: Mycelium Warden rising from the living moss!",
    },
    tr: {
      name: "Yaşayan Bataklık",
      subtitle: "MİSELYUM DERİNLİKLERİ 37",
      floorTag: "ZEHİRLİ BATAKLIK // MİSELYUM 37",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Mağara zemininin kendisi bir sinir sistemi gibi atıyor ve tüm yaratıklara yerini bildiriyor. Pusuyu yar ve geç.",
      miniBossName: "BATAKLIK BİÇİCİ",
      finalBossName: "MİSELYUM MUHAFIZI",
      radioWave1: "ARIA: Zemin düşman sürülerini koordinatlarına yönlendiriyor.",
      radioWave10: "ARIA: Miselyum Muhafızı canlı yosunların içinden yükseliyor!",
    },
  },
  38: {
    en: {
      name: "Spore Cavern",
      subtitle: "MIASMA POCKET 38",
      floorTag: "TOXIC SWAMP // SPORE 38",
      speaker: "COMMANDER VEX",
      briefing:
        "Dense toxic fog hides winged drones above the mire. Clear the cavern ceiling and watch for sudden acid bombardments.",
      miniBossName: "MIASMA DRONE",
      finalBossName: "PLAGUE CARRIER",
      radioWave1: "VEX: Drones overhead are seeding acid pools—keep your head on a swivel!",
      radioWave10: "VEX: Giant Plague Carrier hovering above the mire! Shoot it down!",
    },
    tr: {
      name: "Spor Mağarası",
      subtitle: "MİYAZMA CEBİ 38",
      floorTag: "ZEHİRLİ BATAKLIK // SPOR 38",
      speaker: "KOMUTAN VEX",
      briefing:
        "Yoğun zehirli sis bataklığın üzerindeki kanatlı dronları gizliyor. Mağara tavanını temizle ve ani asit yağmuruna dikkat et.",
      miniBossName: "MİYAZMA DRONU",
      finalBossName: "VEBA TAŞIYICISI",
      radioWave1: "VEX: Yukarıdaki dronlar asit gölleri oluşturuyor—tetikte kal!",
      radioWave10: "VEX: Dev Veba Taşıyıcısı bataklığın üstünde süzülüyor! Düşür onu!",
    },
  },
  39: {
    en: {
      name: "Venom Canal",
      subtitle: "NEST SPILLWAY 39",
      floorTag: "TOXIC SWAMP // CANAL 39",
      speaker: "COMMANDER VEX",
      briefing:
        "Ahead lies the outer membrane of The Hive Core. Fight down Venom Canal and clear the acid guard protecting the Hydra's lair.",
      miniBossName: "BLIGHT JUGGERNAUT",
      finalBossName: "VENOM SENTINEL",
      radioWave1: "VEX: Almost to the Hive threshold, Knight. Push through the final marsh!",
      radioWave10: "VEX: Venom Sentinel guarding the spillway gate! Tear through!",
    },
    tr: {
      name: "Zehir Kanalı",
      subtitle: "YUVA GEÇİDİ 39",
      floorTag: "ZEHİRLİ BATAKLIK // KANAL 39",
      speaker: "KOMUTAN VEX",
      briefing:
        "İleride Kovan Çekirdeği'nin dış zarı uzanıyor. Zehir Kanalı boyunca savaş ve Hidra'nın inini koruyan asit muhafızını yok et.",
      miniBossName: "ZEHİR EZİCİSİ",
      finalBossName: "ZEHİR NÖBETÇİSİ",
      radioWave1: "VEX: Kovan eşiğine ulaşmak üzeresin, Şövalye. Son bataklığı da geç!",
      radioWave10: "VEX: Zehir Nöbetçisi geçit kapısını tutuyor! Yar ve geç!",
    },
  },
  40: {
    en: {
      name: "Toxic Swamp: Venom Hydra",
      subtitle: "BIO-NEXUS · ACT IV FINALE",
      floorTag: "TOXIC SWAMP // BIO-40",
      speaker: "COMMANDER VEX",
      briefing:
        "The Venom Hydra guards the living membrane into The Hive Core. Survive ten acid-soaked waves and purge the apex mutation!",
      miniBossName: "BLIGHT JUGGERNAUT",
      finalBossName: "VENOM HYDRA",
      radioWave1: "VEX: Act IV finale! Avoid those green puddles and stay light on your feet!",
      radioWave10: "VEX: Venom Hydra surfacing! Evade its sweeping laser and end it!",
    },
    tr: {
      name: "Zehirli Bataklık: Zehir Hidrası",
      subtitle: "BİYO-MERKEZ · AKT IV FİNALİ",
      floorTag: "ZEHİRLİ BATAKLIK // BİYO-40",
      speaker: "KOMUTAN VEX",
      briefing:
        "Zehir Hidrası, Kovan Çekirdeği'ne açılan canlı zarı koruyor. Asit dolu on dalgayı atlat ve en büyük mutasyonu temizle!",
      miniBossName: "ZEHİR EZİCİSİ",
      finalBossName: "ZEHİR HİDRASI",
      radioWave1: "VEX: Akt IV finali! Yeşil asit birikintilerine basma ve çevik kal!",
      radioWave10: "VEX: Zehir Hidrası yüzeye çıkıyor! Süpürücü lazerinden kaç ve işini bitir!",
    },
  },

  // ================= ACT V: THE HIVE CORE (41–50) =================
  41: {
    en: {
      name: "Crimson Threshold",
      subtitle: "OUTER CHITIN GATE 41",
      floorTag: "THE HIVE CORE // GATE 41",
      speaker: "COMMANDER VEX",
      briefing:
        "You have crossed into The Hive Core. Every enemy here carries elite armor—and they fire both magma and cryo volleys.",
      miniBossName: "CRIMSON GUARD",
      finalBossName: "CHITIN WARDEN",
      radioWave1: "VEX: Dual-element elite fire incoming! Keep weaving between shots!",
      radioWave10: "VEX: Chitin Warden sealing the outer ring—shatter its carapace!",
    },
    tr: {
      name: "Kızıl Eşik",
      subtitle: "DIŞ KİTİN KAPISI 41",
      floorTag: "KOVAN ÇEKİRDEĞİ // KAPI 41",
      speaker: "KOMUTAN VEX",
      briefing:
        "Kovan Çekirdeği'ne giriş yaptın. Buradaki tüm düşmanlar elit zırhlı—ve hem ateş hem de buz mermisi sıkıyorlar.",
      miniBossName: "KIZIL MUHAFIZ",
      finalBossName: "KİTİN NÖBETÇİSİ",
      radioWave1: "VEX: Çift elementli elit ateş başlıyor! Mermilerin arasından sıyrıl!",
      radioWave10: "VEX: Kitin Nöbetçisi dış halkayı kapatıyor—kabuğunu parçala!",
    },
  },
  42: {
    en: {
      name: "Bone Spire",
      subtitle: "OSSUARY GALLERY 42",
      floorTag: "THE HIVE CORE // SPIRE 42",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Towers of fused hull plating and chitin rise through crimson mist. The Hive recycled an entire lost expedition to build this fortress.",
      miniBossName: "OSSUARY STALKER",
      finalBossName: "SPIRE EXECUTIONER",
      radioWave1: "ARIA: High-speed crimson drones closing from all vectors.",
      radioWave10: "ARIA: Spire Executioner descending from the bone vault!",
    },
    tr: {
      name: "Kemik Kulesi",
      subtitle: "HARABE GALERİSİ 42",
      floorTag: "KOVAN ÇEKİRDEĞİ // KULE 42",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Birleşmiş gemi gövdeleri ve kitin kuleleri kızıl sisin içinde yükseliyor. Kovan bu kaleyi kayıp keşif filosundan inşa etmiş.",
      miniBossName: "HARABE TAKİPÇİSİ",
      finalBossName: "KULE CELLADI",
      radioWave1: "ARIA: Yüksek hızlı kızıl dronlar her yönden üzerine geliyor.",
      radioWave10: "ARIA: Kule Celladı kemik kubbeden aşağı iniyor!",
    },
  },
  43: {
    en: {
      name: "Chitin Corridor",
      subtitle: "ARTERY PASSAGE 43",
      floorTag: "THE HIVE CORE // ARTERY 43",
      speaker: "VOID KNIGHT",
      briefing:
        "Bioluminescent arteries throb along the floor like a living heart. Every step brings us closer to the mind driving the swarm.",
      miniBossName: "ARTERY AEGIS",
      finalBossName: "BLOOD JUGGERNAUT",
      radioWave1: "KNIGHT: Weapons hot. The swarm is throwing everything at this passage.",
      radioWave10: "KNIGHT: Blood Juggernaut ahead—break its crimson plating!",
    },
    tr: {
      name: "Kitin Koridoru",
      subtitle: "DAMAR GEÇİDİ 43",
      floorTag: "KOVAN ÇEKİRDEĞİ // DAMAR 43",
      speaker: "HİÇLİK ŞÖVALYESİ",
      briefing:
        "Zemindeki biyo-damarlar yaşayan bir kalp gibi atıyor. Her adım bizi sürüyü yöneten ana akla daha da yaklaştırıyor.",
      miniBossName: "DAMAR KALKANLI",
      finalBossName: "KAN EZİCİSİ",
      radioWave1: "ŞÖVALYE: Silahlar hazır. Sürü tüm gücünü bu geçide yığıyor.",
      radioWave10: "ŞÖVALYE: İleride Kan Ezicisi var—kızıl zırhını parçala!",
    },
  },
  44: {
    en: {
      name: "Synapse Bridge",
      subtitle: "NEURAL SPAN 44",
      floorTag: "THE HIVE CORE // SYNAPSE 44",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "Psychic static is bleeding through the radio—the Hive Overlord knows your name and your combat patterns. Surprise it with relentless speed.",
      miniBossName: "SYNAPSE PHANTOM",
      finalBossName: "NEURAL TYRANT",
      radioWave1: "ARIA: Signal interference critical! Trust your instincts and keep firing!",
      radioWave10: "ARIA: Neural Tyrant manifests on the bridge—wipe it out!",
    },
    tr: {
      name: "Sinaps Köprüsü",
      subtitle: "SİNİR GEÇİDİ 44",
      floorTag: "KOVAN ÇEKİRDEĞİ // SİNAPS 44",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Telsizden psişik parazit sızıyor—Kovan Hükümdarı adını ve savaş tarzını biliyor. Durmayan hızınla onu şaşırt.",
      miniBossName: "SİNAPS HAYALETİ",
      finalBossName: "SİNİR TİRANI",
      radioWave1: "ARIA: Sinyal paraziti kritik! İçgüdülerine güven ve ateşi kesme!",
      radioWave10: "ARIA: Sinir Tiranı köprünün üzerinde belirdi—yok et!",
    },
  },
  45: {
    en: {
      name: "Hatchery Abyss",
      subtitle: "BROOD CHAMBER 45",
      floorTag: "THE HIVE CORE // BROOD 45",
      speaker: "COMMANDER VEX",
      briefing:
        "Thousands of dormant brood-pods hang above the abyss. Burn through the waking swarms before they hatch all at once.",
      miniBossName: "BROOD MATRIARCH",
      finalBossName: "APEX BROOD TITAN",
      radioWave1: "VEX: Brood sacs are splitting open! Watch for creeper detonations!",
      radioWave10: "VEX: Apex Brood Titan dropping into the pit! Bring it down!",
    },
    tr: {
      name: "Kuluçka Uçurumu",
      subtitle: "ÜREME ODASI 45",
      floorTag: "KOVAN ÇEKİRDEĞİ // KULUÇKA 45",
      speaker: "KOMUTAN VEX",
      briefing:
        "Uçurumun tepesinde binlerce uyuyan kuluçka kesesi asılı. Hepsi birden çatlamadan önce uyanan sürüleri yakıp geç.",
      miniBossName: "KULUÇKA ANASI",
      finalBossName: "ELİT KULUÇKA TİTANI",
      radioWave1: "VEX: Kuluçka keseleri çatlıyor! Patlayıcı sürüngenlere dikkat et!",
      radioWave10: "VEX: Elit Kuluçka Titanı çukura indi! İndir onu!",
    },
  },
  46: {
    en: {
      name: "Dark Reactor",
      subtitle: "VOID CONDUIT 46",
      floorTag: "THE HIVE CORE // VOID 46",
      speaker: "ENGINEER KAI",
      briefing:
        "The Hive built a singularity engine at the center of our planet's crust. Overload its pylons and cleave through the crimson guard.",
      miniBossName: "VOID BREAKER",
      finalBossName: "SINGULARITY MECH",
      radioWave1: "KAI: Gravity distortions detected! Stay clear of acid bursts and beams!",
      radioWave10: "KAI: Singularity Mech powering up—overwhelm its shields!",
    },
    tr: {
      name: "Karanlık Reaktör",
      subtitle: "HİÇLİK HATTI 46",
      floorTag: "KOVAN ÇEKİRDEĞİ // HİÇLİK 46",
      speaker: "MÜHENDİS KAI",
      briefing:
        "Kovan gezegen kabuğumuzun merkezine bir tekillik motoru kurmuş. Pilonları aşırı yükle ve kızıl muhafızları yar.",
      miniBossName: "HİÇLİK KIRICI",
      finalBossName: "TEKİLLİK MEKASI",
      radioWave1: "KAI: Kütleçekim bozulması tespit edildi! Asitlerden ve ışınlardan kaç!",
      radioWave10: "KAI: Tekillik Mekası güç topluyor—kalkanlarını aş!",
    },
  },
  47: {
    en: {
      name: "Void Altar",
      subtitle: "SANCTUM ANTECHAMBER 47",
      floorTag: "THE HIVE CORE // ALTAR 47",
      speaker: "VOID KNIGHT",
      briefing:
        "This obsidian dais is where the Hive first answered humanity's deep-drill signal. Today, we sever that link permanently.",
      miniBossName: "ALTAR PRIEST",
      finalBossName: "CRIMSON SERAPH",
      radioWave1: "KNIGHT: No mercy, no retreat. Every upgrade counts now.",
      radioWave10: "KNIGHT: Crimson Seraph defending the altar—strike true!",
    },
    tr: {
      name: "Hiçlik Sunağı",
      subtitle: "TAPINAK ÖN ODASI 47",
      floorTag: "KOVAN ÇEKİRDEĞİ // SUNAK 47",
      speaker: "HİÇLİK ŞÖVALYESİ",
      briefing:
        "Bu obsidyen sunak, Kovan'ın insanlığın derin kazı sinyaline ilk yanıt verdiği yer. Bugün o bağı sonsuza dek koparıyoruz.",
      miniBossName: "SUNAK RAHİBİ",
      finalBossName: "KIZIL SERAF",
      radioWave1: "ŞÖVALYE: Merhamet yok, geri adım yok. Artık her geliştirme hayati.",
      radioWave10: "ŞÖVALYE: Kızıl Seraf sunağı koruyor—tam isabetle vur!",
    },
  },
  48: {
    en: {
      name: "Overlord Gate",
      subtitle: "ROYAL BASTION 48",
      floorTag: "THE HIVE CORE // GATE 48",
      speaker: "COMMANDER VEX",
      briefing:
        "Only the Overlord's personal honor guard stands between you and the final chamber. Break the Royal Bastion!",
      miniBossName: "ROYAL AEGIS",
      finalBossName: "BASTION OVERSEER",
      radioWave1: "VEX: Royal Guard formations incoming! Dash cleanly through their rings!",
      radioWave10: "VEX: Bastion Overseer blocking the inner sanctum doors!",
    },
    tr: {
      name: "Hükümdar Kapısı",
      subtitle: "KRALİYET KALESİ 48",
      floorTag: "KOVAN ÇEKİRDEĞİ // KAPI 48",
      speaker: "KOMUTAN VEX",
      briefing:
        "Seninle son oda arasında sadece Hükümdar'ın kişisel muhafız birliği kaldı. Kraliyet Kalesi'ni yerle bir et!",
      miniBossName: "KRALİYET KALKANI",
      finalBossName: "KALE GÖZETMENİ",
      radioWave1: "VEX: Kraliyet Muhafızları geliyor! Çemberlerinden atılarak sıyrıl!",
      radioWave10: "VEX: Kale Gözetmeni iç tapınak kapılarını kapattı!",
    },
  },
  49: {
    en: {
      name: "Omega Horizon",
      subtitle: "INNER THRONE RING 49",
      floorTag: "THE HIVE CORE // HORIZON 49",
      speaker: "ARIA // ARCHIVE",
      briefing:
        "All remaining brood clusters are converging in one final desperate storm to shield their master. Survive the tempest, Knight.",
      miniBossName: "APEX HIVE GUARD",
      finalBossName: "HARBINGER OF OMEGA",
      radioWave1: "ARIA: Sector 07, Kai, and Vex are watching your feed. One step to the finale!",
      radioWave10: "ARIA: Harbinger of Omega emerging—cut down the Overlord's herald!",
    },
    tr: {
      name: "Omega Ufku",
      subtitle: "İÇ TAHT HALKASI 49",
      floorTag: "KOVAN ÇEKİRDEĞİ // UFUK 49",
      speaker: "ARIA // ARŞİV",
      briefing:
        "Kalan tüm sürü kümeleri efendilerini korumak için son ve umutsuz bir fırtınada birleşiyor. Bu kasırgadan sağ çık, Şövalye.",
      miniBossName: "ELİT KOVAN MUHAFIZI",
      finalBossName: "OMEGA HABERCİSİ",
      radioWave1: "ARIA: Sektör 07, Kai ve Vex yayınını izliyor. Finale son bir adım!",
      radioWave10: "ARIA: Omega Habercisi ortaya çıktı—Hükümdar'ın elçisini yok et!",
    },
  },
  50: {
    en: {
      name: "The Hive Core: Omega",
      subtitle: "CENTRAL ALIEN NEXUS · GRAND FINALE",
      floorTag: "THE HIVE CORE // NEXUS 50",
      speaker: "COMMANDER VEX & VOID KNIGHT",
      briefing:
        "Here ends the breach—from Sector 07 down to the heart of the planet. Defeat the Omega Hive Overlord across ten final waves and reclaim the world!",
      miniBossName: "APEX HIVE GUARD",
      finalBossName: "OMEGA HIVE OVERLORD",
      radioWave1: "VEX: Final deployment! Every sector is counting on you—end this invasion!",
      radioWave10:
        "KNIGHT: Omega Hive Overlord locked! Dodge its sweeping laser and shatter the Core!",
    },
    tr: {
      name: "Kovan Çekirdeği: Omega",
      subtitle: "MERKEZİ UZAYLI ÇEKİRDEĞİ · BÜYÜK FİNAL",
      floorTag: "KOVAN ÇEKİRDEĞİ // MERKEZ 50",
      speaker: "KOMUTAN VEX & HİÇLİK ŞÖVALYESİ",
      briefing:
        "Sektör 07'den gezegenin kalbine uzanan istila burada sona eriyor. On son dalgada Omega Kovan Hükümdarı'nı yok et ve dünyayı geri al!",
      miniBossName: "ELİT KOVAN MUHAFIZI",
      finalBossName: "OMEGA KOVAN HÜKÜMDARI",
      radioWave1: "VEX: Son operasyon! Tüm sektörler sana güveniyor—bu istilayı bitir!",
      radioWave10:
        "ŞÖVALYE: Omega Kovan Hükümdarı kilitlendi! Süpürücü lazerinden kaç ve Çekirdeği parçala!",
    },
  },
};

export function getActCopy(act: BiomeId, lang: Language): ActCopy {
  return ACTS_COPY[lang][act];
}

export function getChapterStory(chapter: ChapterId, lang: Language): ChapterStory {
  const clamped = clampChapter(chapter);
  const entry = STORY_DATA[clamped] ?? STORY_DATA[1]!;
  return entry[lang];
}

export function getAllStories(lang: Language): Array<{ chapter: ChapterId; story: ChapterStory }> {
  return Array.from({ length: TOTAL_CHAPTERS }, (_, idx) => {
    const ch = idx + 1;
    return { chapter: ch, story: getChapterStory(ch, lang) };
  });
}
