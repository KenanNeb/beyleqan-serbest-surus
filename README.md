# Beyləqan: Sərbəst Sürüş

Beyləqan rayonunda sərbəst sürüş oyunu: 16 maşın, 41 kənd və qəsəbə, Araz sahili, Ağgöl, real Bakı vaxtı, radio və marşrut. Yarış və taymer yoxdur.

## Necə açılır

`beyleqan-serbest-surus.html` faylını yüklə və Chrome və ya Edge ilə aç. Quraşdırma və internet lazım deyil, hər şey bu bir faylın içindədir.

## İdarəetmə

| Düymə | Nə edir |
| --- | --- |
| W A S D və ya oxlar | sürmək |
| Space | əl əyləci |
| G, E / Q | avtomat və ya mexanik qutu, sürəti artır / azalt |
| C | kamera: arxadan və ya salon |
| M / X | xəritə və marşrut / marşrutu ləğv et |
| F / H | fara / siqnal |
| O / P / J | radio / növbəti stansiya / öz musiqin |
| N / T | günün vaxtı / real Bakı vaxtı |
| V / B / I | qaraj (maşın seç) / rəng / öz .glb maşının |
| U | qrafika keyfiyyəti |
| R / L / K | yola qayıt / səs / düymələrin siyahısı |

Telefonda düymələr ekranda görünür.

## Maşınlar

Hər maşının sürətlənməsi, maksimum sürəti, yol tutuşu, əyləci və yolsuzluqda gedişi fərqlidir. VAZ-2106-dan başqa bütün modellər bu oyun üçün çəkilib, real marka və loqo istifadə olunmur.

| Maşın | Maksimum sürət, km/saat | 0-100, saniyə | Çəkiş |
| --- | --- | --- | --- |
| VAZ-2106 | 156 | 13,5 | Arxa |
| Mil 1500 Kvadrat | 160 | 12,5 | Arxa |
| Mil 1200 Klassik | 140 | 16,5 | Arxa |
| Mil 1500 Universal | 146 | 15,5 | Arxa |
| Mil 2400 Böyük | 150 | 15 | Arxa |
| Mil 40 Balaca | 118 | 23 | Arxa |
| Mil 4x4 Dağ | 142 | 16 | 4x4 |
| Mil Çöl | 115 | 20 | 4x4 |
| Mil Furqon | 110 | 22 | 4x4 |
| Mil Yük | 92 | 0-89: 34 | Arxa |
| Aran City | 182 | 10,6 | Ön |
| Aran Biznes | 235 | 7,4 | Arxa |
| Aran Krossover | 208 | 8,8 | 4x4 |
| Aran Elektrik | 222 | 4,6 | 4x4 |
| Aran GT | 278 | 3,9 | Arxa |
| Aran Pikap | 178 | 10,8 | 4x4 |

## Ərazi

- Araz çayının sol sahili, sahil yolu və seyr meydançası. Çayın o tayı oyuna daxil deyil.
- Ağgöl real sahil xətti ilə, körpü, müşahidə qülləsi, quşlar və qamışlıq.
- Beyləqan şəhərinin yeni küçələri, Olimpiya İdman Kompleksi, Mərkəzi Rayon Xəstəxanası, Tarix-Diyarşünaslıq Muzeyi, pambıq təmizləmə zavodu.
- Yaxından üç ölçülü görünən pambıq, taxıl və göyərti sahələri.

Ərazi 1:6 miqyasdadır. Çay, göl və kəndlər real koordinatlardadır. Şəhərdəki yeni küçələrin və binaların adları realdır, yerləri və görünüşü təxminidir.

## Yoxlama

Hər push-dan sonra GitHub oyunu Chrome-da açır, maşını sürür, bütün kəndlərə keçir və səhv olub-olmadığına baxır (`test/yoxla.mjs`). Nəticə **Actions** bölməsindədir.

## Mənbələr

- Teksturalar: Poly Haven, ambientCG (CC0)
- Ağac yarpaqları: Babylon.js Assets (CC BY 4.0)
- Araz və Ağgölün xətləri: © OpenStreetMap contributors (ODbL)
- Kəndlərin koordinatları: GeoNames (CC BY 4.0)
- 3D mühərrik: Three.js
