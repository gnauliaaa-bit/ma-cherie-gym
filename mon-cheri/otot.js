// Atlas otot: data anatomi, peran otot per latihan, dan peta badan depan/belakang.
// Bentuk ditulis untuk separuh kanan gambar (garis tengah x = 100), separuh kiri dicerminkan.
// v: d = depan, b = belakang; dlm = otot dalam (diarsir); at = titik ujung garis nomor
const ANAT = {
  pecS: { n: 'M. pectoralis major, pars sternocostalis', i: 'Dada tengah dan bawah', v: 'd', at: [122, 101], p: 'M102 90C114 86 127 87 138 90C139 97 136 105 130 110C121 117 109 116 102 111Z',
    o: 'Sternum, cartilago costalis 1–6, aponeurosis m. obliquus externus', s: 'Crista tuberculi majoris humeri', sr: 'N. pectoralis medialis dan lateralis (C5–T1)', f: 'Adduksi dan rotasi internal humerus' },
  pecC: { n: 'M. pectoralis major, pars clavicularis', i: 'Dada atas', v: 'd', at: [118, 79], p: 'M102 78C112 72 124 71 134 74C136 78 137 82 138 87C126 84 114 84 102 88Z',
    o: 'Clavicula, bagian medial', s: 'Crista tuberculi majoris humeri', sr: 'N. pectoralis lateralis (terutama C5–C7)', f: 'Fleksi, adduksi horizontal, dan rotasi internal humerus' },
  dA: { n: 'M. deltoideus, pars clavicularis', i: 'Bahu depan', v: 'd', at: [142, 88], p: 'M136 73C141 75 145 80 146 88C147 97 146 104 144 110C141 104 140 96 139 88C138 82 137 77 136 73Z',
    o: 'Clavicula, sepertiga lateral', s: 'Tuberositas deltoidea humeri', sr: 'N. axillaris (C5–C6)', f: 'Fleksi dan rotasi internal humerus' },
  dL: { n: 'M. deltoideus, pars acromialis', i: 'Bahu samping', v: 'd', at: [151, 96], p: 'M142 75C150 80 154 90 154 104C153 110 150 114 147 116C146 111 148 102 148 92C148 84 146 79 142 75Z',
    o: 'Acromion', s: 'Tuberositas deltoidea humeri', sr: 'N. axillaris (C5–C6)', f: 'Abduksi humerus' },
  ser: { n: 'M. serratus anterior', i: 'Sisi rusuk', v: 'd', at: [131, 121], p: 'M138 105C139 112 138 118 135 123L129 116C133 113 136 109 138 105ZM134 125L128 118L126 125L132 134ZM131 136L125 127L125 135L129 145Z',
    o: 'Costa 1–8 (sampai 9)', s: 'Margo medialis scapulae, sisi costalis', sr: 'N. thoracicus longus (C5–C7)', f: 'Protraksi dan rotasi ke atas scapula' },
  ra: { n: 'M. rectus abdominis', i: 'Perut depan', v: 'd', at: [108, 144], p: 'M101 118C106 120 111 120 115 118L115 132L101 133ZM101 135L115 134L114.500 150L101 151ZM101 153L114.500 152L114.500 170L101 171ZM101 173L114.500 172C113 187 108 201 101 211Z',
    o: 'Symphysis pubica dan crista pubica', s: 'Processus xiphoideus, cartilago costalis 5–7', sr: 'Rami anteriores nn. thoracici (T7–T12)', f: 'Fleksi trunkus, menahan ekstensi lumbal' },
  eo: { n: 'M. obliquus externus abdominis', i: 'Perut samping', v: 'd', at: [122, 150], p: 'M118 119C121 118 124 121 126 129C128 137 128 145 127 153C124 162 125 171 129 181L117 191C116 170 117 140 118 119Z',
    o: 'Costa 5–12, permukaan luar', s: 'Linea alba, tuberculum pubicum, crista iliaca', sr: 'Rami anteriores nn. thoracici (T7–T12)', f: 'Fleksi trunkus, rotasi ke sisi berlawanan' },
  ta: { n: 'M. transversus abdominis', i: 'Perut dalam', v: 'd', dlm: 1, at: [120, 172], p: 'M101 158L126 158C124 166 126 174 129 182L101 192Z',
    o: 'Cartilago costalis 7–12, fascia thoracolumbalis, crista iliaca', s: 'Linea alba, crista pubica', sr: 'Rami anteriores T7–T12 dan L1', f: 'Menekan isi abdomen, menstabilkan lumbal' },
  ilio: { n: 'M. iliopsoas', i: 'Penekuk panggul', v: 'd', dlm: 1, at: [118, 198], p: 'M112 178C120 182 124 190 122 204L117 217C114 204 110 190 112 178Z',
    o: 'Psoas major: vertebra T12–L5. Iliacus: fossa iliaca', s: 'Trochanter minor femoris', sr: 'Psoas: rami anteriores L1–L3. Iliacus: n. femoralis (L2–L3)', f: 'Fleksi panggul' },
  tfl: { n: 'M. tensor fasciae latae', i: 'Panggul samping depan', v: 'd', at: [134, 201], p: 'M131 184C136 192 138 204 137 220C133 214 130 202 129 190Z',
    o: 'SIAS dan crista iliaca anterior', s: 'Tractus iliotibialis, ke condylus lateralis tibiae', sr: 'N. gluteus superior (L4–S1)', f: 'Abduksi, fleksi, dan rotasi internal panggul' },
  rf: { n: 'M. rectus femoris', i: 'Paha depan tengah', v: 'd', at: [119, 240], p: 'M122 203C128 212 130 236 127 262C125 276 122 284 119 290C115 282 112 262 112 242C113 224 117 211 122 203Z',
    o: 'SIAI dan ilium di atas acetabulum', s: 'Patella, lalu ligamentum patellae ke tuberositas tibiae', sr: 'N. femoralis (L2–L4)', f: 'Ekstensi lutut dan fleksi panggul (biartikular)' },
  vl: { n: 'M. vastus lateralis dan intermedius', i: 'Paha depan luar', v: 'd', at: [132, 258], p: 'M131 207C137 222 137 240 134 260C132 276 129 288 126 297C123 297 121 294 121 291C126 278 130 262 131 240C132 226 131 215 131 207Z',
    o: 'Lateralis: trochanter major, labium laterale lineae asperae. Intermedius: permukaan anterior corpus femoris', s: 'Patella, lalu ligamentum patellae ke tuberositas tibiae', sr: 'N. femoralis (L2–L4)', f: 'Ekstensi lutut' },
  vm: { n: 'M. vastus medialis', i: 'Paha depan dalam', v: 'd', at: [110, 285], p: 'M110 246C111 264 113 278 117 291C117 297 114 301 110 300C105 296 104 284 105 272C106 262 108 254 110 246Z',
    o: 'Linea intertrochanterica, labium mediale lineae asperae', s: 'Patella, lalu ligamentum patellae ke tuberositas tibiae', sr: 'N. femoralis (L2–L4)', f: 'Ekstensi lutut, menjaga arah patella' },
  am: { n: 'M. adductor magnus', i: 'Paha dalam', v: 'd', dlm: 1, at: [107, 230], p: 'M103 216C109 212 115 210 119 206C113 217 110 230 109 244C107 256 105 264 104 272C102 254 102 234 103 216Z',
    o: 'Ramus inferior ossis pubis, ramus ossis ischii, tuber ischiadicum', s: 'Linea aspera, tuberculum adductorium', sr: 'N. obturatorius (L2–L4) dan bagian tibialis n. ischiadicus', f: 'Adduksi panggul, membantu ekstensi panggul saat fleksi dalam' },
  tib: { n: 'M. tibialis anterior', i: 'Tulang kering', v: 'd', at: [117, 340], p: 'M114 316C119 322 122 338 120 356C118 368 115 378 113 386C111 372 110 340 114 316Z',
    o: 'Condylus lateralis dan separuh atas permukaan lateral tibia', s: 'Os cuneiforme mediale, basis metatarsal I', sr: 'N. fibularis profundus (L4–L5)', f: 'Dorsifleksi dan inversi kaki' },
  bic: { n: 'M. biceps brachii', i: 'Lengan atas depan', v: 'd', at: [152, 132], p: 'M147 117C150 114 153 116 155 124C158 134 159 142 158 150C154 150 150 144 148 134C146 128 146 122 147 117Z',
    o: 'Caput longum: tuberculum supraglenoidale. Caput breve: processus coracoideus', s: 'Tuberositas radii, aponeurosis bicipitalis', sr: 'N. musculocutaneus (C5–C6)', f: 'Fleksi siku dan supinasi' },
  brach: { n: 'M. brachialis', i: 'Lengan atas dalam', v: 'd', dlm: 1, at: [161, 144], p: 'M156 120C161 130 164 142 165 151L159.500 153C160 142 159 131 156 120Z',
    o: 'Separuh distal permukaan anterior humerus', s: 'Processus coronoideus dan tuberositas ulnae', sr: 'N. musculocutaneus (C5–C6)', f: 'Fleksi siku pada semua posisi lengan bawah' },
  brd: { n: 'M. brachioradialis', i: 'Lengan bawah luar', v: 'd', at: [167, 170], p: 'M161 154C167 158 171 170 173 187C172 192 171 194 169 196C166 182 162 168 161 154Z',
    o: 'Crista supracondylaris lateralis humeri', s: 'Radius distal, dekat processus styloideus', sr: 'N. radialis (C5–C6)', f: 'Fleksi siku, terkuat di posisi netral' },
  flx: { n: 'M. flexor digitorum superficialis dan profundus', i: 'Otot genggam', v: 'd', at: [160, 180], p: 'M153 157C157 159 160 169 165 192L167 205C162 196 156 178 153 157Z',
    o: 'Epicondylus medialis humeri, ulna, radius, membrana interossea', s: 'Phalanx media (superficialis) dan distalis (profundus) digiti II–V', sr: 'N. medianus, sisi ulnar profundus oleh n. ulnaris (C7–T1)', f: 'Fleksi jari, menahan genggaman' },
  tU: { n: 'M. trapezius, pars descendens', i: 'Tengkuk ke bahu', v: 'b', at: [116, 71], p: 'M101 48L107 52C109 62 118 69 134 73L132 80C120 78 110 78 101 82Z',
    o: 'Linea nuchalis superior, protuberantia occipitalis externa, ligamentum nuchae', s: 'Clavicula, sepertiga lateral', sr: 'N. accessorius (N. XI), proprioseptif C3–C4', f: 'Elevasi dan rotasi ke atas scapula' },
  tM: { n: 'M. trapezius, pars transversa', i: 'Punggung atas tengah', v: 'b', at: [112, 89], p: 'M101 84C110 80 120 80 131 82L128 90C118 94 108 98 101 104Z',
    o: 'Processus spinosus C7–T3', s: 'Acromion dan spina scapulae', sr: 'N. accessorius (N. XI), proprioseptif C3–C4', f: 'Retraksi scapula' },
  tL: { n: 'M. trapezius, pars ascendens', i: 'Punggung tengah', v: 'b', at: [107, 118], p: 'M101 106C107 101 113 99 118 98C113 114 107 128 101 142Z',
    o: 'Processus spinosus T4–T12', s: 'Ujung medial spina scapulae', sr: 'N. accessorius (N. XI), proprioseptif C3–C4', f: 'Depresi dan rotasi ke atas scapula' },
  sup: { n: 'M. supraspinatus', i: 'Rotator cuff atas', v: 'b', dlm: 1, at: [126, 79], p: 'M112 77C120 73 130 73 137 77L135 83L114 85Z',
    o: 'Fossa supraspinata scapulae', s: 'Tuberculum majus humeri', sr: 'N. suprascapularis (C5–C6)', f: 'Abduksi humerus, menahan caput humeri di cavitas glenoidalis' },
  inf: { n: 'M. infraspinatus dan teres minor', i: 'Rotator cuff belakang', v: 'b', at: [131, 101], p: 'M120 97C126 92 130 90 132 92C137 98 140 104 142 109C133 112 124 110 118 104Z',
    o: 'Fossa infraspinata, margo lateralis scapulae', s: 'Tuberculum majus humeri', sr: 'N. suprascapularis (C5–C6), teres minor: n. axillaris (C5–C6)', f: 'Rotasi eksternal, menstabilkan sendi bahu' },
  dP: { n: 'M. deltoideus, pars spinalis', i: 'Bahu belakang', v: 'b', at: [144, 92], p: 'M135 75C145 77 154 89 154 104C152 110 149 114 146 115C142 105 138 96 131 88Z',
    o: 'Spina scapulae', s: 'Tuberositas deltoidea humeri', sr: 'N. axillaris (C5–C6)', f: 'Ekstensi dan rotasi eksternal humerus' },
  tm: { n: 'M. teres major', i: 'Bawah ketiak', v: 'b', at: [133, 117], p: 'M119 108C126 112 134 113 142 112C142 117 139 120 135 121C128 121 122 118 118 114Z',
    o: 'Permukaan posterior angulus inferior scapulae', s: 'Crista tuberculi minoris humeri', sr: 'N. subscapularis inferior (C5–C6)', f: 'Adduksi, ekstensi, dan rotasi internal humerus' },
  rh: { n: 'M. rhomboideus major dan minor', i: 'Antara tulang belikat', v: 'b', dlm: 1, at: [111, 104], p: 'M103 91L119 99L117 117L103 105Z',
    o: 'Ligamentum nuchae, processus spinosus C7–T5', s: 'Margo medialis scapulae', sr: 'N. dorsalis scapulae (C4–C5)', f: 'Retraksi dan rotasi ke bawah scapula' },
  lat: { n: 'M. latissimus dorsi', i: 'Punggung samping', v: 'b', at: [124, 138], p: 'M116 116C122 121 130 124 138 123C137 136 132 148 127 158C121 164 112 170 106 174C107 156 110 136 116 116Z',
    o: 'Processus spinosus T7–T12, fascia thoracolumbalis, crista iliaca, costa bawah', s: 'Dasar sulcus intertubercularis humeri', sr: 'N. thoracodorsalis (C6–C8)', f: 'Ekstensi, adduksi, dan rotasi internal humerus' },
  es: { n: 'M. erector spinae', i: 'Sepanjang tulang belakang', v: 'b', dlm: 1, at: [106, 168], p: 'M101.500 120L108 124C107 144 108 160 110 178C109 188 106 195 101.500 199Z',
    o: 'Sacrum, crista iliaca, processus spinosus lumbal', s: 'Costa, processus transversus dan spinosus, cranium', sr: 'Rami posteriores nn. spinales', f: 'Ekstensi columna vertebralis, menahan fleksi' },
  gmed: { n: 'M. gluteus medius dan minimus', i: 'Bokong samping atas', v: 'b', at: [125, 189], p: 'M110 180C118 180 126 183 132 188C136 194 137 200 137 206C130 200 118 194 108 192Z',
    o: 'Permukaan luar ilium, di antara lineae gluteae', s: 'Trochanter major femoris', sr: 'N. gluteus superior (L4–S1)', f: 'Abduksi panggul, menjaga pelvis rata saat satu kaki' },
  gm: { n: 'M. gluteus maximus', i: 'Bokong', v: 'b', at: [121, 219], p: 'M102 200C106 194 118 196 128 203C137 210 139 222 135 232C128 242 112 242 103 236C101 224 101 210 102 200Z',
    o: 'Ilium di belakang linea glutea posterior, sacrum, coccyx, ligamentum sacrotuberale', s: 'Tractus iliotibialis, tuberositas glutea femoris', sr: 'N. gluteus inferior (L5–S2)', f: 'Ekstensi dan rotasi eksternal panggul' },
  bf: { n: 'M. biceps femoris', i: 'Paha belakang luar', v: 'b', at: [128, 268], p: 'M120 245C128 243 133 239 135 237C136 256 132 276 128 296C126 304 124 308 122 308C120 290 118 266 120 245Z',
    o: 'Caput longum: tuber ischiadicum. Caput breve: linea aspera', s: 'Caput fibulae', sr: 'N. ischiadicus: caput longum bagian tibialis, caput breve bagian fibularis communis (L5–S2)', f: 'Fleksi lutut, caput longum juga ekstensi panggul' },
  st: { n: 'M. semitendinosus', i: 'Paha belakang dalam', v: 'b', at: [114, 262], p: 'M110 243L118 245C117 264 118 284 116 302C113 306 111 304 110 300C109 282 109 262 110 243Z',
    o: 'Tuber ischiadicum', s: 'Pes anserinus, tibia proksimal medial', sr: 'Bagian tibialis n. ischiadicus (L5–S2)', f: 'Fleksi lutut, ekstensi panggul' },
  sm: { n: 'M. semimembranosus', i: 'Paha belakang dalam, lapis dalam', v: 'b', at: [106, 286], p: 'M103 240L108 242C107 262 108 282 108 301C105 296 104 284 103 268Z',
    o: 'Tuber ischiadicum', s: 'Condylus medialis tibiae, sisi posterior', sr: 'Bagian tibialis n. ischiadicus (L5–S2)', f: 'Fleksi lutut, ekstensi panggul' },
  gas: { n: 'M. gastrocnemius', i: 'Betis', v: 'b', at: [123, 334], p: 'M119 312C126 314 130 328 128 344C126 352 122 358 118 360C117 344 117 326 119 312ZM108 310C112 308 116 310 117 314C116 330 116 346 115 362C109 360 104 350 104 336C104 324 106 316 108 310Z',
    o: 'Condylus medialis dan lateralis femoris', s: 'Calcaneus lewat tendo calcaneus', sr: 'N. tibialis (S1–S2)', f: 'Plantarfleksi, membantu fleksi lutut (biartikular)' },
  sol: { n: 'M. soleus', i: 'Betis dalam', v: 'b', at: [118, 374], p: 'M105 356C109 364 113 366 117 364C121 362 125 358 127 352C125 370 121 380 118 386L109 386C107 376 105 366 105 356Z',
    o: 'Caput fibulae, linea musculi solei tibiae', s: 'Calcaneus lewat tendo calcaneus', sr: 'N. tibialis (S1–S2)', f: 'Plantarfleksi, tidak bergantung posisi lutut' },
  tri: { n: 'M. triceps brachii', i: 'Lengan atas belakang', v: 'b', at: [155, 132], p: 'M147 117C152 114 155 116 157 124C161 134 163 142 163 149C159 150 155 148 152 142C149 134 146 126 147 117Z',
    o: 'Caput longum: tuberculum infraglenoidale. Lateral dan medial: humerus posterior, di atas dan bawah sulcus nervi radialis', s: 'Olecranon ulnae', sr: 'N. radialis (C6–C8)', f: 'Ekstensi siku' }
};
// kunci otot -> struktur pada model 3D
const MODEL = {
  pecS: 'pectoralis_major_sternocostal pectoralis_major_abdominal', pecC: 'pectoralis_major_clavicular', dA: 'deltoid_anterior', dL: 'deltoid_lateral', dP: 'deltoid_posterior', ser: 'serratus_anterior', ra: 'rectus_abdominis', eo: 'external_oblique', ta: 'transversus_abdominis', ilio: 'iliacus psoas_major', tfl: 'tensor_fasciae_latae', rf: 'rectus_femoris', vl: 'vastus_lateralis vastus_intermedius', vm: 'vastus_medialis', am: 'adductor_magnus', tib: 'tibialis_anterior', bic: 'biceps_brachii_long biceps_brachii_short', brach: 'brachialis', brd: 'brachioradialis', flx: 'flexor_digitorum_superficialis flexor_digitorum_profundus',
  tU: 'trapezius_upper', tM: 'trapezius_middle', tL: 'trapezius_lower', sup: 'supraspinatus', inf: 'infraspinatus teres_minor', tm: 'teres_major', rh: 'rhomboids', lat: 'latissimus_dorsi', es: 'erector_spinae', gmed: 'gluteus_medius gluteus_minimus', gm: 'gluteus_maximus', bf: 'biceps_femoris_long biceps_femoris_short', st: 'semitendinosus', sm: 'semimembranosus', gas: 'gastrocnemius_medial gastrocnemius_lateral', sol: 'soleus', tri: 'triceps_long triceps_lateral triceps_medial'
};
const DARI = Object.fromEntries(Object.entries(MODEL).flatMap(([k, v]) => v.split(' ').map(b => [b, k])));
const PERAN = { a: ['Agonis', 'penggerak utama'], s: ['Sinergis', 'membantu gerakan'], t: ['Stabilisator', 'menahan posisi'] };
const PUS = {
  ham: ['Maeo dkk. 2021', '10.1249/MSS.0000000000002523'], inc: ['Rodríguez-Ridao dkk. 2020', '10.3390/ijerph17197339'], betis: ['Kinoshita dkk. 2023', '10.3389/fphys.2023.1272106'], bahu: ['Hawkes dkk. 2019', '10.1371/journal.pone.0211800'], squat: ['Kubo dkk. 2019', '10.1007/s00421-019-04181-y'],
  tarik: ['Youdas dkk. 2010', '10.1519/JSC.0b013e3181f1598c'], sempit: ['Cogley dkk. 2005', '10.1519/15094.1'], nordic: ['van Dyk dkk. 2019', '10.1136/bjsports-2018-100045'], push: ['Kikuchi dan Nakazato 2017', '10.1016/j.jesf.2017.06.003']
};
// a agonis, s sinergis, t stabilisator, g gerak sendi fase konsentrik, c catatan, p pustaka
const K = (a, s, t, g, c, p) => ({ a: a.split(' '), s: s ? s.split(' ') : [], t: t ? t.split(' ') : [], g, c, p });
const GH = 'Bahu (glenohumeralis)', SC = 'Scapulothoracalis', SK = 'Siku', PG = 'Panggul', LT = 'Lutut', PK = 'Pergelangan kaki', CV = 'Columna vertebralis';
const JONGKOK = 'Volume m. rectus femoris dan hamstring tidak bertambah setelah 10 minggu latihan squat, sedangkan adductor dan gluteus maximus bertambah. Rectus femoris menyilang dua sendi, jadi panjangnya hampir tetap saat panggul dan lutut lurus bersamaan.';
const AKTIF = {
  'incline-push-up': K('pecS', 'pecC dA tri ser', 'inf ra eo ta gm', [[GH, 'adduksi horizontal'], [SK, 'ekstensi'], [SC, 'protraksi']], 'Tumpuan tangan yang tinggi memindahkan sebagian berat badan ke kaki, jadi bebannya lebih ringan dengan pola gerak yang sama.'),
  'decline-push-up': K('pecC pecS', 'dA tri ser', 'inf ra eo ta gm', [[GH, 'fleksi dan adduksi horizontal'], [SK, 'ekstensi'], [SC, 'protraksi']], 'Kaki yang lebih tinggi menggeser arah dorong ke atas, seperti bangku miring.'),
  'diamond-push-up': K('tri pecS', 'pecC dA ser', 'inf ra eo ta gm', [[SK, 'ekstensi'], [GH, 'fleksi dan adduksi']], 'Aktivitas EMG pectoralis major dan triceps lebih tinggi dengan tangan rapat dibanding tangan lebar.', 'sempit'),
  'pseudo-planche': K('dA pecS', 'pecC tri ser bic', 'inf ra eo ta gm', [[GH, 'fleksi'], [SK, 'ekstensi'], [SC, 'protraksi']], 'Bahu di depan tangan memperpanjang lengan momen di bahu, jadi deltoideus depan bekerja jauh lebih berat.'),
  'pike-push-up': K('dA dL', 'tri pecC tU tL ser sup', 'inf ra ta', [[GH, 'fleksi dan abduksi'], [SC, 'rotasi ke atas'], [SK, 'ekstensi']], 'Pinggul tinggi membuat arah dorong mendekati overhead press.'),
  'dip': K('pecS tri', 'pecC dA', 'tL lat ser ra', [[GH, 'fleksi dan adduksi dari posisi ekstensi'], [SK, 'ekstensi'], [SC, 'depresi, dipertahankan']], 'Badan condong ke depan menambah porsi dada, badan tegak menambah porsi trisep.'),
  'handstand': K('dA dL tU', 'tri ser tL sup', 'flx inf ra eo ta gm', [[GH, 'menahan fleksi penuh'], [SC, 'elevasi dan rotasi ke atas'], [SK, 'menahan ekstensi']], 'Kontraksinya isometrik. Otot genggam menekan jari ke lantai untuk menjaga keseimbangan.'),
  'dead-hang': K('flx', 'lat tL', 'tm rh ra bic', [['Jari', 'fleksi, dipertahankan'], [SC, 'depresi, dipertahankan']], 'Menahan belikat sedikit ke bawah menjaga bahu tetap stabil saat bergantung.'),
  'australian-row': K('lat tM rh', 'tm dP tL bic brach brd', 'es gm ta flx', [[GH, 'ekstensi'], [SC, 'retraksi'], [SK, 'fleksi']], 'Erector spinae dan gluteus maximus menjaga badan tetap lurus seperti papan.'),
  'negative-pull-up': K('lat', 'tm dP rh tM tL bic brach brd', 'inf ra flx', [[GH, 'abduksi terkendali'], [SC, 'elevasi terkendali'], [SK, 'ekstensi terkendali']], 'Otot memanjang sambil menahan beban. Otot bisa menahan beban lebih besar saat memanjang daripada saat mengangkat, jadi ini jalan menuju pull up pertama.'),
  'chin-up': K('lat bic', 'tm brach brd dP rh tM tL pecS', 'inf ra flx', [[GH, 'ekstensi'], [SC, 'depresi dan rotasi ke bawah'], [SK, 'fleksi']], 'EMG biceps brachii dan pectoralis major lebih tinggi daripada saat pull up.', 'tarik'),
  'pull-up': K('lat', 'tm dP rh tM tL bic brach brd', 'inf ra flx', [[GH, 'adduksi'], [SC, 'depresi dan rotasi ke bawah'], [SK, 'fleksi']], 'EMG trapezius bawah lebih tinggi daripada saat chin up. Latissimus dorsi bekerja keras di keduanya.', 'tarik'),
  'lsit-pull-up': K('lat ra', 'tm dP rh tM tL bic brach brd ilio rf', 'inf eo flx', [[GH, 'adduksi'], [SK, 'fleksi'], [PG, 'menahan fleksi']], 'Kaki lurus ke depan membuat perut dan penekuk panggul bekerja isometrik sepanjang set.'),
  'front-lever': K('lat', 'tm tri rh tM tL ra', 'es gm eo flx ilio', [[GH, 'menahan ekstensi'], [SC, 'retraksi dan depresi, dipertahankan']], 'Siku lurus menghilangkan bantuan biceps, jadi latissimus dorsi memegang hampir seluruh beban di bahu.'),
  'squat': K('vl vm gm', 'rf am sol', 'bf st sm gmed es ta', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], JONGKOK, 'squat'),
  'lunge': K('vl vm gm', 'rf am sol', 'gmed bf sm es ta', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], 'Melangkah mundur membuat kaki depan tetap diam, jadi lebih mudah dikendalikan daripada melangkah maju.'),
  'pistol-squat': K('vl vm gm', 'rf am sol', 'gmed bf sm es ta ilio tib', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], 'Seluruh berat badan di satu kaki. Penekuk panggul menahan kaki yang terjulur.'),
  'glute-bridge': K('gm', 'bf st sm am', 'gmed es ta', [[PG, 'ekstensi']], 'Lutut tertekuk memendekkan hamstring, jadi gluteus maximus memegang porsi lebih besar.'),
  'nordic-curl': K('bf st sm', 'gas', 'gm es ra', [[LT, 'ekstensi terkendali saat turun'], [PG, 'netral, dipertahankan']], 'Program pencegahan yang memuat Nordic curl memangkas cedera hamstring atlet sekitar separuh.', 'nordic'),
  'calf-raise-satu': K('gas sol', '', 'gmed ta', [[PK, 'plantarfleksi']], 'Lutut lurus menjaga gastrocnemius tetap panjang, dan satu kaki menggandakan bebannya.', 'betis'),
  'hollow-hold': K('ra ta', 'eo ilio rf', 'vl ser', [[CV, 'menahan ekstensi lumbal'], [PG, 'menahan fleksi']], 'Dasar semua skill kalistenik: garis badan yang sama dipakai di handstand dan front lever.'),
  'superman': K('es gm', 'bf st sm', 'tM tL dP', [[CV, 'ekstensi'], [PG, 'ekstensi']], 'Penyeimbang untuk latihan perut dan dorong.'),
  'knee-raise': K('ra ilio', 'eo rf tfl', 'lat flx ta', [[PG, 'fleksi'], [CV, 'fleksi lumbal di akhir']], 'M. iliopsoas menekuk panggul. Rectus abdominis baru memendek saat pinggul digulung ke arah rusuk.'),
  'leg-raise': K('ra ilio', 'eo rf tfl', 'lat flx ta vl', [[PG, 'fleksi'], [CV, 'fleksi lumbal di akhir']], 'Lutut lurus memperpanjang lengan beban, jadi jauh lebih berat daripada menarik lutut.'),
  'l-sit': K('ra ilio', 'rf eo tri tL', 'lat vl flx ta', [[PG, 'menahan fleksi'], [SC, 'depresi, dipertahankan'], [SK, 'menahan ekstensi']], 'Rectus femoris bekerja di dua sendi sekaligus: menekuk panggul dan meluruskan lutut, makanya mudah kram.'),
  'mountain-climber': K('ra ilio', 'eo rf ser', 'dA tri pecS vl ta', [[PG, 'fleksi dan ekstensi bergantian'], [CV, 'menahan ekstensi lumbal']], 'Bahu dan perut menahan posisi push up sementara kaki bergantian, jadi jantung ikut terlatih.'),
  'back-squat': K('vl vm gm', 'rf am sol', 'bf st sm gmed es ta', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], JONGKOK, 'squat'),
  'deadlift': K('gm es', 'bf st sm vl vm am', 'lat tM tU rh ta flx', [[PG, 'ekstensi'], [LT, 'ekstensi'], [CV, 'netral, ditahan isometrik']], 'Latissimus dorsi menjaga batang tetap dekat badan, supaya beban di punggung bawah tidak bertambah.'),
  'barbell-row': K('lat tM rh', 'tm dP tL bic brach brd', 'es bf gm flx', [[GH, 'ekstensi'], [SC, 'retraksi'], [SK, 'fleksi']], 'Erector spinae dan hamstring menahan badan yang condong secara isometrik.'),
  'overhead-press': K('dA dL', 'pecC tri sup tU tL ser', 'inf ta gm es', [[GH, 'fleksi dan abduksi'], [SC, 'rotasi ke atas'], [SK, 'ekstensi']], 'Berdiri membuat perut dan bokong ikut menahan badan tetap tegak.'),
  'chest-press': K('pecS', 'pecC dA tri', 'ser inf', [[GH, 'adduksi horizontal'], [SK, 'ekstensi']]),
  'bench-press': K('pecS', 'pecC dA tri', 'ser inf', [[GH, 'adduksi horizontal'], [SK, 'ekstensi']], 'Pada bangku datar, bagian tengah dan bawah pectoralis major mencapai aktivitas EMG tertinggi dibanding bangku miring.', 'inc'),
  'incline-db': K('pecC', 'pecS dA tri', 'ser inf', [[GH, 'fleksi dan adduksi horizontal'], [SK, 'ekstensi']], 'Aktivitas EMG bagian atas pectoralis major tertinggi pada kemiringan 30°. Di atas 45°, kerja bergeser ke deltoideus depan.', 'inc'),
  'pec-deck': K('pecS', 'pecC dA', 'ser inf', [[GH, 'adduksi horizontal']], 'Sudut siku tidak berubah, jadi m. triceps brachii tidak ikut mendorong.'),
  'shoulder-press': K('dA dL', 'pecC tri sup tU tL ser', 'inf ta', [[GH, 'abduksi dan fleksi'], [SC, 'rotasi ke atas'], [SK, 'ekstensi']], 'Rotasi ke atas scapula adalah kerja pasangan: trapezius atas dan bawah bersama serratus anterior.'),
  'lateral-raise': K('dL', 'sup dA tU tL ser', 'inf ta flx', [[GH, 'abduksi'], [SC, 'rotasi ke atas']], 'M. supraspinatus membantu abduksi dan menahan caput humeri tetap di cavitas glenoidalis. Koordinasi rotator cuff dan deltoideus paling tinggi di awal dan akhir elevasi bahu.', 'bahu'),
  'triceps-pushdown': K('tri', '', 'lat tm ra flx', [[SK, 'ekstensi']], 'Lengan atas diam di samping badan, jadi latissimus dorsi dan teres major menahan bahu supaya tidak fleksi.'),
  'lat-pulldown': K('lat', 'tm dP rh tM tL bic brach brd', 'inf ra flx', [[GH, 'adduksi'], [SC, 'depresi dan rotasi ke bawah'], [SK, 'fleksi']]),
  'seated-row': K('lat tM rh', 'tm dP tL bic brach brd', 'es flx', [[GH, 'ekstensi'], [SC, 'retraksi'], [SK, 'fleksi']]),
  'db-row': K('lat', 'tm dP tM rh bic brach brd', 'es eo flx', [[GH, 'ekstensi'], [SC, 'retraksi'], [SK, 'fleksi']], 'Beban di satu sisi menarik badan untuk berputar. M. obliquus externus dan erector spinae menahannya secara isometrik.'),
  'db-curl': K('bic brach', 'brd', 'dA flx', [[SK, 'fleksi'], ['Radioulnaris', 'supinasi, dipertahankan']], 'Telapak menghadap ke atas menguntungkan biceps. Genggaman netral memberi porsi lebih besar ke brachioradialis dan brachialis.'),
  'leg-press': K('vl vm', 'rf gm am sol', 'bf st sm', [[LT, 'ekstensi'], [PG, 'ekstensi']], 'Rectus femoris menyilang panggul dan lutut. Saat keduanya lurus bersamaan panjangnya hampir tetap, jadi kerja utama ada di vastus.'),
  'goblet-squat': K('vl vm gm', 'rf am sol', 'bf st sm gmed es ta', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], JONGKOK, 'squat'),
  'split-squat': K('vl vm gm', 'rf am sol', 'gmed bf sm es ta flx', [[LT, 'ekstensi'], [PG, 'ekstensi'], [PK, 'plantarfleksi']], 'Bertumpu di satu kaki membuat gluteus medius dan minimus bekerja menjaga pelvis tetap rata.'),
  'leg-extension': K('rf vl vm', '', '', [[LT, 'ekstensi']], 'Semua bagian quadriceps bekerja. Duduk membuat rectus femoris memendek di panggul, jadi kekuatannya sedikit berkurang.'),
  'leg-curl': K('bf st sm', 'gas', '', [[LT, 'fleksi']], 'Duduk membuat panggul fleksi, sehingga hamstring bekerja pada posisi lebih panjang. Setelah 12 minggu, volume hamstring naik 14% pada posisi duduk dan 9% pada posisi tengkurap.', 'ham'),
  'rdl': K('bf st sm gm', 'am', 'es lat rh gmed ta flx', [[PG, 'ekstensi'], [CV, 'netral, ditahan isometrik']], 'Lutut hampir lurus dan panggul fleksi membuat hamstring teregang di bawah beban saat turun.'),
  'hip-thrust': K('gm', 'bf st sm am', 'vl vm gmed es ta', [[PG, 'ekstensi']], 'Lutut tertekuk memendekkan hamstring, jadi gluteus maximus memegang porsi lebih besar.'),
  'calf-raise': K('gas sol', '', 'gmed ta', [[PK, 'plantarfleksi']], 'Lutut lurus menjaga gastrocnemius tetap panjang. Pertumbuhan gastrocnemius jauh lebih besar pada posisi berdiri dibanding duduk, sedangkan soleus serupa.', 'betis'),
  'hip-abduction': K('gmed', 'tfl gm', 'ta', [[PG, 'abduksi']], 'Saat panggul fleksi, serabut atas gluteus maximus ikut mengabduksi.'),
  'cable-kickback': K('gm', 'bf st sm am', 'gmed es ta', [[PG, 'ekstensi']], 'Gluteus medius bekerja terutama di kaki yang menumpu, menjaga pelvis tetap rata.'),
  'push-up': K('pecS', 'pecC dA tri ser', 'inf ra eo ta gm', [[GH, 'adduksi horizontal'], [SK, 'ekstensi'], [SC, 'protraksi']], 'Scapula bebas bergerak, tidak tertahan bangku. Mendorong bahu ke depan di posisi atas (push-up plus) menambah kerja serratus anterior. Dengan beban setara, dada dan trisep tumbuh sama besar seperti pada bench press.', 'push'),
  'plank': K('ra eo ta', 'ser', 'gm rf dA es', [[CV, 'menahan ekstensi lumbal'], [GH, 'menahan posisi']], 'Kontraksinya isometrik: otot menghasilkan tegangan tanpa berubah panjang.'),
  'crunch': K('ra', 'eo', 'ta', [[CV, 'fleksi']], 'Panggul tidak ikut fleksi, jadi m. iliopsoas tidak mengambil alih seperti pada sit-up.'),
  'treadmill': K('gas sol', 'gm bf st sm vl vm ilio tib', 'gmed es ta', [[PK, 'plantarfleksi saat mendorong'], [PG, 'ekstensi lalu fleksi bergantian'], [LT, 'fleksi dan ekstensi bergantian']], 'Gluteus medius dan minimus mencegah pelvis turun ke sisi kaki yang terangkat (tanda Trendelenburg bila lemah).'),
  'sepeda': K('vl vm gm', 'rf bf st sm gas sol ilio tib', 'es ta', [[LT, 'ekstensi saat pedal turun'], [PG, 'ekstensi saat pedal turun'], [PK, 'plantarfleksi saat pedal turun']])
};
const Atlas = (() => {
  const SIL = 'M100 11C109 11 114 19 114 29C114 39 110 45 108 50L109 62C114 69 130 69 140 74C150 79 154 90 155 104C158 120 163 134 166 150C171 166 175 186 177 206C181 214 181 227 177 232C171 234 168 222 168 208C162 196 155 178 151 160C147 146 143 130 141 116C139 130 134 141 129 153C126 162 127 171 131 182C137 198 139 214 138 232C136 258 130 282 126 300C128 312 131 328 129 346C126 366 120 382 118 394L124 407C122 413 108 413 106 407L107 392C104 372 102 346 104 326C105 314 106 306 105 296C103 268 102 240 101 216L100 214Z';
  const cermin = s => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  const hatch = r => `<pattern id="ars-${r}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" class="m-${r}"/><rect width="1.3" height="4" class="grs"/></pattern>`;
  function daftar(id) { const k = AKTIF[id], l = []; for (const r of ['a', 's', 't']) for (const m of k[r]) l.push({ m, r, no: l.length + 1 }); return l; }
  function peta(id, v) {
    const l = daftar(id), per = Object.fromEntries(l.map(q => [q.m, q])), semua = Object.entries(ANAT).filter(([, a]) => a.v === v).sort((a, b) => (a[1].dlm || 0) - (b[1].dlm || 0));
    const otot = semua.filter(([k, a]) => !a.dlm || per[k]).map(([k, a]) => { const q = per[k]; return `<path d="${a.p}" ${q ? `class="akt ${a.dlm ? 'dlm' : 'm-' + q.r}" data-a="mo" data-m="${k}" ${a.dlm ? `fill="url(#ars-${q.r})"` : ''}` : 'class="diam"'}/>`; }).join('');
    // nomor di pinggir, dibagi supaya tidak bertabrakan
    const kiri = v === 'd', tx = kiri ? 6 : 194, N = l.filter(q => ANAT[q.m].v === v).map(q => ({ ...q, x: kiri ? 200 - ANAT[q.m].at[0] : ANAT[q.m].at[0], y: ANAT[q.m].at[1] })).sort((a, b) => a.y - b.y);
    N.forEach(q => q.ty = q.y); for (let n = 0; n < 300; n++) for (let i = 1; i < N.length; i++) { const d = 23 - (N[i].ty - N[i - 1].ty); if (d > .1) { N[i - 1].ty -= d / 2; N[i].ty += d / 2; } }
    return `<svg viewBox="${kiri ? -7 : 11} 5 196 412" role="group" aria-label="Peta otot ${kiri ? 'depan' : 'belakang'}"><defs>${['a', 's', 't'].map(hatch).join('')}</defs>${cermin(`<path class="sil" d="${SIL}"/>`)}${cermin(otot)}
    ${N.map(q => `<g class="no" data-a="mo" data-m="${q.m}"><path d="M${tx} ${q.ty}L${q.x} ${q.y}"/><circle class="ttk" cx="${q.x}" cy="${q.y}" r="1.900"/><circle class="m-${q.r}" cx="${tx}" cy="${q.ty}" r="10.500"/><text x="${tx}" y="${q.ty + 5.3}" text-anchor="middle">${q.no}</text></g>`).join('')}</svg>`;
  }
  const datar = id => `<p class="mut">Model 3D tidak bisa dibuka di perangkat ini, jadi petanya tampil datar.</p><div class="peta"><figure>${peta(id, 'd')}<figcaption>Depan</figcaption></figure><figure>${peta(id, 'b')}<figcaption>Belakang</figcaption></figure></div>`;
  const LAPIS = { muscles: 'Otot', bones: 'Tulang', connective: 'Jaringan ikat', shell: 'Permukaan' };
  function lain(s) { document.getElementById('minfo').innerHTML = `<p class="per">${LAPIS[s.l]}${s.l === 'muscles' ? ', tidak berperan utama di gerakan ini' : ''}</p><h3>${s.la.replace(/^Musculus /, 'M. ').replace(/^Musculi /, 'Mm. ')}</h3>`; }
  function info(id, m) {
    const q = daftar(id).find(q => q.m === m), a = ANAT[m];
    return `<p class="per">${q ? `<i class="m-${q.r}">${q.no}</i>${PERAN[q.r][0]}, ${PERAN[q.r][1]}` : 'Tidak berperan utama di gerakan ini'}${a.dlm ? '. Letaknya di lapis dalam' : ''}</p><h3>${a.n}</h3><p class="mut">${a.i}</p><dl><dt>Origo</dt><dd>${a.o}</dd><dt>Insersi</dt><dd>${a.s}</dd><dt>Persarafan</dt><dd>${a.sr}</dd><dt>Fungsi</dt><dd>${a.f}</dd></dl>`;
  }
  const alat = () => `<div class="at3" id="atlas3"><div class="lab3" id="lab3"></div><p id="muat3">Memuat model 3D</p></div>
    <div class="alat3 wrap"><button data-a="sisi" data-n="0">Depan</button><button data-a="sisi" data-n="180">Belakang</button><button data-a="tembus" id="tembus" aria-pressed="false">Tembus</button><i></i><button data-a="jauh" data-n="1.25" aria-label="Perkecil">−</button><button data-a="jauh" data-n=".8" aria-label="Perbesar">+</button></div>`;
  function bagian(id, turun) {
    const k = AKTIF[id], l = daftar(id), u = k.p && PUS[k.p], x = X[id];
    return `<section class="otot">
<p class="mut kcl">Geser untuk memutar, ketuk otot untuk melihat namanya. Garis putus-putus menunjuk otot dalam.</p>
        <div class="info" id="minfo" aria-live="polite">${info(id, l[0].m)}</div>
    ${['a', 's', 't'].filter(r => k[r].length).map(r => `<h3 class="ph"><i class="m-${r}"></i>${PERAN[r][0]}<span>${PERAN[r][1]}</span></h3><ul class="mlist">${l.filter(q => q.r === r).map(q => `<li><button data-a="mo" data-m="${q.m}"><b>${q.no}</b><span>${ANAT[q.m].n}</span></button></li>`).join('')}</ul>`).join('')}
    <h3 class="ph">Gerak sendi</h3><dl class="gs">${k.g.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
    <p>${x.diam ? 'Kontraksi isometrik sepanjang set.' : x.putar ? 'Gerakan siklik, kedua kaki bergantian.' : turun ? 'Eksentrik saat turun, konsentrik saat kembali naik.' : 'Konsentrik menuju posisi akhir, eksentrik saat kembali.'}</p>
    ${k.c ? `<p class="cat">${k.c}${u ? ` <a href="https://doi.org/${u[1]}" target="_blank" rel="noopener">${u[0]} via PubMed</a>` : ''}</p>` : ''}
    <p class="mut kcl">Peran disusun dari analisis gerak sendi, bukan peringkat EMG. Segmen saraf bisa berbeda satu tingkat antar buku.</p></section>`;
  }
  function pilih(id, m) { const b = document.getElementById('otot'); if (!b) return; if (m) document.getElementById('minfo').innerHTML = info(id, m); tandai(m || daftar(id)[0].m); }
  function tandai(s) { const b = document.getElementById('otot'); b.querySelectorAll('[data-m]').forEach(n => { n.classList.toggle('sel', n.dataset.m === s); if (n.tagName === 'BUTTON') n.setAttribute('aria-pressed', n.dataset.m === s); }); }
  return { bagian, alat, pilih, daftar, datar, lain, tandai, cari: id => daftar(id).map(q => ANAT[q.m].n).join(' ') };
})();
