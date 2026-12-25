import type {
  Question,
  QuestionDifficulty,
  QuestionMode,
  QuestionPack,
} from '@/types/game';

/**
 * Fisher-Yates shuffle yang mengembalikan array baru tanpa mutasi input.
 */
export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Menyusun paket soal tersegel menggunakan Stratified Shuffle dari pool
 * `pg_text` & `pg_image` yang belum pernah dipakai (`usedIds`).
 * Menjamin pembagian kesulitan (`easy`, `medium`, `hard`) merata
 * serta minimal 1 soal `pg_image` per paket jika stok tersedia.
 */
export function generateBalancedPacks(
  questions: Question[],
  usedIds: string[],
  packCount: number,
  questionsPerPack: number
): QuestionPack[] {
  if (packCount <= 0 || questionsPerPack <= 0) return [];

  const usedSet = new Set(usedIds);
  const availablePool = questions.filter(
    (q) =>
      (q.mode === 'pg_text' || q.mode === 'pg_image') && !usedSet.has(q.id)
  );

  if (availablePool.length === 0) return [];

  const packBuckets: Question[][] = Array.from(
    { length: packCount },
    () => []
  );
  const assignedIds = new Set<string>();

  // 1. Alokasikan minimal 1 soal pg_image per paket jika stok tersedia
  const imagePool = shuffleArray(
    availablePool.filter((q) => q.mode === 'pg_image')
  );
  for (let i = 0; i < packCount && i < imagePool.length; i++) {
    const imgQ = imagePool[i];
    if (packBuckets[i].length < questionsPerPack) {
      packBuckets[i].push(imgQ);
      assignedIds.add(imgQ.id);
    }
  }

  // 2. Kelompokkan sisa soal berdasarkan tingkat kesulitan (easy, medium, hard)
  const remaining = availablePool.filter((q) => !assignedIds.has(q.id));
  const easyBucket = shuffleArray(
    remaining.filter((q) => q.difficulty === 'easy')
  );
  const mediumBucket = shuffleArray(
    remaining.filter((q) => q.difficulty === 'medium' || !q.difficulty)
  );
  const hardBucket = shuffleArray(
    remaining.filter((q) => q.difficulty === 'hard')
  );

  // Gabungkan dalam urutan bergantian (easy -> medium -> hard -> ...)
  const stratifiedQueue: Question[] = [];
  const maxLen = Math.max(
    easyBucket.length,
    mediumBucket.length,
    hardBucket.length
  );
  for (let i = 0; i < maxLen; i++) {
    if (easyBucket[i]) stratifiedQueue.push(easyBucket[i]);
    if (mediumBucket[i]) stratifiedQueue.push(mediumBucket[i]);
    if (hardBucket[i]) stratifiedQueue.push(hardBucket[i]);
  }

  // 3. Distribusikan round-robin ke setiap paket agar bobot seimbang
  let queueIdx = 0;
  let filledSomething = true;
  while (queueIdx < stratifiedQueue.length && filledSomething) {
    filledSomething = false;
    for (let p = 0; p < packCount && queueIdx < stratifiedQueue.length; p++) {
      if (packBuckets[p].length < questionsPerPack) {
        packBuckets[p].push(stratifiedQueue[queueIdx]);
        queueIdx++;
        filledSomething = true;
      }
    }
  }

  // 4. Acak urutan soal di dalam masing-masing paket
  return packBuckets.map((bucket, idx) => ({
    id: `pack-${idx + 1}`,
    label: `PAKET ${idx + 1}`,
    questionIds: shuffleArray(bucket).map((q) => q.id),
    claimedByTeamId: null,
  }));
}

/**
 * Menarik 1 soal acak yang belum terpakai untuk Jackpot (hard),
 * Tebak Gaya, atau Sebut Kata.
 */
export function drawRandomUnusedQuestion(
  questions: Question[],
  usedIds: string[],
  filterMode: QuestionMode | QuestionMode[],
  filterDifficulty?: QuestionDifficulty
): Question | null {
  const modes = Array.isArray(filterMode) ? filterMode : [filterMode];
  const usedSet = new Set(usedIds);

  const byMode = questions.filter(
    (q) => modes.includes(q.mode) && !usedSet.has(q.id)
  );

  if (byMode.length === 0) return null;

  if (filterDifficulty) {
    const byDifficulty = byMode.filter(
      (q) => q.difficulty === filterDifficulty
    );
    if (byDifficulty.length > 0) {
      return byDifficulty[Math.floor(Math.random() * byDifficulty.length)];
    }
  }

  return byMode[Math.floor(Math.random() * byMode.length)];
}
