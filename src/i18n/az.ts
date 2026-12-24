export interface Dictionary {
  brand: string;
  tagline: string;
  placeholderBannerTitle: string;
  placeholderBannerBody: string;
  trustBadges: {
    verified: string;
    exactCombo: string;
    aznPrices: string;
  };
  tabs: {
    vehicle: string;
    proCode: string;
    vin: string;
  };
  picker: {
    heading: string;
    subheading: string;
    make: string;
    makePlaceholder: string;
    model: string;
    modelPlaceholder: string;
    yearGeneration: string;
    yearGenerationPlaceholder: string;
    engineFuel: string;
    engineFuelPlaceholder: string;
    reset: string;
    conditionalTitle: string;
    dpfQuestion: string;
    dpfYes: string;
    dpfNo: string;
    dpfUnsure: string;
    dpfUnsureTitle: string;
    dpfUnsureBody: string;
    dpfPickSafeCta: string;
    dpfAskWhatsappCta: string;
    marketQuestion: string;
    engineCodeQuestion: string;
    showOilsCta: string;
    stepLabel: string;
  };
  fuelLabels: {
    petrol: string;
    diesel: string;
    hybrid: string;
    lpg: string;
  };
  marketLabels: {
    US: string;
    EU: string;
    Korea: string;
    Japan: string;
    China: string;
    Global: string;
  };
  proCode: {
    heading: string;
    subheading: string;
    placeholder: string;
    emptyHint: string;
    noMatches: string;
    selectCta: string;
  };
  vin: {
    heading: string;
    subheading: string;
    placeholder: string;
    comingSoonBadge: string;
    notice: string;
    fallbackCta: string;
  };
  results: {
    heading: string;
    strictRuleNote: string;
    viscosityLabel: string;
    capacityLabel: string;
    approvalsLabel: string;
    filterPnLabel: string;
    engineCodeLabel: string;
    filterVerifiedOnly: string;
    sortLabel: string;
    sortRecommended: string;
    sortCheapest: string;
    verifiedBadge: string;
    unverifiedLabel: string;
    promotedBadge: string;
    inStock: string;
    outOfStock: string;
    comboLabel: string;
    totalVolumePrefix: string;
    neededVolumePrefix: string;
    excessLabel: string;
    sellerLabel: string;
    totalPriceLabel: string;
    orderWhatsappCta: string;
    outOfStockCta: string;
    noCompatibleTitle: string;
    noCompatibleBody: string;
    matchedCountSuffix: string;
    changeVehicleCta: string;
  };
  orderModal: {
    title: string;
    subtitle: string;
    summaryCar: string;
    summaryOil: string;
    summaryCombo: string;
    summaryTotal: string;
    modeLabel: string;
    modeDelivery: string;
    modeDeliveryDesc: string;
    modeShop: string;
    modeShopDesc: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneError: string;
    submitCta: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    orderIdLabel: string;
    openWhatsappCta: string;
    closeCta: string;
    localStorageNote: string;
    genericError: string;
  };
  footer: {
    note: string;
  };
}

export const az: Dictionary = {
  brand: "AutoOil AZ",
  tagline: "Avtomobiliniz üçün dəqiq OEM uyğun mühərrik yağı, optimal litr kombosu və Bakıda rəsmi distribyutorlar.",
  placeholderBannerTitle: "Lokal sınaq rejimi (nümunə məlumatlar)",
  placeholderBannerBody:
    "Hazırda göstərilən avtomobil və yağ parametrləri yalnız strukturu yoxlamaq üçün şərti demo məlumatlardır (həqiqi OEM spesifikasiyası deyil). Real kataloq və Supabase qoşulduqda bu xəbərdarlıq avtomatik gizlədiləcək.",
  trustBadges: {
    verified: "Rəsmi distribyutorlar",
    exactCombo: "Dəqiq litr kombosu",
    aznPrices: "AZN ilə müqayisə",
  },
  tabs: {
    vehicle: "Avtomobil seçimi",
    proCode: "Usta / Mühərrik kodu",
    vin: "VIN (Tezliklə)",
  },
  picker: {
    heading: "4 toxunuşla düzgün yağı tapın",
    subheading: "Qeydiyyat tələb olunmur. Yalnız 100% uyğun yağlar göstərilir.",
    make: "Marka",
    makePlaceholder: "Marka seçin...",
    model: "Model",
    modelPlaceholder: "Model seçin...",
    yearGeneration: "İl / Nəsil",
    yearGenerationPlaceholder: "İl və nəsil seçin...",
    engineFuel: "Mühərrik və yanacaq",
    engineFuelPlaceholder: "Mühərrik seçin...",
    reset: "Sıfırla",
    conditionalTitle: "Dəqiqləşdirmə tələb olunur",
    dpfQuestion: "Avtomobildə DPF / GPF filtri varmı?",
    dpfYes: "Bəli (Low-SAPS tələb olunur)",
    dpfNo: "Xeyr",
    dpfUnsure: "Əmin deyiləm",
    dpfUnsureTitle: "Təhlükəsizlik xəbərdarlığı",
    dpfUnsureBody:
      "DPF/GPF filtri olan mühərriklərə adi (Full-SAPS) yağ tökmək bahalı filtrin tutulmasına səbəb ola bilər. Əmin deyilsinizsə, filtr üçün təhlükəsiz Low-SAPS variantına baxın və ya WhatsApp ilə ustamızdan dəqiqləşdirin.",
    dpfPickSafeCta: "Təhlükəsiz DPF/GPF yağlarına bax",
    dpfAskWhatsappCta: "WhatsApp ilə dəqiqləşdir",
    marketQuestion: "Avtomobil hansı bazar üçün istehsal olunub?",
    engineCodeQuestion: "Mühərrik kodu / güc variantını seçin:",
    showOilsCta: "Uyğun yağları göstər",
    stepLabel: "Addım",
  },
  fuelLabels: {
    petrol: "Benzin",
    diesel: "Dizel",
    hybrid: "Hibrid",
    lpg: "Qaz (LPG)",
  },
  marketLabels: {
    US: "ABŞ (US)",
    EU: "Avropa (EU)",
    Korea: "Koreya",
    Japan: "Yaponiya",
    China: "Çin",
    Global: "Ümumi (Global)",
  },
  proCode: {
    heading: "Mühərrik kodu ilə birbaşa axtarış",
    subheading: "Ustalar və dəqiq kod bilən sürücülər üçün (məs: DEMO-A16, DEMO-D20).",
    placeholder: "Mühərrik kodunu yazın...",
    emptyHint: "Başlamaq üçün kodun ilk hərflərini daxil edin.",
    noMatches: "Bu koda uyğun mühərrik tapılmadı.",
    selectCta: "Seç və yağlara bax",
  },
  vin: {
    heading: "VIN (Ban nömrəsi) ilə axtarış",
    subheading: "Avtomatik VIN tanıma funksiyası növbəti mərhələdə aktiv ediləcək.",
    placeholder: "17 simvollu VIN kod (məs: WBA...)",
    comingSoonBadge: "Növbəti mərhələ",
    notice:
      "Hazırkı MVP versiyasında səhv yağ tövsiyəsinin qarşısını almaq üçün manuel 4 addımlı seçimdən istifadə edin.",
    fallbackCta: "Avtomobil seçiminə keç",
  },
  results: {
    heading: "Uyğun mühərrik yağları",
    strictRuleNote:
      "Sərt texniki filtrləmə aktivdir: yalnız özlülüyü (SAE) və bütün tələb olunan təsdiqləri (API/ACEA/OEM) üst-üstə düşən yağlar göstərilir.",
    viscosityLabel: "SAE Özlülük",
    capacityLabel: "Yağ həcmi",
    approvalsLabel: "Tələb olunan təsdiqlər",
    filterPnLabel: "Yağ filtri P/N",
    engineCodeLabel: "Mühərrik kodu",
    filterVerifiedOnly: "Yalnız rəsmi distribyutorlar",
    sortLabel: "Sıralama",
    sortRecommended: "Tövsiyə olunan",
    sortCheapest: "Ən ucuz",
    verifiedBadge: "Rəsmi Distribyutor",
    unverifiedLabel: "Təsdiqlənməmiş satıcı",
    promotedBadge: "Reklam · Tövsiyə",
    inStock: "Stokda var",
    outOfStock: "Stokda yoxdur",
    comboLabel: "Tövsiyə olunan qablaşdırma",
    totalVolumePrefix: "Cəmi",
    neededVolumePrefix: "Tələb",
    excessLabel: "artıq",
    sellerLabel: "Satıcı",
    totalPriceLabel: "Yekun qiymət",
    orderWhatsappCta: "WhatsApp ilə sifariş et",
    outOfStockCta: "Stokda mövcud deyil",
    noCompatibleTitle: "Uyğun yağ tapılmadı",
    noCompatibleBody:
      "Bu filtr altında heç bir tam uyğun yağ mövcud deyil. Filtr ayarlarını yoxlayın və ya bizimlə WhatsApp vasitəsilə əlaqə saxlayın.",
    matchedCountSuffix: "uyğun təklif tapıldı",
    changeVehicleCta: "Seçimi dəyiş",
  },
  orderModal: {
    title: "WhatsApp ilə sifariş / rezervasiya",
    subtitle: "Sifariş sorğunuz qeydə alınacaq və hazır WhatsApp mesajı açılacaq.",
    summaryCar: "Avtomobil",
    summaryOil: "Seçilmiş yağ",
    summaryCombo: "Qablaşdırma",
    summaryTotal: "Təxmini məbləğ",
    modeLabel: "Xidmət növü",
    modeDelivery: "Çatdırılma",
    modeDeliveryDesc: "Bakı daxili kuryerlə ünvana çatdırılma",
    modeShop: "Yağdəyişmə servisi",
    modeShopDesc: "Tərəfdaş yağdəyişmə məntəqəsində qeydiyyat",
    phoneLabel: "Əlaqə nömrəsi",
    phonePlaceholder: "+994 50 123 45 67",
    phoneError: "Zəhmət olmasa düzgün əlaqə nömrəsi daxil edin (minimum 7 rəqəm).",
    submitCta: "Sifarişi qeydə al və WhatsApp-a keç",
    submitting: "Qeydə alınır...",
    successTitle: "Sifariş sorğunuz qeydə alındı!",
    successBody: "Aşağıdakı düyməyə toxunaraq hazır sifariş mesajını WhatsApp-da göndərin.",
    orderIdLabel: "Sorğu №",
    openWhatsappCta: "WhatsApp-da aç",
    closeCta: "Bağla",
    localStorageNote: "Lokal rejim: sifariş .local-data/order_requests.json faylına yazıldı.",
    genericError: "Sifariş zamanı xəta baş verdi. Yenidən cəhd edin.",
  },
  footer: {
    note: "AutoOil AZ — Texniki uyğunluq həmişə kommersiya sıralamasından öndədir.",
  },
};
