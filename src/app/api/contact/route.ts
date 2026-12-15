import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

// Em produção, a notificação vai para a equipe inteira.
// Em desenvolvimento/teste, vai apenas para este endereço.
const PRODUCTION_RECIPIENTS = [
  "mentto.tech@gmail.com",
  "christopher@mentto.com.br",
  "fernanda.miranda@mentto.com.br",
  "hugo.butarelli@mentto.com.br",
  "isabelly.miranda@mentto.com.br",
  "tiago@mentto.com.br",
];
const TEST_RECIPIENT = "luis.gava@mentto.com.br";
// Em produção (inclusive na Vercel) envia para a equipe.
// Em desenvolvimento e em deploys de preview (VERCEL_ENV=preview) envia só para o teste.
const isProduction =
  process.env.NODE_ENV === "production" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
const RECIPIENTS = isProduction
  ? PRODUCTION_RECIPIENTS
  : [TEST_RECIPIENT];

// Grupo do MailerLite que recebe os resultados do quiz.
// Pode ser sobrescrito pela variável de ambiente MAILERLITE_QUIZ_GROUP_ID.
const QUIZ_MAILERLITE_GROUP_ID = "206932672098862280";

const QUIZ_QUESTION_LABELS: Record<string, string> = {
  P1: "Organização",
  P2: "Planejamento",
  P3: "Dor principal",
  P4: "Acompanhamento de metas",
  P5: "Quem precisa estar envolvido",
  P6: "Prazo esperado",
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Converte as linhas do campo oculto `respostas` ("P1 – Empresa privada")
 * no formato do e-mail da equipe ("P1. Organização: Empresa privada").
 */
function formatQuizAnswers(respostas: unknown): string[] {
  return String(respostas ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(P\d)\s*[–—-]\s*(.+)$/);
      if (!match) return line;
      const label = QUIZ_QUESTION_LABELS[match[1]];
      return `${match[1]}. ${label ? `${label}: ` : ""}${match[2]}`;
    });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      nome,
      email,
      telefone,
      empresa,
      mensagem,
      tipo,
      origem,
      diagnostico,
      resultado,
      solucao_indicada,
      respostas,
      placar,
    } = body;

    const isQuiz = origem === "quiz-diagnostico";

    const answerLines = isQuiz ? formatQuizAnswers(respostas) : [];
    const scoreLines = String(placar ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const missingRequired =
      !nome || !email || !telefone || (!isQuiz && !empresa);
    if (missingRequired) {
      return NextResponse.json({ error: "Campos obrigatórios ausentes." }, { status: 400 });
    }

    let assunto: string;
    let html: string;

    if (isQuiz) {
      const organizacao = empresa || "Organização não informada";
      assunto = `Novo pedido de diagnóstico – ${resultado || diagnostico || "Mini diagnóstico"} – ${organizacao}`;

      const contatoLines = [
        `<strong>Nome:</strong> ${escapeHtml(nome)}`,
        `<strong>Organização:</strong> ${escapeHtml(empresa || "—")}`,
        `<strong>E-mail:</strong> ${escapeHtml(email)}`,
        `<strong>WhatsApp:</strong> ${escapeHtml(telefone)}`,
        `<strong>Mensagem:</strong> ${escapeHtml(mensagem || "—")}`,
      ];

      html = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#333">
          <h2 style="color:#083D5F">NOVO PEDIDO DE DIAGNÓSTICO COMPLETO</h2>

          <h3 style="color:#083D5F;margin-bottom:8px">Contato</h3>
          <p style="margin-top:0;line-height:1.7">${contatoLines.join("<br>")}</p>

          <h3 style="color:#083D5F;margin-bottom:8px">Resultado do quiz</h3>
          <p style="margin-top:0;line-height:1.7">
            <strong>Diagnóstico:</strong> ${escapeHtml(resultado)}<br>
            <strong>Solução indicada na dica:</strong> ${escapeHtml(solucao_indicada)}
          </p>

          <h3 style="color:#083D5F;margin-bottom:8px">Respostas</h3>
          <p style="margin-top:0;line-height:1.7">${answerLines.map(escapeHtml).join("<br>")}</p>

          <h3 style="color:#083D5F;margin-bottom:8px">Placar</h3>
          <p style="margin-top:0;line-height:1.7">${scoreLines.map(escapeHtml).join("<br>")}</p>
        </div>
      `;
    } else {
      assunto = tipo
        ? `[Mentto] Novo contato: ${tipo} — ${nome}`
        : `[Mentto] Novo contato via ${origem ?? "site"} — ${nome}`;

      html = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#083D5F">Novo contato pelo site</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#555;width:140px"><strong>Nome</strong></td><td style="padding:8px 0">${escapeHtml(nome)}</td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>E-mail</strong></td><td style="padding:8px 0"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>Telefone</strong></td><td style="padding:8px 0">${escapeHtml(telefone)}</td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>Empresa</strong></td><td style="padding:8px 0">${escapeHtml(empresa)}</td></tr>
            ${tipo ? `<tr><td style="padding:8px 0;color:#555"><strong>Assunto</strong></td><td style="padding:8px 0">${escapeHtml(tipo)}</td></tr>` : ""}
            ${origem ? `<tr><td style="padding:8px 0;color:#555"><strong>Origem</strong></td><td style="padding:8px 0">${escapeHtml(origem)}</td></tr>` : ""}
          </table>
          ${mensagem ? `<div style="margin-top:16px;padding:16px;background:#f5f5f5;border-radius:6px"><strong>Mensagem:</strong><p style="margin:8px 0 0">${escapeHtml(mensagem)}</p></div>` : ""}
        </div>
      `;
    }

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM as string,
      to: RECIPIENTS,
      replyTo: email,
      subject: assunto,
      html,
    });

    if (emailError) {
      console.error("[resend] erro", emailError);
      return NextResponse.json({ error: "Erro ao enviar mensagem." }, { status: 500 });
    }

    if (!isProduction) {
      console.info(
        `[contact] e-mail de teste enviado apenas para ${RECIPIENTS.join(", ")} (id: ${emailData?.id ?? "n/d"})`
      );
    }

    // MailerLite: adiciona o contato ao grupo e dispara automação
    // Somente em produção — em teste não cria contato no CRM real.
    const mlKey = process.env.MAILERLITE_API_KEY;
    const mlGroup = process.env.MAILERLITE_GROUP_ID;
    const mlQuizGroup =
      process.env.MAILERLITE_QUIZ_GROUP_ID || QUIZ_MAILERLITE_GROUP_ID;
    const mlGroups = [
      mlGroup,
      ...(isQuiz ? [mlQuizGroup] : []),
    ].filter((group, index, arr): group is string =>
      Boolean(group) && arr.indexOf(group) === index
    );
    if (!isProduction) {
      console.info("[mailerlite] ignorado fora de produção");
    } else if (mlKey && mlGroups.length > 0) {
      try {
        // No quiz, os campos vão exatamente como aparecem no e-mail de notificação:
        // contato, diagnóstico, solução indicada, respostas e placar.
        const fields = isQuiz
          ? {
              name: nome,
              phone: telefone,
              company: empresa || "",
              quiz_diagnostico: resultado || diagnostico || "Mini diagnóstico",
              quiz_solucao_indicada: solucao_indicada || "",
              quiz_respostas: answerLines.join("\n"),
              quiz_placar: scoreLines.join("\n"),
              quiz_mensagem: mensagem || "",
            }
          : {
              name: nome,
              phone: telefone,
              company: empresa || "",
            };

        const mlRes = await fetch(`https://connect.mailerlite.com/api/subscribers`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mlKey}`,
          },
          body: JSON.stringify({
            email,
            fields,
            groups: mlGroups,
          }),
        });
        if (!mlRes.ok) {
          const mlBody = await mlRes.text();
          console.error("[mailerlite] erro", mlRes.status, mlBody);
        }
      } catch (mlErr) {
        console.error("[mailerlite]", mlErr);
      }
    } else {
      console.warn("[mailerlite] variáveis não configuradas", {
        mlKey: !!mlKey,
        mlGroup: !!mlGroup,
        mlQuizGroup: !!mlQuizGroup,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Erro ao enviar mensagem." }, { status: 500 });
  }
}
