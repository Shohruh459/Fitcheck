// O'rtacha qiymatlar, tayyor mahsulotning 1 porsiyasi uchun (yaxlitlangan). Mutaxassis tekshiruvi kerak.
export interface Food { id: string; name: string; portion: string; kcal: number; protein: number; group: 'oqsil' | 'uglevod' | "sabzavot-meva" | "yog'" }
const F = (id: string, name: string, portion: string, kcal: number, protein: number, group: Food['group']): Food => ({ id, name, portion, kcal, protein, group });
export const FOODS: Food[] = [
  F('egg', 'Tuxum', '2 dona', 150, 13, 'oqsil'), F('chicken', "Tovuq go'shti (file)", '120 g', 200, 36, 'oqsil'), F('beef', "Mol go'shti (yog'siz)", '120 g', 260, 32, 'oqsil'),
  F('fish', 'Baliq', '150 g', 190, 32, 'oqsil'), F('tvorog', 'Tvorog 5%', '150 g', 180, 25, 'oqsil'), F('qatiq', 'Qatiq', '1 piyola (250 g)', 150, 8, 'oqsil'), F('milk', 'Sut 2,5%', '1 stakan', 130, 7, 'oqsil'),
  F('mosh', 'Mosh (pishgan)', '1 kosa (200 g)', 210, 14, 'oqsil'), F('nohat', "No'xat (pishgan)", '1 kosa (200 g)', 320, 17, 'oqsil'), F('loviya', 'Loviya (pishgan)', '1 kosa (200 g)', 250, 17, 'oqsil'),
  F('rice', 'Guruch (pishgan)', '150 g', 195, 4, 'uglevod'), F('grechka', 'Grechka (pishgan)', '180 g', 200, 7, 'uglevod'), F('oat', "Suli bo'tqasi", '50 g quruq', 190, 6, 'uglevod'), F('non', 'Non', "1 bo'lak (70 g)", 185, 6, 'uglevod'),
  F('potato', 'Kartoshka (qaynatilgan)', '200 g', 170, 4, 'uglevod'), F('pasta', 'Makaron (pishgan)', '180 g', 280, 10, 'uglevod'),
  F('salad', 'Achichuk yoki sabzavot salati', '1 kosa', 60, 2, "sabzavot-meva"), F('apple', 'Olma', '1 dona', 90, 0, "sabzavot-meva"), F('banana', 'Banan', '1 dona', 105, 1, "sabzavot-meva"),
  F('nuts', "Yong'oq", "1 hovuch (30 g)", 190, 5, "yog'"), F('oil', "O'simlik yog'i", '1 osh qoshiq', 120, 0, "yog'"),
];
export const foodById = (id: string) => FOODS.find((f) => f.id === id)!;
