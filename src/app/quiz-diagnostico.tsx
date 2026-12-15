"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lightbulb,
  ListChecks,
  MailCheck,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import "./quiz-diagnostico.css";
import { QUIZ_FORM_COPY, QUIZ_QUESTIONS, QUIZ_TOTAL } from "@/lib/quiz-data";
import type { QuizAnswers } from "@/lib/quiz-data";
import {
  computeQuizResult,
  formatPlacar,
  formatRespostas,
} from "@/lib/quiz-score";
import type { QuizResult } from "@/lib/quiz-score";

type Stage = "intro" | "question" | "analyzing" | "result" | "success";
type SubmitStatus = "idle" | "loading" | "error";

const ANALYZING_MS = 2000;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function trackQuizEvent(event: string, params: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  window.dispatchEvent(new CustomEvent(event, { detail: params }));
}

export default function QuizDiagnostico() {
  const [stage, setStage] = useState<Stage>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");

  const currentQuestion = QUIZ_QUESTIONS[step];
  const currentSelection = answers[currentQuestion.code];
  const isLastStep = step === QUIZ_TOTAL - 1;
  const progressPct = Math.round(((step + 1) / QUIZ_TOTAL) * 100);

  useEffect(() => {
    if (stage !== "analyzing") return;
    const timer = window.setTimeout(() => setStage("result"), ANALYZING_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const handleSelect = (optionCode: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.code]: optionCode,
    }));
  };

  const handleNext = () => {
    if (!currentSelection) return;
    if (!isLastStep) {
      setStep((prev) => prev + 1);
      return;
    }
    setResult(computeQuizResult(answers));
    setStage("analyzing");
  };

  const handlePrev = () => {
    if (step > 0) setStep((prev) => prev - 1);
  };

  const handleReset = () => {
    setAnswers({});
    setStep(0);
    setResult(null);
    setSubmitStatus("idle");
    setStage("question");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!result) return;
    setSubmitStatus("loading");

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, origem: "quiz-diagnostico" }),
      });
      if (!res.ok) throw new Error("Falha ao enviar o formulário");

      trackQuizEvent("quiz_contato", {
        diagnostico: result.diagnostico,
        solucao_indicada: result.solucaoIndicada,
      });
      setSubmitStatus("idle");
      setStage("success");
    } catch {
      setSubmitStatus("error");
    }
  };

  return (
    <section id="diagnostico-rapido" className="qz-section">
      <div className="container-mentto">
        <div className="qz-header">
          <h2 className="qz-title">
            Descubra qual a solução ideal para o seu momento
          </h2>
          <p className="qz-subtitle">
            Responda a 6 perguntas rápidas e descubra por onde a Mentto pode
            gerar mais impacto para a sua organização.
          </p>
        </div>

        {stage === "intro" && (
          <div className="qz-card qz-card--intro">
            <p className="qz-intro-tag">Mini diagnóstico</p>
            <h3 className="qz-intro-title">
              Entenda por onde a sua organização pode começar
            </h3>
            <ul className="qz-intro-list">
              <li>
                <Clock size={17} aria-hidden="true" />
                <span>Leva menos de 1 minuto</span>
              </li>
              <li>
                <ListChecks size={17} aria-hidden="true" />
                <span>
                  6 perguntas sobre o momento da sua organização
                </span>
              </li>
              <li>
                <Sparkles size={17} aria-hidden="true" />
                <span>Resultado na hora, com uma dica prática</span>
              </li>
            </ul>
            <button
              type="button"
              className="qz-btn qz-btn--yellow"
              onClick={() => setStage("question")}
            >
              Começar diagnóstico
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {stage === "question" && (
          <div className="qz-card">
            <div className="qz-progress-head">
              <span>
                Pergunta {step + 1} de {QUIZ_TOTAL}
              </span>
              <span>{progressPct}% concluído</span>
            </div>
            <div
              className="qz-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label="Progresso do diagnóstico"
            >
              <div
                className="qz-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <h3
              id={`qz-question-${currentQuestion.code}`}
              className="qz-question-title"
            >
              {currentQuestion.title}
            </h3>
            <p className="qz-question-sub">
              Selecione a opção que melhor descreve o seu momento.
            </p>

            <div
              className="qz-options"
              role="radiogroup"
              aria-labelledby={`qz-question-${currentQuestion.code}`}
            >
              {currentQuestion.options.map((option) => {
                const isSelected = currentSelection === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelect(option.code)}
                    className={`qz-option${
                      isSelected ? " qz-option--selected" : ""
                    }`}
                  >
                    <span className="qz-option-text">
                      <span className="qz-option-title">{option.title}</span>
                      <span className="qz-option-desc">
                        {option.description}
                      </span>
                    </span>
                    <span
                      className={`qz-radio${
                        isSelected ? " qz-radio--selected" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <span className="qz-radio-dot" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="qz-nav">
              <button
                type="button"
                className="qz-back"
                onClick={handlePrev}
                disabled={step === 0}
              >
                <ChevronLeft size={16} aria-hidden="true" /> Voltar
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!currentSelection}
                className={`qz-btn ${
                  isLastStep ? "qz-btn--yellow" : "qz-btn--teal"
                }`}
              >
                {isLastStep ? "Ver resultado" : "Próxima pergunta"}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {stage === "analyzing" && (
          <div className="qz-card qz-card--narrow">
            <div
              className="qz-analyzing"
              role="status"
              aria-live="polite"
            >
              <div className="qz-spinner" aria-hidden="true">
                <Search size={22} />
              </div>
              <p className="qz-analyzing-title">
                Analisando suas respostas...
              </p>
              <div className="qz-analyzing-line" aria-hidden="true">
                <span />
              </div>
              <p className="qz-analyzing-sub">
                Isso leva só alguns segundos
              </p>
            </div>
          </div>
        )}

        {stage === "result" && result && (
          <div className="qz-card">
            <div className="qz-result">
              <div className="qz-result-icon" aria-hidden="true">
                <CheckCircle2 size={22} />
              </div>
              <span className="qz-result-eyebrow">
                Resultado do seu diagnóstico rápido
              </span>
              <h3 className="qz-result-title">{result.title}</h3>
              <p className="qz-result-text">{result.text}</p>

              <div className="qz-tip">
                <Lightbulb size={18} aria-hidden="true" />
                <p>
                  <strong>Dica:</strong> {result.tip.before}
                  <strong>{result.tip.highlight}</strong>
                  {result.tip.after}{" "}
                  <Link href={result.tip.href} className="qz-tip-link">
                    Saiba mais <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </p>
              </div>

              <div className="qz-form-section">
                <h4 className="qz-form-title">{QUIZ_FORM_COPY.title}</h4>
                <p className="qz-form-desc">{QUIZ_FORM_COPY.text}</p>

                <form onSubmit={handleSubmit}>
                  <div className="qz-form-grid">
                    <label className="qz-label qz-field--full">
                      <span className="qz-label-text">Nome</span>
                      <input
                        type="text"
                        name="nome"
                        placeholder="Seu nome"
                        required
                        className="qz-input"
                      />
                    </label>
                    <label className="qz-label">
                      <span className="qz-label-text">Organização</span>
                      <input
                        type="text"
                        name="empresa"
                        placeholder="Empresa ou instituição"
                        className="qz-input"
                      />
                    </label>
                    <label className="qz-label">
                      <span className="qz-label-text">Cargo</span>
                      <input
                        type="text"
                        name="cargo"
                        placeholder="Seu cargo"
                        className="qz-input"
                      />
                    </label>
                    <label className="qz-label">
                      <span className="qz-label-text">E-mail</span>
                      <input
                        type="email"
                        name="email"
                        placeholder="voce@empresa.com.br"
                        required
                        className="qz-input"
                      />
                    </label>
                    <label className="qz-label">
                      <span className="qz-label-text">WhatsApp</span>
                      <input
                        type="tel"
                        name="telefone"
                        placeholder="(00) 00000-0000"
                        required
                        className="qz-input"
                      />
                    </label>
                    <label className="qz-label qz-field--full">
                      <span className="qz-label-text">
                        Quer contar mais sobre o seu momento? (opcional)
                      </span>
                      <textarea
                        name="mensagem"
                        rows={4}
                        className="qz-input qz-textarea"
                      />
                    </label>
                  </div>

                  <input
                    type="hidden"
                    name="resultado"
                    value={result.resultado}
                  />
                  <input
                    type="hidden"
                    name="solucao_indicada"
                    value={result.solucaoIndicada}
                  />
                  <input
                    type="hidden"
                    name="respostas"
                    value={formatRespostas(answers)}
                  />
                  <input
                    type="hidden"
                    name="diagnostico"
                    value={result.diagnostico}
                  />
                  <input
                    type="hidden"
                    name="placar"
                    value={formatPlacar(result.placar)}
                  />

                  <div className="qz-form-actions">
                    <button
                      type="submit"
                      className="qz-btn qz-btn--yellow qz-btn--submit"
                      disabled={submitStatus === "loading"}
                    >
                      {submitStatus === "loading"
                        ? "Enviando..."
                        : QUIZ_FORM_COPY.button}
                    </button>
                    <button
                      type="button"
                      className="qz-btn qz-btn--ghost"
                      onClick={handleReset}
                    >
                      <RotateCcw size={14} aria-hidden="true" /> Refazer teste
                    </button>
                  </div>

                  {submitStatus === "error" && (
                    <p className="qz-error" role="alert">
                      Algo deu errado. Tente novamente ou envie um e-mail para
                      contato@mentto.com.br.
                    </p>
                  )}

                  <p className="qz-form-disclaimer">
                    {QUIZ_FORM_COPY.disclaimer}
                  </p>
                </form>
              </div>
            </div>
          </div>
        )}

        {stage === "success" && result && (
          <div className="qz-card qz-card--success">
            <div className="qz-success" role="status">
              <div
                className="qz-result-icon qz-success-icon"
                aria-hidden="true"
              >
                <MailCheck size={22} />
              </div>
              <h3 className="qz-success-title">Pedido recebido!</h3>
              <p className="qz-success-text">
                Um especialista da Mentto vai entrar em contato em breve para
                marcar a conversa sobre o seu diagnóstico.
              </p>
              <div className="qz-success-summary">
                <span className="qz-success-summary-label">
                  Seu diagnóstico
                </span>
                <strong className="qz-success-summary-value">
                  {result.title}
                </strong>
              </div>
              <div className="qz-success-actions">
                <Link
                  href="/#solucoes"
                  className="qz-btn qz-btn--yellow"
                >
                  Conhecer as soluções da Mentto
                </Link>
                <button
                  type="button"
                  className="qz-btn qz-btn--ghost"
                  onClick={handleReset}
                >
                  <RotateCcw size={14} aria-hidden="true" /> Refazer teste
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
