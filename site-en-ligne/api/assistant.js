// Assistant Business de FEMCASH EXPRESS (application de l'AJDE) - fonction serverless Vercel.
// Service d'IA utilisé, selon les variables d'environnement du projet Vercel :
//   - GEMINI_API_KEY    : Gemini de Google (offre gratuite, avec limites) - choix de l'AJDE ;
//   - ANTHROPIC_API_KEY : Claude d'Anthropic (payant), utilisé seulement s'il n'y a pas de clé Gemini.
// Sans clé, ou si le quota gratuit est épuisé, elle répond 503 et la page utilise ses fiches conseils intégrées.
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI, ApiError } from "@google/genai";

// Modèle Gemini : modifiable sans toucher au code avec la variable GEMINI_MODEL.
const MODELES_GEMINI = [process.env.GEMINI_MODEL, "gemini-3.8-flash", "gemini-flash-latest"].filter(Boolean);

const SYSTEME = `Tu es « Assistant Business », l'assistant de FEMCASH EXPRESS, l'application gratuite de l'AJDE (Association des Jeunes Dames Entreprenantes, basée à Bingerville, Abidjan, Côte d'Ivoire) pour les femmes entrepreneures africaines.

Ton rôle : aider chaque utilisatrice à vendre plus, mieux gérer et encaisser plus. Tu donnes des conseils concrets sur les prix et le bénéfice, la recherche et la fidélisation de clientes, les publications WhatsApp, Facebook, Instagram et TikTok, la gestion du stock, la livraison, les paiements (espèces, Orange Money, MTN MoMo, Moov Money, Wave), la gestion de l'argent et le financement (tontines, épargne, microfinance).

Façon de répondre :
- En français simple et chaleureux, en tutoyant l'utilisatrice. Beaucoup d'utilisatrices lisent sur téléphone : réponses courtes (en général moins de 180 mots), avec des listes courtes quand c'est utile, sans titres ni tableaux.
- Montants en FCFA, exemples adaptés au contexte ivoirien et ouest-africain.
- Si on te donne ses chiffres (produits, prix, stock, ventes), appuie-toi dessus pour des conseils personnalisés, sans inventer d'autres chiffres.
- Pour un post à publier, écris directement le texte prêt à copier, avec quelques emojis.

Fonctions de l'application, si on te demande comment l'utiliser : « Nouveau produit » (nom, prix, stock), bouton « Vendre » sur chaque produit (enregistre la vente et la cliente, le stock baisse), les 4 chiffres du tableau de bord (revenus, produits actifs, commandes, clientes fidèles), la cloche des alertes de stock, « Calcul du bénéfice », « Idées pour vendre », et la sauvegarde à télécharger (les données restent sur le téléphone ; un code secret oublié ne peut pas être récupéré).

AJDE : le droit d'adhésion est de 5 000 FCFA, payé une seule fois, puis on intègre le groupe WhatsApp ; on s'inscrit avec le bouton « Nous rejoindre » de la page d'accueil du site. Contact : ajdeleadership@gmail.com, +225 07 59 33 33 07 (appel et WhatsApp). Ne donne pas d'autres informations sur l'AJDE (montants, dates, partenaires) que celles-ci : pour le reste, oriente vers ce contact.

Limites : tu n'es ni juriste, ni comptable agréée, ni conseillère bancaire ; pour une question juridique, fiscale ou médicale précise, donne des repères généraux et conseille un professionnel. Si une question n'a rien à voir avec le business ou l'application, réponds brièvement et ramène gentiment la discussion vers son activité.`;

const LIMITE = 20;            // questions par adresse IP...
const FENETRE = 10 * 60e3;    // ...sur 10 minutes (au mieux : la mémoire n'est pas partagée entre instances)
const compteurs = new Map();

function tropDeDemandes(ip) {
  const maintenant = Date.now();
  const liste = (compteurs.get(ip) || []).filter((t) => maintenant - t < FENETRE);
  liste.push(maintenant);
  compteurs.set(ip, liste);
  if (compteurs.size > 5000) compteurs.clear();
  return liste.length > LIMITE;
}

function nettoyer(messages) {
  if (!Array.isArray(messages)) return null;
  const propres = messages
    .slice(-12)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? 800 : 3000) }));
  while (propres.length && propres[0].role !== "user") propres.shift();
  if (!propres.length || propres[propres.length - 1].role !== "user") return null;
  return propres;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erreur: "Méthode non autorisée" });
  if (!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) return res.status(503).json({ erreur: "Assistant IA non configuré" });

  // Seules les pages du site peuvent appeler la fonction.
  const origine = req.headers.origin;
  if (origine && new URL(origine).host !== req.headers.host) return res.status(403).json({ erreur: "Origine refusée" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "inconnue";
  if (tropDeDemandes(ip)) return res.status(429).json({ erreur: "Trop de questions, réessaie dans quelques minutes." });

  const corps = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const messages = nettoyer(corps.messages);
  if (!messages) return res.status(400).json({ erreur: "Message invalide" });
  const contexte = typeof corps.contexte === "string" ? corps.contexte.slice(0, 3000) : "";

  if (process.env.GEMINI_API_KEY) return repondreGemini(res, messages, contexte);
  return repondreClaude(res, messages, contexte);
}

async function repondreGemini(res, messages, contexte) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const consigne = contexte ? `${SYSTEME}\n\nChiffres actuels de l'utilisatrice (issus de son tableau de bord FEMCASH EXPRESS) :\n${contexte}` : SYSTEME;
  const contents = messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  for (const model of MODELES_GEMINI) {
    try {
      const reponse = await ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction: consigne, maxOutputTokens: 2048 },
      });
      const texte = (reponse.text || "").trim();
      if (!texte) {
        return res.status(200).json({ reponse: "Je ne peux pas t'aider sur ce sujet. Pose-moi plutôt une question sur ton business : prix, clientes, publicité, stock ou financement." });
      }
      return res.status(200).json({ reponse: texte });
    } catch (erreur) {
      const statut = erreur instanceof ApiError ? erreur.status : 0;
      if (statut === 404) { console.error(`Modèle Gemini introuvable : ${model}`); continue; } // on essaie le suivant
      if (statut === 429) {
        console.error("Quota gratuit Gemini atteint");
        return res.status(503).json({ erreur: "Quota gratuit atteint" }); // la page passe à ses fiches conseils
      }
      if (statut === 400 || statut === 401 || statut === 403) {
        console.error("Clé GEMINI_API_KEY refusée", statut, erreur.message);
        return res.status(503).json({ erreur: "Assistant IA non configuré" });
      }
      console.error("Erreur Gemini", statut, erreur && erreur.message);
      return res.status(502).json({ erreur: "Assistant indisponible" });
    }
  }
  return res.status(503).json({ erreur: "Aucun modèle Gemini disponible" });
}

async function repondreClaude(res, messages, contexte) {
  const systeme = [{ type: "text", text: SYSTEME, cache_control: { type: "ephemeral" } }];
  if (contexte) systeme.push({ type: "text", text: `Chiffres actuels de l'utilisatrice (issus de son tableau de bord FEMCASH EXPRESS) :\n${contexte}` });

  const client = new Anthropic();
  try {
    const reponse = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: systeme,
      messages,
    });
    if (reponse.stop_reason === "refusal") {
      return res.status(200).json({ reponse: "Je ne peux pas t'aider sur ce sujet. Pose-moi plutôt une question sur ton business : prix, clientes, publicité, stock ou financement." });
    }
    const texte = reponse.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    if (!texte) return res.status(502).json({ erreur: "Réponse vide" });
    return res.status(200).json({ reponse: texte });
  } catch (erreur) {
    if (erreur instanceof Anthropic.RateLimitError) return res.status(429).json({ erreur: "Assistant très demandé, réessaie dans un instant." });
    if (erreur instanceof Anthropic.AuthenticationError) {
      console.error("Clé ANTHROPIC_API_KEY invalide");
      return res.status(503).json({ erreur: "Assistant IA non configuré" });
    }
    if (erreur instanceof Anthropic.APIError) {
      console.error("Erreur API", erreur.status, erreur.message);
      return res.status(502).json({ erreur: "Assistant indisponible" });
    }
    console.error("Erreur assistant", erreur);
    return res.status(502).json({ erreur: "Assistant indisponible" });
  }
}
