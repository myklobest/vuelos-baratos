/**
 * Disparo del workflow `.github/workflows/flight-scanner.yml` vía API REST de GitHub
 * (`workflow_dispatch`). Solo servidor: usa GITHUB_PAT (fine-grained, Actions: write).
 */

const GITHUB_API = "https://api.github.com";
const API_VERSION = "2026-03-10";

export interface GithubConfig {
  token: string;
  owner: string;
  repo: string;
  workflow: string;
  ref: string;
}

export class GithubConfigError extends Error {
  code = "missing_github_pat" as const;
}

export class GithubApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

export function getGithubConfig(): GithubConfig {
  const token = process.env.GITHUB_PAT?.trim() ?? "";
  if (!token) {
    throw new GithubConfigError(
      "Falta la variable GITHUB_PAT. Añádela en Vercel → Settings → Environment Variables (token fine-grained con permiso Actions: Read and write sobre el repo vuelos-baratos) y vuelve a desplegar."
    );
  }
  return {
    token,
    owner: process.env.GITHUB_REPO_OWNER?.trim() || "myklobest",
    repo: process.env.GITHUB_REPO_NAME?.trim() || "vuelos-baratos",
    workflow: process.env.GITHUB_WORKFLOW_FILE?.trim() || "flight-scanner.yml",
    ref: process.env.GITHUB_REF_BRANCH?.trim() || "main",
  };
}

function headers(cfg: GithubConfig): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${cfg.token}`,
    "X-GitHub-Api-Version": API_VERSION,
    "Content-Type": "application/json",
    "User-Agent": "vuelos-baratos-panel",
  };
}

function explainStatus(status: number, raw: string): string {
  switch (status) {
    case 401:
      return "GitHub rechazó el token (401). GITHUB_PAT es inválido o ha caducado: genera uno nuevo y actualízalo en Vercel.";
    case 403:
      return "El token no tiene permiso (403). Edita el token fine-grained y da 'Actions: Read and write' sobre el repositorio vuelos-baratos.";
    case 404:
      return "GitHub no encuentra el repo o el workflow (404). Revisa GITHUB_REPO_OWNER / GITHUB_REPO_NAME y que el token tenga acceso a ese repositorio.";
    case 422:
      return `GitHub no aceptó la orden (422): ${raw.slice(0, 200)}`;
    default:
      return `Error de GitHub (${status}): ${raw.slice(0, 200)}`;
  }
}

export interface DispatchResult {
  runId: number | null;
  htmlUrl: string | null;
  dispatchedAt: string;
}

export async function dispatchScan(opts: {
  searchId?: string | null;
  quick?: boolean;
  forceNotify?: boolean;
}): Promise<DispatchResult> {
  const cfg = getGithubConfig();
  const dispatchedAt = new Date().toISOString();
  const url = `${GITHUB_API}/repos/${cfg.owner}/${cfg.repo}/actions/workflows/${encodeURIComponent(cfg.workflow)}/dispatches`;

  const res = await fetch(url, {
    method: "POST",
    headers: headers(cfg),
    cache: "no-store",
    body: JSON.stringify({
      ref: cfg.ref,
      inputs: {
        quick: opts.quick ? "true" : "false",
        force_notify: opts.forceNotify ? "true" : "false",
        search_id: opts.searchId ?? "",
      },
      return_run_details: true,
    }),
  });

  if (res.status === 204) {
    return { runId: null, htmlUrl: null, dispatchedAt };
  }
  const text = await res.text();
  if (!res.ok) {
    throw new GithubApiError(explainStatus(res.status, text), res.status);
  }
  try {
    const data = JSON.parse(text) as { workflow_run_id?: number; html_url?: string };
    return {
      runId: typeof data.workflow_run_id === "number" ? data.workflow_run_id : null,
      htmlUrl: data.html_url ?? null,
      dispatchedAt,
    };
  } catch {
    return { runId: null, htmlUrl: null, dispatchedAt };
  }
}

export interface RunInfo {
  id: number;
  status: string; // queued | in_progress | completed | waiting | pending | requested
  conclusion: string | null; // success | failure | cancelled | ...
  htmlUrl: string;
}

export async function getRun(runId: number): Promise<RunInfo | null> {
  const cfg = getGithubConfig();
  const res = await fetch(
    `${GITHUB_API}/repos/${cfg.owner}/${cfg.repo}/actions/runs/${runId}`,
    { headers: headers(cfg), cache: "no-store" }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    id: number;
    status: string;
    conclusion: string | null;
    html_url: string;
  };
  return {
    id: data.id,
    status: data.status,
    conclusion: data.conclusion,
    htmlUrl: data.html_url,
  };
}
