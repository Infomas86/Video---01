// Text between *asterisks* is highlighted.
export type LineStyle = "body" | "date" | "name";

export type Line = {
  text: string;
  style?: LineStyle;
};

export type ListItem = {
  badge?: string;
  title: string;
  detail?: string;
};

export type Scene =
  | { kind: "title"; title: string; subtitle: string }
  | { kind: "text"; heading?: string; lines: Line[] }
  | { kind: "list"; heading: string; intro?: string; items: ListItem[] };

const body = (...texts: string[]): Line[] => texts.map((text) => ({ text }));

const HIERARCHY = "Hierarki Organisasi";
const LEADERS = "Daftar Ketua Umum Pimpinan Pusat Pagar Nusa";
const GOALS = "Tujuan Pagar Nusa";
const PLEDGE = "Panca Prasetya Pagar Nusa";

export const scenes: Scene[] = [
  {
    kind: "title",
    title: "Pagar Nusa",
    subtitle: "Pencak Silat Nahdlatul Ulama",
  },
  {
    kind: "text",
    lines: body(
      "Berdirinya gerakan pencak silat *Pagar Nusa* ini pada umumnya dilatarbelakangi oleh perasaan gelisah",
      "yang dirasakan oleh para ulama terutama aktifis pencak silat",
    ),
  },
  {
    kind: "text",
    lines: body(
      "yang kala itu *tidak ada suatu wadah*",
      "yang menaungi para aktifis pencak silat yang jumlahnya tidak sedikit,",
    ),
  },
  {
    kind: "text",
    lines: body(
      "para ulama dan aktifis menyayangkan",
      "jika aktifis pencak silat di lingkungan NU kala itu",
      "tidak ada wadah tersendiri untuk *bersatu* dalam suatu wadah.",
    ),
  },
  {
    kind: "text",
    lines: body(
      "Lantas kemudian suatu ketika,",
      "pendekar asal Surabaya, Jawa Timur *Kiai Suharbillah*",
      "sowan kepada *KH. A. Mustofa Bisri (Gus Mus)*",
      "untuk meminta pendapat dan fatwa akan hal tersebut.",
    ),
  },
  {
    kind: "text",
    lines: body(
      "Lalu KH. A. Mustofa Bisri memberi saran kepada KH. Suharbillah",
      "untuk mendatangi dan menghadap kepada *Gus Maksum (Lirboyo, Kediri).*",
    ),
  },
  {
    kind: "text",
    lines: [
      { text: "Lalu tepat pada tanggal" },
      { text: "27 September 1985,", style: "date" },
      { text: "para ulama dan aktifis pencak silat melakukan musyawarah" },
      { text: "di *Pesantren Tebuireng, Jombang*" },
    ],
  },
  {
    kind: "text",
    lines: body(
      "dan beragenda untuk mendirikan sebuah organisasi",
      "yang berafiliasi kepada *Jam’iyah Nahdlatul Ulama*",
      "dengan tujuan khusus untuk mewadahi dan mengembangkan kemampuan di bidang pencak silat.",
    ),
  },
  {
    kind: "text",
    lines: [
      { text: "Satu tahun setelah itu, yakni pada tanggal" },
      { text: "3 Januari 1986,", style: "date" },
      { text: "para ulama dan aktifis pencak silat di kalangan NU tadu" },
      {
        text: "menyelenggarakan pertemuan dan musyawarah di *Pondok Pesantren Lirboyo,*",
      },
    ],
  },
  {
    kind: "text",
    lines: [
      { text: "dan di pertemuan inilah disepakati" },
      { text: "pembentukan organisasi pencak silat di bawah naungan NU" },
      { text: "dengan nama" },
      { text: "“Pagar Nusa”.", style: "name" },
    ],
  },
  {
    kind: "text",
    lines: [
      { text: "Kemudian pada tanggal" },
      { text: "16 Juli 1986,", style: "date" },
      { text: "Pengurus Besar Nahdlatul Ulama yang ketika itu diketuai oleh" },
      { text: "*KH. Ahmad Shidiq* sebagai Rais ‘Aam" },
      { text: "dan *KH. Abdurrahman Wahid (Gus Dur)* sebagai Ketua Umum-nya," },
    ],
  },
  {
    kind: "text",
    lines: body(
      "melakukan peresmian terhadap Pencak Silat Pagar Nusa",
      "sebagai salah satu *badan otonom*",
      "di bawah pangkuan Jam’iyah Nahdlatul Ulama",
    ),
  },
  {
    kind: "text",
    lines: [
      { text: "dan ketua umum Pagar Nusa pertama kali dijabat oleh" },
      { text: "KH. A. Maksum Jauhari.", style: "name" },
    ],
  },
  {
    kind: "list",
    heading: HIERARCHY,
    items: [
      { badge: "PP", title: "Pimpinan Pusat", detail: "di tingkat nasional" },
      { badge: "PW", title: "Pimpinan Wilayah", detail: "di tingkat provinsi" },
      {
        badge: "PCI",
        title: "Pimpinan Cabang Istimewa",
        detail: "berkedudukan di kepengurusan luar negeri",
      },
      {
        badge: "PC",
        title: "Pimpinan Cabang",
        detail: "di tingkat kabupaten/kota",
      },
    ],
  },
  {
    kind: "list",
    heading: HIERARCHY,
    items: [
      {
        badge: "PAC",
        title: "Pimpinan Anak Cabang",
        detail: "di tingkat kecamatan",
      },
      {
        badge: "Rayon",
        title: "Pimpinan Rayon",
        detail: "berkedudukan di pondok pesantren atau lembaga pendidikan",
      },
      {
        badge: "Ranting",
        title: "Pimpinan Ranting",
        detail: "di tingkat desa/kelurahan",
      },
    ],
  },
  {
    kind: "list",
    heading: LEADERS,
    items: [
      { title: "KH. A. Maksum Jauhari", detail: "1986 – 2003" },
      { title: "Dr. KH. Suharbillah", detail: "2003 – 2007" },
      { title: "Drs. KH. Fuad Anwar, M.Si", detail: "2007 – 2012" },
      { title: "KH. Aizzudin Abdurrahman", detail: "2012 – 2017" },
      { title: "Muchamad Nabil Haroen", detail: "2017 – sekarang" },
    ],
  },
  {
    kind: "text",
    heading: GOALS,
    lines: body(
      "*Pembinaan, pengembangan, pelestarian, dan pendayagunaan*",
      "profesi seni, budaya, bela diri pencak silat, dan ketabiban",
      "dengan segala aspeknya,",
    ),
  },
  {
    kind: "text",
    heading: GOALS,
    lines: body(
      "baik aspek seni, budaya, bela diri pencak silat, dan ketabiban",
      "sebagai cabang olahraga",
      "maupun seni budaya dan aspek ketabiban (mental spiritual)",
    ),
  },
  {
    kind: "text",
    heading: GOALS,
    lines: body(
      "dalam rangka mewujudkan masyarakat Indonesia",
      "yang *berbudi luhur dan Pancasilais.*",
    ),
  },
  {
    kind: "text",
    heading: GOALS,
    lines: body(
      "*Berlakunya ajaran Islam*",
      "menurut paham Ahlusunnah wal Jamaah",
      "dengan menganut salah satu Mazhab Empat",
      "di tengah-tengah kehidupan masyarakat",
    ),
  },
  {
    kind: "text",
    heading: GOALS,
    lines: body(
      "dalam wadah Negara Kesatuan Republik Indonesia",
      "yang berdasarkan *Pancasila dan Undang-Undang Dasar 1945.*",
    ),
  },
  {
    kind: "list",
    heading: PLEDGE,
    intro: "Kami pesilat Pencak Silat Nahdlatul Ulama Pagar Nusa, sanggup :",
    items: [
      { badge: "1", title: "Bertakwa kepada Allah SWT." },
      { badge: "2", title: "Berbakti kepada Nusa dan Bangsa" },
      { badge: "3", title: "Menjunjung tinggi persatuan dan kesatuan" },
      { badge: "4", title: "Mempertahankan kebenaran dan mencegah kemungkaran" },
      { badge: "5", title: "Mempertahankan paham Ahlusunnah wal Jamaah." },
    ],
  },
];

const FRAMES_PER_WORD = 12;
const MIN_BEAT_FRAMES = 20;
const LEAD_IN_FRAMES = 10;
const HOLD_FRAMES = 30;
export const EXIT_FRAMES = 14;

const countWords = (text: string) => text.trim().split(/\s+/).length;

// Each beat is one element entering the screen, in reading order.
const getBeats = (scene: Scene): string[] => {
  switch (scene.kind) {
    case "title":
      return [scene.title, scene.subtitle];
    case "text":
      return [
        ...(scene.heading ? [scene.heading] : []),
        ...scene.lines.map((line) => line.text),
      ];
    case "list":
      return [
        scene.heading,
        ...(scene.intro ? [scene.intro] : []),
        ...scene.items.map((item) =>
          [item.title, item.detail].filter(Boolean).join(" "),
        ),
      ];
  }
};

export const getSceneTiming = (scene: Scene) => {
  let cursor = LEAD_IN_FRAMES;
  const starts = getBeats(scene).map((text) => {
    const start = cursor;
    cursor += Math.max(MIN_BEAT_FRAMES, countWords(text) * FRAMES_PER_WORD);
    return start;
  });

  return { starts, durationInFrames: cursor + HOLD_FRAMES + EXIT_FRAMES };
};

export const totalDurationInFrames = scenes.reduce(
  (total, scene) => total + getSceneTiming(scene).durationInFrames,
  0,
);
