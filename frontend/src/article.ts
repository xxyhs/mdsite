import { Marked, type Tokens } from 'marked'
import DOMPurify from 'dompurify';
import { createHighlighter } from 'shiki'

const highlighter = await createHighlighter({
  themes: ['github-dark', 'github-light'],
  langs: [
    'typescript',
    'javascript',
    'json',
    'html',
    'css',
    'bash',
    'python',
    'sql',
    'csharp',
    'go',
    'yaml',
    'markdown'
  ]
})


const md = new Marked({
  gfm: true,
  breaks: false,
  async: true,
  renderer: {
    code({ text, lang }: Tokens.Code) {
      const language = lang || 'text';
      return highlighter.codeToHtml(text, {
        lang: highlighter.getLoadedLanguages().includes(language)
          ? language
          : 'text',
        theme: 'github-dark'
      });
    },
    heading({text, depth}:Tokens.Heading) {
      const slug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
      return `<h${depth} id="${slug}">${text}</h${depth}>`;
    },
    link({href, title, text}: Tokens.Link) {
      const titleAttr = title ? ` title="${title}"` : '';
      // Detect external link: starts with http:// or https:// or //
      const isExternal = /^(https?:)?\/\//i.test(href);
      if (isExternal) {
        // Open in new tab + security best practice
        return `<a href="${href}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
      }
      // Internal link (anchor, relative path, etc.) — normal behavior
      return `<a href="${href}"${titleAttr}>${text}</a>`;
    }
  }
})


async function renderGitHubMarkdown(markdownText:string) {
  // Parse Markdown to HTML
  const rawHtml = await md.parse(markdownText)
  
  // Sanitize the HTML (Crucial for security, exactly like GitHub does)
  const safeHtml = DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['input'], // Allow checkboxes for Task Lists
    ADD_ATTR: ['checked', 'disabled', 'type', 'target'] // Allow checkbox attributes
  });

  return safeHtml;
}

export default async function setupArticle(element: HTMLElement) {
  const documentPath = location.pathname.substring(1)
  if (!documentPath) {
    element.innerHTML = '<div>No Markdown File Open Yet!</div>'
    return
  }
  const pathNowDom = document.querySelector<HTMLElement>('#path-now');
  if (pathNowDom) {
    pathNowDom.innerText = ''
    pathNowDom.setAttribute('title', '')
  }
  const resp = await fetch(`/documents/${documentPath}`, {method: 'GET'})
  if (~[304, 200].indexOf(resp.status)) {
    const mdText = await resp.text()
    element.innerHTML = await renderGitHubMarkdown(mdText)
    if (pathNowDom) {
      pathNowDom.innerText = documentPath
      pathNowDom.setAttribute('title', documentPath)
    }
  } else if (resp.status === 404) {
    element.textContent = 'File Not Existed, May be deleted or removed'
  } else {
    element.textContent = 'Ops! Error Happened'
  }
  element.parentElement?.scrollTo(0, 0)
}