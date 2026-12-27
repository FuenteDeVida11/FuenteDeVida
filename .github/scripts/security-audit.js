"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const excluded = new Set([".git", ".venv", "node_modules", "_site"]);
const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".ps1",
  ".py",
  ".txt",
  ".xml",
  ".yml",
  ".yaml",
]);
const secretPatterns = [
  {
    name: "private key",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
  {
    name: "GitHub token",
    pattern: /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/,
  },
  {
    name: "AWS access key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    name: "generic secret assignment",
    pattern:
      /\b(?:api_key|api_secret|client_secret|access_token|auth_token|password)\s*[:=]\s*["'][^"' \t]{16,}["']/i,
  },
];
const errors = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(filePath);
    else inspect(filePath);
  }
}

function relative(filePath) {
  return path.relative(root, filePath).split(path.sep).join("/");
}

function inspect(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (!textExtensions.has(extension)) return;

  const content = fs.readFileSync(filePath, "utf8");
  secretPatterns.forEach(({ name, pattern }) => {
    if (pattern.test(content)) {
      errors.push(`${relative(filePath)}: possible ${name}`);
    }
  });

  if (extension === ".html") inspectHtml(filePath, content);
}

function inspectHtml(filePath, content) {
  const rel = relative(filePath);
  // Las piezas de _includes/ no son páginas completas: no llevan <html lang>.
  const isPartial = /^_includes[\\/]/.test(rel);
  if (!isPartial && !/<html\b[^>]*\blang=["'][^"']+["']/i.test(content)) {
    errors.push(`${rel}: html element lacks a language`);
  }

  for (const match of content.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=(["'])[^"']*\1/i.test(match[0])) {
      errors.push(`${rel}: image lacks an alt attribute`);
    }
  }

  for (const match of content.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    const reference = match[1].trim();
    if (
      /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(reference) ||
      reference === "" ||
      reference.includes("{{") // plantilla de Eleventy: se revisa en _site
    ) {
      if (/^javascript:/i.test(reference)) {
        errors.push(`${rel}: javascript: URL is not allowed`);
      }
      continue;
    }

    const clean = reference.split(/[?#]/)[0];
    const target = clean.startsWith("/")
      ? path.join(root, clean.replace(/^\/+/, ""))
      : path.resolve(path.dirname(filePath), clean);
    if (!fs.existsSync(target)) {
      errors.push(`${rel}: missing local reference ${reference}`);
    }
  }

  for (const match of content.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
    if (!/\brel="[^"]*\bnoopener\b/.test(match[0])) {
      errors.push(`${rel}: target=_blank link lacks rel=noopener`);
    }
  }
}

function inspectWorkflow(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const usePattern = /^\s*uses:\s+([^@\s]+)@([^\s#]+)/gm;
  for (const match of content.matchAll(usePattern)) {
    if (!/^[a-f0-9]{40}$/i.test(match[2])) {
      errors.push(
        `${relative(filePath)}: action ${match[1]} is not pinned to SHA`,
      );
    }
  }
}

walk(root);
const workflowDirectory = path.join(root, ".github", "workflows");
if (fs.existsSync(workflowDirectory)) {
  for (const entry of fs.readdirSync(workflowDirectory)) {
    if (/\.(?:yml|yaml)$/i.test(entry)) {
      inspectWorkflow(path.join(workflowDirectory, entry));
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Security audit passed.");
