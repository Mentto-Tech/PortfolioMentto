import {
  DIAGNOSES,
  DIAGNOSIS_ORDER,
  P3_TO_DIAGNOSIS,
  QUIZ_QUESTIONS,
  SCORING,
  TIE_BREAK_ORDER,
  TIPS,
} from "./quiz-data";
import type {
  DiagnosisCode,
  QuizAnswers,
  QuizTip,
  TipKey,
} from "./quiz-data";

export interface QuizScoreEntry {
  code: DiagnosisCode;
  name: string;
  points: number;
}

export interface QuizResult {
  /** Código do diagnóstico (ex.: "execucao") */
  diagnostico: DiagnosisCode;
  /** Nome por extenso do diagnóstico (ex.: "Execução e rituais de gestão") */
  resultado: string;
  title: string;
  text: string;
  /** Chave da dica efetivamente exibida (pode ser "metas_mergulho") */
  tipKey: TipKey;
  /** Solução indicada na dica (ex.: "ROTA", "MERGULHO") */
  solucaoIndicada: string;
  tip: QuizTip;
  /** Placar do maior para o menor */
  placar: QuizScoreEntry[];
  scores: Record<DiagnosisCode, number>;
}

/**
 * Regras de cálculo (na ordem da especificação):
 * 1. Placar dos 7 diagnósticos começa em zero.
 * 2. Soma os pontos de cada uma das 6 respostas.
 * 3. Maior pontuação vence; empate:
 *    a) vence o diagnóstico ligado à P3, se estiver entre os empatados;
 *    b) senão, vence o primeiro da ordem de desempate.
 * 4. Exceção da dica: metas + P6 = A -> dica metas_mergulho (MERGULHO).
 */
export function computeQuizResult(answers: QuizAnswers): QuizResult {
  const scores = Object.fromEntries(
    DIAGNOSIS_ORDER.map((code) => [code, 0])
  ) as Record<DiagnosisCode, number>;

  for (const question of QUIZ_QUESTIONS) {
    const letter = answers[question.code];
    if (!letter) continue;
    const weights = SCORING[`${question.code}-${letter}`];
    if (!weights) continue;
    for (const [code, points] of Object.entries(weights)) {
      scores[code as DiagnosisCode] += points ?? 0;
    }
  }

  const maxPoints = Math.max(...DIAGNOSIS_ORDER.map((code) => scores[code]));
  const tied = DIAGNOSIS_ORDER.filter((code) => scores[code] === maxPoints);

  let winner: DiagnosisCode;
  if (tied.length === 1) {
    winner = tied[0];
  } else {
    const p3Diagnosis = P3_TO_DIAGNOSIS[answers.P3 ?? ""];
    if (p3Diagnosis && tied.includes(p3Diagnosis)) {
      winner = p3Diagnosis;
    } else {
      winner =
        TIE_BREAK_ORDER.find((code) => tied.includes(code)) ?? tied[0];
    }
  }

  const tipKey: TipKey =
    winner === "metas" && answers.P6 === "A" ? "metas_mergulho" : winner;
  const diagnosis = DIAGNOSES[winner];
  const tip = TIPS[tipKey];

  const placar: QuizScoreEntry[] = DIAGNOSIS_ORDER.map((code) => ({
    code,
    name: DIAGNOSES[code].name,
    points: scores[code],
  })).sort(
    (a, b) =>
      b.points - a.points ||
      TIE_BREAK_ORDER.indexOf(a.code) - TIE_BREAK_ORDER.indexOf(b.code)
  );

  return {
    diagnostico: winner,
    resultado: diagnosis.name,
    title: diagnosis.title,
    text: diagnosis.text,
    tipKey,
    solucaoIndicada: tip.solution,
    tip,
    placar,
    scores,
  };
}

/**
 * Respostas no formato do campo oculto `respostas`:
 * "P1 – Empresa privada\nP2 – ...\n..."
 */
export function formatRespostas(answers: QuizAnswers): string {
  return QUIZ_QUESTIONS.map((question) => {
    const letter = answers[question.code];
    const option = question.options.find((o) => o.code === letter);
    return option ? `${question.code} – ${option.title}` : "";
  })
    .filter(Boolean)
    .join("\n");
}

/** Placar no formato do campo oculto `placar`, do maior para o menor */
export function formatPlacar(placar: QuizScoreEntry[]): string {
  return placar.map((entry) => `${entry.name}: ${entry.points}`).join("\n");
}
